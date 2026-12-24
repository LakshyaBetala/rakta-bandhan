# Sign-in and phone verification (final, 2026-10-28)

How a person proves who they are in Rakta Bandhan: first their email (at launch), then their phone (version 1.1). The email part is fully coded. Once the domain and Resend are set up, it needs no more code: one secret, one setting, one deploy and one build flag.

## 1. Email: the 6-digit code (launch)

### The flow

```
App: "Enter your email"
  │  normalise (trim, lowercase, basic format check)
  ▼
requestLoginCode({ email })                      functions/src/login.ts
  │  App Check (when ENFORCE_APP_CHECK=true)
  │  per network: at most 100 codes an hour (hash of the IP)
  │  per address: 30 s between codes, 8 codes a day (India midnight reset)
  │  code = crypto.randomInt → 6 digits
  │  store ONLY sha256(pepper | email | code) in login_codes/{sha256(email)},
  │        expires in 10 min, attempts = 0      (no client can read login_codes)
  │  send the email over SMTP_URL (Resend)
  ▼
App: code screen, "Can't find it? Check spam", Resend button after 30 s
  ▼
verifyLoginCode({ email, code })
  │  wrong format → "Enter the 6-digit code"
  │  no code / used → "Ask for a new one"
  │  expired (10 min) → "This code has expired"
  │  5 wrong tries → code burned, "Ask for a new code"
  │  right code → hash deleted (one use only)
  │  same email = same Firebase account (created on first sign-in, emailVerified = true)
  │  disabled (banned) account → refused
  │  review address → fixed code, never an admin account, every use logged
  ▼
custom token with claim login = 'email_otp' → signInWithCustomToken
  ▼
signedInDestination(): no profile → registration (username, name, phone, blood group, area)
                       → consent → "Turn on alerts" → app
```

The database rules treat `login == 'email_otp'` as proof of the email (`isVerifiedUser()`). After the store build is live, set `config/features.email_verified_required = true`: from then on nobody without that proof can create anything.

### Why this design
- **No passwords:** nothing to forget, reset or leak. That also removes "Forgot password" support load.
- **Codes are never stored**, only salted hashes. They work once, last 10 minutes and allow 5 tries. Guessing one 6-digit code in 5 tries has a 1-in-200,000 chance, and there are at most 8 codes a day.
- **Provider-agnostic:** the server speaks plain SMTP, so Resend, Amazon SES, Brevo or Zoho ZeptoMail can be swapped by changing one secret. No code changes.
- **Store reviewers** can't read an email, so `REVIEW_EMAILS` + `REVIEW_CODE` give them a fixed code for two addresses only.

### Setting up Resend on raktabandhan.com (owner, about 15 minutes)
The owner chose **Resend** on 2026-12-24 (it replaces the Amazon SES plan of October). The code needs no change.

1. **Account:** sign up at https://resend.com with the project's Gmail and turn on 2-step login.
2. **Domain:** Domains → Add domain → `raktabandhan.com`, region **Tokyo (ap-northeast-1)**, the closest to India on offer. Choose the automatic setup and sign in to Cloudflare. It adds an MX and a TXT record on `send` and a TXT record on `resend._domainkey`. If a record has to be typed by hand, keep it **DNS only** (grey cloud). The domain already has a `_dmarc` record; never add a second one.
3. **Leave open and click tracking off** (the default): sign-in codes don't need it, and the privacy policy doesn't mention it.
4. **Key:** API Keys → Create → permission **Sending access**, domain `raktabandhan.com`. Press the copy button. Never paste it in a chat, a document or Git.
5. **Connect it:** `node functions/scripts/set-resend-key.mjs`. It reads the key from the clipboard, sends a test email, saves the key as the `SMTP_URL` secret, updates the functions that use it and asks the live server for a real code. A wrong key changes nothing. The key alone is not enough: the live functions also need the current sender address from `functions/.env`, which only a deploy brings (`firebase deploy --only functions:requestLoginCode --project rakta-bandhan-india`). On 2026-12-24 the live server was still the build of 26 October and sent from the old placeholder `no-reply@raktabandhan.org`, which Resend refuses.
6. **Test on a phone** with a release build, once with a Gmail and once with an Outlook address. The code should arrive within a minute and not in spam.

**Limits:** the free plan sends **100 emails a day and 3,000 a month**. After that Resend refuses the email and the app says "We couldn't send the email", so new people can't sign in until midnight UTC (5:30 am in India). That is enough for testing and a small launch. Before a big announcement, move to Pro ($20 a month for 50,000 emails, no daily limit) or to a cheaper provider such as Amazon SES (about Rs 110–180 a month, needs AWS approval) through the same secret. Resend stores email records in the United States for 30 days. Sources: [limits](https://resend.com/docs/knowledge-base/account-quotas-and-limits), [prices](https://resend.com/pricing), [regions](https://resend.com/docs/dashboard/domains/regions).

