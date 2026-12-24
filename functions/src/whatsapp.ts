// Confirming a member's phone number with a 6-digit WhatsApp code.
//
//   app → requestPhoneCode()         → code sent to the number on the member's own profile
//   app → verifyPhoneCode({ code })  → donors/{uid}.phone_verified_for = that number
//
// Same code rules as email sign-in (otp.ts): stored only as a hash, 10 minutes,
// 5 guesses, 30 s apart, 8 a day. Counted per member and per number, so nobody
// can flood a stranger's WhatsApp from many accounts. One number confirms one
// account: `phone_index/{hash}` holds the owner (no client access).
// Off until `config/features.whatsapp_enabled` is true and the three settings
// below exist: functions/scripts/setup-whatsapp.mjs saves them.

import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { defineSecret, defineString } from 'firebase-functions/params';
import * as logger from 'firebase-functions/logger';
import { FieldValue } from 'firebase-admin/firestore';

import { db, isEmulator, requireAppCheck } from './app';
import {
  CODE_TTL_MS,
  MAX_ATTEMPTS,
  RESEND_GAP_MS,
  SendState,
  VerifyState,
  checkCode,
  dayKey,
  destinationKey,
  generateCode,
  hashCode,
  normalizeIndianMobile,
  sendRefusal,
  whatsappMessage,
} from './otp';

const WHATSAPP_TOKEN = defineSecret('WHATSAPP_TOKEN');
const WHATSAPP_PHONE_ID = defineString('WHATSAPP_PHONE_ID', { default: '' });
const WHATSAPP_TEMPLATE = defineString('WHATSAPP_TEMPLATE', { default: 'rakta_phone_code' });
const GRAPH = 'https://graph.facebook.com/v27.0';
const PEPPER = 'rakta-bandhan-phone-v1';

const codeRef = (uid: string) => db.doc(`login_codes/${destinationKey('whatsapp', uid)}`);
const numberRef = (mobile: string) => db.doc(`login_codes/${destinationKey('whatsapp', mobile)}`);
const indexRef = (mobile: string) => db.doc(`phone_index/${destinationKey('whatsapp', mobile)}`);

