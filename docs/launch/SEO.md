# Being found on Google

What the website does for search, what still needs a person, and what to check each month.
Everything here is free.

## What each page is for

One page per question, so that our own pages do not compete with each other.

| People search for | Page |
|---|---|
| rakta bandhan, rakta bandhan app | `/` |
| need blood urgently Chennai, blood request message | `/need-blood`, `/blog/blood-request-message` |
| blood bank in Chennai, blood bank phone number, where to donate blood in Chennai | `/blood-banks-chennai` |
| who can donate blood, blood donation rules | `/blog/can-i-donate-blood-india` |
| how often can I donate blood | `/blog/how-often-can-you-donate-blood` |
| blood group chart, who can give blood to whom | `/blog/who-can-give-blood-to-whom` |
| O negative, rare blood group | `/blog/negative-blood-groups-india`, `/blog/bombay-blood-group` |
| platelet donation, platelets in dengue | `/blog/platelet-donation-india` |
| 1 unit blood price | `/blog/blood-charges-india` |
| replacement donor | `/blog/replacement-donor-blood` |
| what to eat before or after donating | `/blog/before-and-after-donating-blood` |
| is donating blood safe | `/blog/is-it-safe-to-donate-blood` |
| thalassaemia blood | `/blog/thalassaemia-blood-donation` |
| organise a blood donation camp | `/blog/organise-blood-donation-camp` |
| hospitals, clubs and CSR | `/partner` |

## What the site does by itself

- Every page has its own title, description, address and link preview. A new article needs
  `python tool/make_website_assets.py`; `npm test` fails if its preview is missing.
- Pages describe themselves to search engines in JSON-LD (`src/layouts/Base.astro`): the site name, the
  organisation, the kind of page and where it sits.
- `sitemap-index.xml` lists every page. Articles and the blood bank list carry the date they changed, so set
  `updated:` in an article when its facts change.
- `www.raktabandhan.com` forwards to `raktabandhan.com` (a redirect rule in Cloudflare; leave it on). The admin address tells search
  engines to stay out, and its old `/legal/` pages forward here (`firebase.json`).
- `npm run indexnow` in `website/` tells Bing about changes. Run it after publishing. Google reads the sitemap.
- `/llms.txt` is a plain list for AI assistants. Google ignores it.

The smaller links under a search result (sitelinks) are chosen by Google and cannot be switched on. Clear menus,
distinct titles and people searching for the name are what bring them.

## What needs a person

1. **Links from sites Google already trusts.** This matters most for a new site. Ask Rotary Club of Madras
   Cosmos, Rotary District 3233 and Madras Cosmos Charitable Trust to link to the site. Message below.
2. **A doctor who reads the health articles** and agrees to be named as reviewer.
3. **A Tamil speaker** for `website/src/content/blog/ratha-dhanam-tamil.md`. It is a machine-written draft and is
   not published. Remove `draft: true` once every line is checked. The site's fonts have no Tamil letters, so
   phones use their own.
4. **Someone to call the numbers** on `/blood-banks-chennai` twice a year. Data: `website/src/lib/blood-centres.ts`.
   Six centres have no complete number in the government list.
5. **Social pages** in the same name. Add their addresses as `sameAs` in `Base.astro` when they exist.

### Message to send

> Hello, our club's blood donor project now has its website: https://raktabandhan.com
> It explains who can donate, lists blood banks in Chennai with their numbers, and will carry the app when it is
> on Google Play. Could you add a link to it from your website, on the projects or service page? Suggested text:
> "Rakta Bandhan, a free blood donor app by Rotary Club of Madras Cosmos". Thank you.

## Each month, 15 minutes

1. Search Console, Pages: is the number of indexed pages going up? Look at any reason given for the rest.
2. Search Console, Performance: which searches show us at position 5 to 20? Improve that page first.
3. Search "rakta bandhan" and "blood bank Chennai" in a private window.
4. Compare the blood bank list with e-RaktKosh, fix it and change `CHECKED`.
5. Update an article if a rule or charge changed. Do not publish many thin pages: a page for every area with the
   same words would hurt.

## The day the app is on Google Play

Set `APP_IS_LIVE = true` in `website/src/lib/site.ts` and push. Play title: "Rakta Bandhan: Blood Donors".

## Where the facts came from (checked December 2026)

Each article lists its sources. Two to watch: the national processing charges are from June 2022 (NBTC,
F.No. IM 11012/07/2022/NBTC) and we could only read them through newspapers and trade sites, because the original letter was not online. The
₹500 charge and the free helpline are from tnsbtc.in.