### Edge cases the code already handles
| Situation | What happens |
|---|---|
| Typo in the email | The code never arrives; the code screen has a way back to change the address. Nothing is created until a code is verified. |
| Code went to spam | The screen says to check spam/promotions. DKIM + a custom MAIL FROM + DMARC keep that rare. |
| Taps "Resend" repeatedly | 30-second gap enforced by the server, not just the button. Eight codes a day per address. |
| 100 people at a camp on one Wi-Fi | Allowed: up to 100 codes an hour per network. App Check stops scripts. |
| Script tries thousands of addresses | App Check (once enforced) + per-network limit. Codes cost money only when sent. |
| Old code entered after a new one was sent | Refused: only the newest code's hash exists. |
| Same email on two phones | Same account on both. Note: pushes go to the phone that registered last (one token per account). |
| Uppercase or spaces in the email | Normalised, so `Ravi@Gmail.com ` and `ravi@gmail.com` are one account. |
| Banned person signs in | Refused at code verification (the account is disabled by `accounts.ts`). |
| Mail provider is down | "We couldn't send the email. Try again." Nothing else breaks. Swap `SMTP_URL` if it lasts. |
| Reviewer signs in | Fixed code for the two review addresses only; can never open an admin account. |

## 2. Phone: recommendation (version 1.1, 2–4 weeks after launch)

### Options compared, at 5,000–10,000 signups a month

| Option | Cost per check | Coverage | Setup time | Verdict |
|---|---|---|---|---|
| **Truecaller one-tap (OAuth SDK)** | Free | Android phones with Truecaller (very common in India) | 3–7 days: developer account, app approval, release SHA-1 | **Use first** |
| **WhatsApp OTP** (Meta Cloud API, authentication template) | ≈ Rs 0.14 | Almost everyone | 1–2 weeks: Meta Business verification, a dedicated number | **Fallback** |
| "Verify on WhatsApp" (user sends a pre-filled message to the club's number) | Free | Almost everyone | Same as above | Switch to it if WhatsApp cost matters |
| SMS OTP through a DLT-registered Indian provider | ≈ Rs 0.20 + Rs 5,900 a year DLT | Everyone, including feature phones | 1–2 weeks for DLT | Last resort only |
| Firebase Phone Auth (SMS) | Highest per message for India, and the usual target of SMS-pumping fraud | Everyone | Fast | **Rejected on cost and abuse** |

**Recommendation:** Truecaller first, with WhatsApp OTP as the fallback; add SMS only if many users have neither. Expected cost: about half the users verify free via Truecaller, so roughly 2,500–5,000 WhatsApp codes a month ≈ **Rs 350–700 a month**.

**At launch** the phone is collected at registration, private, and labelled "not verified". The old simulated code screen has been removed from the flow (store reviewers can treat a fake check as misleading). `config/features.phone_required` stays `false`.

### How it plugs into the existing code (no redesign needed)
- The rules already have the switch: `phoneAllowed()` checks `donors/{uid}.phone_verified_for == phone` when `config/features.phone_required` is true, and clients can never write `phone_verified_for` themselves.
- **Truecaller:** the app gets an authorization code plus a PKCE verifier from the Truecaller SDK. A new callable `verifyPhoneTruecaller` exchanges them with Truecaller for the verified number, normalises it (`normalizeIndianMobile` in `otp.ts`) and writes `phone` and `phone_verified_for` with the Admin SDK.
- **WhatsApp (built 25 December 2026, switched off):** `functions/src/whatsapp.ts` has `requestPhoneCode` and `verifyPhoneCode`; the app shows "Confirm" under Personal information when `config/features.whatsapp_enabled` is on, and asks before raising or accepting a request when `phone_required` is on (`lib/screens/phone_code_screen.dart`). Tested on the emulators only: no real message has been sent yet.
- **One number, one account:** keep `phone_index/{sha256(phone)} → uid` in the same transaction, so a number verified on one account can't be verified on another without releasing it first.
- When both are live and tested: flip `phone_required = true`.

### Switching WhatsApp on
1. [business.facebook.com](https://business.facebook.com): create a business portfolio for Madras Cosmos Charitable Trust. Set its currency to INR, add a payment card, and start business verification with the trust's papers (without it: 250 messages a day).
2. [developers.facebook.com](https://developers.facebook.com): create an app, add **WhatsApp**, and add a phone number that is **not** in use on WhatsApp (delete WhatsApp from it first; it can no longer be used in the normal WhatsApp app).
3. Business settings → System users → add one, give it the app and the WhatsApp account, and generate a token with `whatsapp_business_messaging`, `whatsapp_business_management` and `business_management`. Pick the longest expiry on offer and note the date.
4. Copy the token and run `node functions/scripts/setup-whatsapp.mjs --phone <phone number ID> --waba <WhatsApp Business account ID>`. It makes the message template, saves the token and deploys.
5. Admin → Settings → turn on **WhatsApp codes**, then confirm your own number in the app. Turn on **Require a verified phone** only after that works and members have this app version.

### What the owner needs for 1.1
- A Truecaller developer account (free), with the package `com.raktabandhan.app` and the **Play app-signing SHA-1** (Play Console → App integrity, after the first upload).
- A Meta Business Manager, business verification, a WhatsApp Business number not already used on WhatsApp, and an authentication template with a copy-code button.
