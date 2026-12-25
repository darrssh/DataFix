# DataFix — Google AdSense readiness & setup

Canonical domain: **https://datafix.kannada.life**
Support email: **support@kannada.life** (already displayed site-wide)

This document is the single source of truth for advertising configuration.
Code is complete and dormant: **no ads load until a real publisher ID is
configured at build time.** Nothing below fabricates an account, ID or
approval — the account steps are yours (Section 4).

## 1. What is implemented in code

| Piece | Location |
|---|---|
| Publisher-ID validation (`ca-pub-` + 16 digits; placeholders rejected) | `src/lib/adsense.ts` |
| Script loader: CMP first, then `adsbygoogle.js`, exactly once, in `<head>` | `src/lib/adsense.ts` (`ensureAdsenseScript`, `ensureGoogleCmp`) |
| `AdSenseScript` component (eager head-script loader) | `src/components/ads/AdSenseScript.tsx` |
| `AdUnit` (lazy via IntersectionObserver, one init per element, no double-push) | `src/components/ads/AdUnit.tsx` |
| `ResponsiveAd` (labelled, reserved height to avoid CLS, placement slots) | `src/components/ads/ResponsiveAd.tsx` |
| `AdvertisementPlaceholder` (dev-only dashed box; renders nothing in prod) | `src/components/ads/AdvertisementPlaceholder.tsx` |
| `AdSlot` | deprecated alias of `ResponsiveAd placement="article"` |
| GA4 + Consent Mode v2 defaults (EEA/UK/CH denied until CMP choice) | `src/lib/analytics.ts` |

Placements (all in editorial space, **never** inside/over upload,
workbench or download controls, never disguised as buttons):

- **Homepage:** after the popular-tools section, and between the tool
  categories and "How it works".
- **Every tool page:** after the sample/guide/FAQ explanatory block
  (`ToolPageShell`), well below the processing interface.
- **Blog articles:** after the first section, and after the article.

No ads are placed on the contact page (primary focus is sending a
message), privacy/terms pages, pricing, the 404 page, or the blog index.

## 2. Configuration (GitHub repo Variables)

Settings → Secrets and variables → Actions → **Variables**, then push to
`main` (the deploy workflow passes them at build time, see
`.github/workflows/deploy.yml`). All values are public — they ship in the
built JavaScript. `.env.example` documents each variable.

| Variable | When |
|---|---|
| `VITE_ADSENSE_CLIENT` | Your real `ca-pub-…` ID. Empty/invalid/placeholder = script never loads. Set this for the verification/review phase. |
| `VITE_ADSENSE_ENABLE_UNITS` | `true` only after the site is **Ready** + CMP configured. Until then no ad units render (script-only verification phase). |
| `VITE_ADSENSE_SLOT_ARTICLE` | Optional manual slot for blog articles. |
| `VITE_ADSENSE_SLOT_HOME` | Optional manual slot for homepage placements. |
| `VITE_ADSENSE_SLOT_TOOL` | Optional manual slot for tool pages. |
| `VITE_GOOGLE_CMP_SCRIPT_URL` | Funding Choices message script URL (`https://…`). **Required before enabling ads for EEA/UK/CH visitors** (Section 4.2). |
| `VITE_GA_MEASUREMENT_ID` | Optional GA4 ID (`G-…`). |
| `VITE_PLAUSIBLE_DOMAIN` | Optional. Defaults to `datafix.kannada.life`; set `off` to disable Plausible. |

If no slot IDs are set, units use Auto-ads responsive behaviour.

## 3. ads.txt

`public/ads.txt` currently contains only comments (no seller record, by
design). After approval, replace its contents with the **exact** record
from AdSense → Sites → datafix.kannada.life → ads.txt status, then
redeploy and confirm `https://datafix.kannada.life/ads.txt` serves it
with HTTP 200. Never invent a `pub-…` line.

## 4. Manual steps only you can do (in order)

### 4.1 Apply for AdSense and verify the site

1. Apply at https://adsense.google.com/start/ with the site
   `https://datafix.kannada.life`.
