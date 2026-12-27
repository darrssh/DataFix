# DataFix Growth & Monetization Plan

Canonical domain: https://datafix.kannada.life
Strategy: SEO first, AdSense after approval, premium (Pro/Business) later.
Core tools stay free; no backend, login or paywall until users prove which
advanced features they value. The browser-local architecture stays - it is
the differentiator.

## Status (implemented in code)

- [x] All 8 tool pages prerendered with unique titles/meta/canonical/schema
- [x] Downloadable sample-data links on every tool page (/samples/*)
- [x] Per-tool FAQ sections on every tool page (details/summary)
- [x] 7 tutorials published (see below) - no thin auto-generated content
- [x] /pricing page with Free / Pro / Business tiers and email waitlist
      (Pro tracked via upgrade_click events; no payments yet)
- [x] Analytics abstraction (src/lib/analytics.ts): events tool_open,
      file_selected, file_download, clean_complete, upgrade_click (each
      with the tool slug where relevant) sent to Plausible by default and
      to GA4 when VITE_GA_MEASUREMENT_ID is configured; GA4 Consent Mode
      v2 defaults deny ad/analytics storage in EEA/UK/CH until CMP choice
- [x] AdSense component set (AdSenseScript, AdUnit, ResponsiveAd,
      AdvertisementPlaceholder): lazy, labelled, CLS-reserved placements
      on home/tools/blog, dormant until a real VITE_ADSENSE_CLIENT is set;
      never beside upload/clean/download controls. Setup: docs/ADSENSE.md
- [x] ads.txt placeholder, IndexNow script, sitemap/robots/llms.txt/RSS

## Tutorials published (7)

1. /blog/remove-duplicates-csv - remove duplicate rows from CSV
2. /blog/compare-csv-files - compare two CSV files privately
3. /blog/woocommerce-shopify - WooCommerce to Shopify CSV migration
4. /blog/excel-to-csv-guide - Excel to CSV without losing data
5. /blog/validate-csv-before-shopify-import - validate CSV for Shopify
6. /blog/fix-csv-import-errors - headers, blank rows, ragged rows, duplicates
7. /blog/remove-duplicates-excel - remove duplicates in Excel without formulas

## Your account tasks (cannot be done in code)

### Week 1 - measurement & indexing

1. Google Search Console: add Domain property kannada.life, verify the TXT
   in GoDaddy DNS, submit sitemap.xml, request indexing for home + tools.
2. Bing Webmaster: Import from Search Console + submit sitemap
   (covers Yahoo/DuckDuckGo/Brave/Ecosia).
3. GA4: create property for datafix.kannada.life, then in the GitHub repo
   Settings > Secrets and variables > Actions > Variables add
   VITE_GA_MEASUREMENT_ID = G-XXXXXXXXXX and push (rebuilds pick it up).
   Plausible remains active regardless.
4. Apex redirect at GoDaddy: kannada.life -> https://datafix.kannada.life (301).
5. support@kannada.life mailbox/routing (site displays this address).

### Weeks 2-4 - traffic

1. Directory listings per docs/SEO.md (AlternativeTo, SaaSHub, Product Hunt,
   Capterra/G2 free profiles, Indie Hackers, Show HN) - 1-2 per day.
2. Genuine forum answers (r/excel, r/shopify, r/woocommerce) linking the
   relevant tool only when it solves the asked problem.
3. After 3-5 weeks of indexing/traffic: apply for AdSense
   (https://adsense.google.com/start/). On approval follow
   docs/ADSENSE.md exactly: Funding Choices CMP script first
   (VITE_GOOGLE_CMP_SCRIPT_URL), then VITE_ADSENSE_CLIENT (+ optional
   slot IDs), replace public/ads.txt with the exact dashboard record,
   push, then run `npm run indexnow`. Placements are already coded only
   outside tool controls - never add one beside upload/download UI.

### Premium (after traffic exists)

Phase 1 (now): /pricing waitlist collects demand signals (upgrade_click
events + emails). Do not build payments yet.
Phase 2 (when waitlist/conversion signals justify it): accounts + Razorpay
or Stripe subscriptions; Pro = bulk processing, advanced dedupe by selected
columns, higher limits, import error reports. Business = batch
WooCommerce-to-Shopify migration assistant (the signature feature), custom
column mapping. Keep Free limits (25 MB / 250k rows) unchanged.
Phase 3: usage-based developer API for automated cleaning/conversion.

## Pricing (starting points to test, INR)

| Plan | Price | Status |
|---|---|---|
| Free | 0 | Live |
| Pro | 199/month planned | Waitlist |
| Business | 599/month planned | Waitlist |
| API | Usage-based planned | Roadmap |

## Revenue expectations (illustrative, not a forecast)

AdSense page RPM varies widely by country/niche. At an assumed 100:
1k visitors/mo = ~100/mo, 10k = ~1,000/mo, 50k = ~5,000/mo, 100k = ~10,000/mo.
Subscriptions, if they convert, are worth far more per user than ads -
ads are the floor, not the goal.

## Weekly measurement loop

- Search Console: queries, positions 8-20 opportunities, CTR fixes.
- Analytics events: tool_open -> file_selected -> file_download funnel
  per tool; upgrade_click = premium demand.
- `npm run indexnow` after every deploy/new post.