async function sendWhatsApp(mobile: string, code: string): Promise<void> {
  if (isEmulator) return;
  const res = await fetch(`${GRAPH}/${WHATSAPP_PHONE_ID.value()}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${WHATSAPP_TOKEN.value().trim()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(whatsappMessage(mobile, code, WHATSAPP_TEMPLATE.value())),
    signal: AbortSignal.timeout(10_000),
  });
  if (res.ok) return;
  // Meta's error code only: its message can repeat the phone number.
  const body = (await res.json().catch(() => null)) as { error?: { code?: number } } | null;
  throw new Error(`whatsapp-${body?.error?.code ?? res.status}`);
}

export const requestPhoneCode = onCall({ secrets: [WHATSAPP_TOKEN] }, async (req) => {
  requireAppCheck(req);
  const uid = req.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', 'Sign in first.');
  const [features, donor] = await Promise.all([db.doc('config/features').get(), db.doc(`donors/${uid}`).get()]);
  if (features.get('whatsapp_enabled') !== true || (!isEmulator && !WHATSAPP_PHONE_ID.value())) {
    throw new HttpsError('failed-precondition', 'WhatsApp codes aren’t available yet.');
  }
  if (!donor.exists || donor.get('is_banned') === true) throw new HttpsError('failed-precondition', 'Finish your registration first.');
  const phone = donor.get('phone');
  const mobile = normalizeIndianMobile(phone);
  if (!mobile) throw new HttpsError('failed-precondition', 'Add a valid Indian mobile number to your profile first.');
  if (donor.get('phone_verified_for') === phone) return { alreadyConfirmed: true };

  const now = Date.now();
  const today = dayKey(now);
  const code = generateCode();
  await db.runTransaction(async (tx) => {
    const refs = [codeRef(uid), numberRef(mobile)];
    const states = (await tx.getAll(...refs)).map((s) => s.data() as SendState | undefined);
    for (const state of states) {
      const refusal = sendRefusal(state, now);
      if (refusal?.reason === 'too_soon') {
        throw new HttpsError('resource-exhausted', `Please wait ${refusal.retryAfterS} seconds before asking for another code.`, { retryAfterS: refusal.retryAfterS });
      }
      if (refusal) throw new HttpsError('resource-exhausted', 'Too many codes for this number today. Try again tomorrow.');
    }
    const counters = (state?: SendState) => ({
      channel: 'whatsapp',
      last_sent_ms: now,
      day: today,
      sends_today: state?.day === today ? (state.sends_today ?? 0) + 1 : 1,
      updated_at: FieldValue.serverTimestamp(),
    });
    tx.set(refs[0], {
      ...counters(states[0]),
      code_hash: hashCode(code, `${uid}|${mobile}`, PEPPER),
      expires_ms: now + CODE_TTL_MS,
      attempts: 0,
      ...(isEmulator ? { dev_code: code } : {}),
    });
    tx.set(refs[1], counters(states[1]));
  });

  try {
    await sendWhatsApp(mobile, code);
  } catch (e) {
    logger.error('whatsapp code failed', { reason: (e as Error).message.startsWith('whatsapp-') ? (e as Error).message : (e as Error).name });
    throw new HttpsError('unavailable', 'We couldn’t send the WhatsApp message. Please try again later.');
  }
  return { sent: true, resendAfterS: Math.round(RESEND_GAP_MS / 1000) };
});

export const verifyPhoneCode = onCall(async (req) => {
  requireAppCheck(req);
  const uid = req.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', 'Sign in first.');
  const code = typeof req.data?.code === 'string' ? req.data.code.trim() : '';
  if (!/^\d{6}$/.test(code)) throw new HttpsError('invalid-argument', 'Enter the 6-digit code from WhatsApp.');

  const now = Date.now();
  const donorRef = db.doc(`donors/${uid}`);
  let attemptsLeft = 0;
  const outcome = await db.runTransaction(async (tx) => {
    const [donor, codeSnap] = await tx.getAll(donorRef, codeRef(uid));
    const phone = donor.get('phone');
    const mobile = normalizeIndianMobile(phone);
    if (!mobile) return 'no_code' as const;
    const state = codeSnap.data() as VerifyState | undefined;
    // The hash covers the number too: changing it after the code was sent makes the code useless.
    const result = checkCode(state, hashCode(code, `${uid}|${mobile}`, PEPPER), now);
    if (result === 'wrong_code') {
      const attempts = (state?.attempts ?? 0) + 1;
      attemptsLeft = Math.max(0, MAX_ATTEMPTS - attempts);
      tx.update(codeRef(uid), { attempts });
    }
    if (result !== 'ok') return result;

    const previous = normalizeIndianMobile(donor.get('phone_verified_for'));
    const [owner, old] = await tx.getAll(indexRef(mobile), indexRef(previous ?? mobile));
    tx.update(codeRef(uid), { code_hash: FieldValue.delete(), expires_ms: FieldValue.delete(), dev_code: FieldValue.delete() });
    if (owner.exists && owner.get('uid') !== uid) return 'taken' as const;
    if (previous && previous !== mobile && old.get('uid') === uid) tx.delete(old.ref);
    tx.set(owner.ref, { uid, confirmed_at: FieldValue.serverTimestamp() });
    tx.update(donorRef, { phone_verified_for: phone });
    return 'ok' as const;
  });

  switch (outcome) {
    case 'ok':
      return { confirmed: true };
    case 'taken':
      throw new HttpsError('already-exists', 'This number is already confirmed on another account. Contact support if it’s yours.');
    case 'no_code':
      throw new HttpsError('failed-precondition', 'This code has already been used or replaced. Ask for a new one.');
    case 'expired':
      throw new HttpsError('failed-precondition', 'This code has expired. Ask for a new one.');
    case 'too_many_attempts':
      throw new HttpsError('resource-exhausted', 'Too many wrong tries. Ask for a new code.');
    default:
      throw new HttpsError(
        'permission-denied',
        attemptsLeft > 0 ? `That code isn’t right. ${attemptsLeft} ${attemptsLeft === 1 ? 'try' : 'tries'} left.` : 'Too many wrong tries. Ask for a new code.',
      );
  }
});