2. When prompted to connect/verify the site, add the site in the AdSense
   dashboard. **Add the registrable domain** (`kannada.life`), not the
   subdomain — AdSense only accepts top-level domains since 2023
   (support.google.com/adsense/answer/12170421); once the top-level
   domain is Ready, ads serve on its subdomains under the same approval.
   Set repo Variable `VITE_ADSENSE_CLIENT` to your real ID and redeploy:
   `Layout` mounts `AdSenseScript`, which loads `adsbygoogle.js` into
   `<head>` for ownership verification. Leave
   `VITE_ADSENSE_ENABLE_UNITS` unset in this phase — no ad units render
   (no empty boxes) while the site is under review ("Requires review").
3. Wait for Google's review decision. Approval is Google's alone —
   nothing in this repo can guarantee it. Note: `ads.txt` must live at
   the **root domain** (`kannada.life/ads.txt`); the file in this repo
   serves at `datafix.kannada.life/ads.txt`. If the apex is registrar
   forwarding that 404s `/ads.txt`, see Section 4.3 step 5.

### 4.2 Consent (EEA / UK / Switzerland) — do this BEFORE enabling ads

A generic cookie banner does **not** satisfy Google's EEA/UK/CH
requirements. Use Google's certified CMP:

1. Go to https://fundingchoices.google.com and create a message for the
   EEA + UK + Switzerland (GDPR/TCF message), linked to your AdSense
   account/app for datafix.kannada.life. Enable personalised-ads and
   Consent Mode options the dashboard offers.
2. Copy the async script URL the dashboard provides
   (it looks like `https://fundingchoicesmessages.google.com/i/pub-…`).
3. Set repo Variable `VITE_GOOGLE_CMP_SCRIPT_URL` to that exact URL and
   redeploy. The site loads it before `adsbygoogle.js`; Google then
   serves personalised ads only with consent and non-personalised ads
   otherwise. The footer "Privacy choices" link goes to the relevant
   section of the Privacy Policy (`/privacy#consent-in-the-eea-uk-and-switzerland`).
4. Outside EEA/UK/CH no CMP prompt is required; the Privacy Policy
   links to Google Ads Settings / My Ad Center for opt-outs, and
   India's DPDP rights are covered in the policy text.

### 4.3 Enable ads + ads.txt

1. Ensure `VITE_ADSENSE_CLIENT=ca-pub-<your real id>` is set (Variables,
   from the verification phase), `VITE_GOOGLE_CMP_SCRIPT_URL` is set
   (Section 4.2), the Sites page shows **Ready**, and only then set
   `VITE_ADSENSE_ENABLE_UNITS=true` so ad units actually render.
2. Optionally create manual ad units in AdSense → Ads → By ad unit and
   set the three `VITE_ADSENSE_SLOT_*` variables.
3. Replace `public/ads.txt` with the exact dashboard record (Section 3).
   If `https://kannada.life/ads.txt` still 404s because the apex is
   registrar forwarding to the subdomain, fix root serving first —
   e.g. add a path forward for `/ads.txt` at the registrar, serve the
   apex from the same host as the subdomain (both custom domains on
   one Pages project), or accept the dashboard "Not found" warning
   (missing ads.txt does not by itself block serving). Confirm with:
   `curl -sI https://kannada.life/ads.txt` must eventually be 200.
4. Push to `main`; confirm the deploy is green.
5. Verify in a private window: homepage/tool/blog ads render, are
   labelled "Advertisement", nothing overlaps upload/download controls,
   and the CMP prompt appears for EEA traffic (test with a VPN/browser
   location in the EEA if available).
6. In AdSense → Sites, confirm verification and ads.txt status turn
   green. Never click your own ads (programme policy violation).

### 4.4 Measurement & SEO checks (external tools)

- Google Search Console: verify the domain property, submit
  `https://datafix.kannada.life/sitemap.xml`, request indexing.
- PageSpeed Insights and Rich Results Test on the homepage and one tool
  page: https://pagespeed.web/test/ · https://search.google.com/test/rich-results
- After each deploy: `npm run build && npm run indexnow`.

## 5. Policy notes baked into the site

- `/privacy` discloses browser-local file processing, cookieless
  Plausible analytics, optional GA4, AdSense cookies/personalisation,
  opt-outs, and EEA/UK/CH/India rights. It does not claim "no tracking".
- Ads are visually labelled and separated from controls; no placement
  mimics navigation or download buttons (Google Publisher Policies:
  deceptive behaviour / encouraging clicks are prohibited).
- No fabricated reviews, traffic numbers, publisher IDs or ads.txt data.
