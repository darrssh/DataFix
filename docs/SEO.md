# DataFix SEO & Discovery Playbook

Canonical domain: **https://datafix.kannada.life** (subdomain of kannada.life)
Support email: support@kannada.life
Last updated: 2026-12-24

Goal: rank for CSV / Excel tool searches ("csv cleaner", "remove duplicates from csv", "excel to csv converter", "csv validator", "compare csv files", "csv to excel converter", "woocommerce to shopify") on Google, Bing and AI search (ChatGPT, Perplexity, Gemini, Claude), so anyone searching anything CSV/Excel related finds DataFix.

## 1. Deploy first (code is ready, DNS is not)

Current state checked 2026-12-24: kannada.life is still a parked domain. Nothing ranks until the site is live.

1. Deploy to Cloudflare Pages (recommended): build command `npm run build`, output `dist`, Node 22 (pinned in `.nvmrc`).
2. Pages project -> Custom domains -> add `datafix.kannada.life`.
3. DNS: if kannada.life is on Cloudflare DNS, the CNAME is created automatically. If DNS is at the registrar, add `CNAME datafix -> <project>.pages.dev` (proxied if offered).
4. Apex redirect: redirect `kannada.life` -> `https://datafix.kannada.life/` (single redirect at registrar, or a Cloudflare Redirect Rule / Bulk Redirect). One canonical host only - never serve the site on both.
5. Create the `support@kannada.life` mailbox or a forwarding rule (Cloudflare Email Routing, free).
6. Update Plausible: add site `datafix.kannada.life` (code already sends this domain).

### Alternative host: GitHub Pages (free)

Fully supported - `.github/workflows/deploy.yml` builds and deploys on every
push to `main`. GitHub-specific adaptations already in code: flat per-route
HTML (`PAGES_FLAT=1` in the workflow, so `/csv-cleaner` serves
`csv-cleaner.html` with no trailing-slash redirect fighting the canonical),
`404.html` SPA fallback, and `public/CNAME` containing `datafix.kannada.life`.

1. This folder is not yet a git repo: `git init`, commit everything
   (`dist/` and `node_modules/` are gitignored), push to a GitHub repo.
2. Repo -> Settings -> Pages -> Source: **GitHub Actions**. Push to `main`
   (or run the workflow manually) and wait for the deploy job to go green.
3. DNS in the kannada.life zone: `CNAME datafix -> <your-github-username>.github.io`
4. Repo -> Settings -> Pages -> Custom domain: `datafix.kannada.life`, then
   **Enforce HTTPS** once the certificate is issued (minutes to hours).
5. The custom domain is **required**, not optional: a project-site URL like
   `username.github.io/repo/` would break the root-relative asset paths and
   canonical URLs. With the custom domain the site is served from `/`.

GitHub Pages vs Cloudflare Pages trade-offs: GitHub is simpler and free, but
has no `_redirects`/`_headers` support (no custom cache/security headers, no
redirect rules - the apex redirect must live at the registrar), a 100 GB/month
bandwidth soft limit, and no edge functions. Unknown URLs return a real HTTP
404 (better for SEO than Cloudflare's soft-200 fallback).

## 2. Technical SEO already implemented in code

- Prerendered static HTML for all 17 routes (same content users see; React replaces it on load). Crawlers and AI bots that skip JavaScript still get title, meta, headings, body copy and internal links.
- Unique keyword-targeted `<title>` and meta description per page ("... Online ... Free", "No Upload" - the pattern ranking competitors use).
- Self-referencing canonical on every route, always the `datafix.kannada.life` subdomain.
- Open Graph + Twitter cards with a real 1200x630 `og-image.png`, `summary_large_image`, image alt text.
- JSON-LD: Organization + WebSite (sitewide), SoftwareApplication per tool (free, price 0), BreadcrumbList, FAQPage (homepage), Article (blog posts).
- `sitemap.xml` (17 URLs, lastmod), `robots.txt` explicitly allowing Google/Bing plus AI crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot), `llms.txt`, `rss.xml`, `security.txt`, web manifest with PNG icons, favicon.ico + SVG + apple-touch-icon.
- IndexNow key file at the site root + `npm run indexnow` to ping Bing/Yandex/Naver/Seznam after each deploy.
- SPA-fallback rewrites (`public/_redirects`) with explicit per-route rules so every pretty URL serves its prerendered HTML with HTTP 200.
- Cache headers (`public/_headers`), Inter font actually loaded, no render-blocking junk beyond one font stylesheet.
- Internal linking: header Tools menu (all 8 tools), footer (all tools + blog), breadcrumbs, related tools on every tool page, all-tools list in prerendered HTML.

## 3. Keyword map (one primary query per page)

| URL | Primary query | Secondary queries |
|---|---|---|
| `/` | csv cleaner online | excel cleaner, csv tools online, spreadsheet cleaner |
| `/csv-cleaner` | csv cleaner | clean csv online, remove duplicates csv, fix csv file |
| `/excel-cleaner` | excel cleaner online | clean xlsx, remove duplicates excel |
| `/excel-to-csv` | excel to csv converter online | xlsx to csv, convert excel to csv free |
| `/remove-duplicates` | remove duplicates from csv | remove duplicate rows excel, dedupe csv |
| `/csv-validator` | csv validator online | check csv file errors, csv import errors fix |
| `/csv-to-excel` | csv to excel converter | csv to xlsx online, convert csv to excel free |
| `/compare-csv-files` | compare csv files online | csv diff online, find differences between csv files |
| `/woocommerce-to-shopify` | woocommerce to shopify migration | woocommerce export to shopify csv, migrate products csv |
| `/blog/*` | long-tail how-to queries (see roadmap) | - |

Rules: never stuff keywords; titles keep the "Online - Free - No Upload" differentiator because privacy/local processing is the wedge against upload-based competitors.

## 4. Search engine submissions (accounts only you can create)

Do these once, in this order, after the subdomain is live:

1. **Google Search Console** (search.google.com/search-console)
   - Add a Domain property for `kannada.life` (covers subdomain) or a URL-prefix property for `https://datafix.kannada.life`.
   - Verify via DNS TXT. Submit `https://datafix.kannada.life/sitemap.xml`.
   - URL Inspection -> Request indexing for the homepage and each tool page.
   - Re-check weekly: Performance (queries/pages/CTR), Pages (indexed/excluded), Enhancements (FAQ/Article rich results).
2. **Bing Webmaster Tools** (bing.com/webmasters)
   - Import site + sitemap from Google Search Console (one click).
   - Bing syndicates to **Yahoo, DuckDuckGo, Brave Search and Ecosia** - this one submission covers all of them.
3. **IndexNow** - already wired: run `npm run indexnow` after every deploy. Covers Bing, Yandex, Naver, Seznam.
4. **Yandex Webmaster** (webmaster.yandex.com) - add site, submit sitemap (relevant for RU/CIS traffic).
5. **Baidu Ziyuan** (ziyuan.baidu.com) - optional; mainly useful for China traffic, can be slow to verify from outside China.
6. **Naver Search Advisor** (searchadvisor.naver.com) - optional; relevant for Korean traffic.

There is no legitimate "submit once, rank everywhere" shortcut and no fee-based submission service - anyone selling that is scamming. Google/Bing find sites from the sitemap, IndexNow, and links pointing at the domain.

## 5. Directory & software listings (free, do over 2-4 weeks)

List DataFix everywhere people look for tools. Use the same name, tagline ("Free CSV & Excel cleaner that runs locally in your browser - no upload"), category (Utilities / Data Tools) and the `datafix.kannada.life` URL plus `og-image.png` thumbnail.

| Platform | URL | Notes |
|---|---|---|
| AlternativeTo | alternativeto.net/software/new | List under CSV/Excel editors; add csvkit, LibreOffice as alternatives context |
| Product Hunt | producthunt.com/posts/new | Plan a launch day; prepare gallery from og-image + screenshots |
| SaaSHub | saashub.com/submit | Free listing, strong SEO domain |
| BetaList | betalist.com/submit | Early-adopter audience |
| Capterra / GetApp / Software Advice | capterra.com/vendors/sign-up | Free vendor profile, data-management category |
| G2 | g2.com/products/new | Free profile; collect reviews later |
| Trustpilot | trustpilot.com (claim domain) | Only once real users exist |
| Crunchbase | crunchbase.com/organization | Basic free profile for entity recognition |
| F6S | f6s.com/submit | Free startup listing |
| StartupStash | startupstash.com | Free tier listing |
| Uneed | uneed.best | Launch listing |
| MicroLaunch | microlaunch.net | Launch listing |
| Fazier | fazier.com | Launch listing |
| Indie Hackers | indiehackers.com | Post in-tools/product pages, share build story |
| Hacker News | news.ycombinator.com/submit | "Show HN: DataFix" - only with a genuine technical story (local processing, Web Workers) |
| Reddit | r/excel, r/dataanalysis, r/shopify, r/woocommerce | Answer real questions with the tool as the solution; follow each subreddit self-promotion rules, never spam |
| GitHub | github.com (profile/repo) | Publish a public README repo linking the site; GitHub ranks well for tool queries |

Also: same username/handle on X, LinkedIn Company Page (optional) and YouTube (tutorials below), all linking back to `https://datafix.kannada.life`.

## 6. AI search visibility (ChatGPT / Perplexity / Gemini / Claude)

- Done in code: prerendered crawlable HTML, explicit AI-crawler allowances in robots.txt, `llms.txt`, FAQ schema, Article schema, RSS.
- Keep answers quotable: short definitional paragraphs ("A row is a duplicate when every column matches exactly...") get cited by AI engines.
- Get mentioned on high-authority pages (directories above, genuine forum answers, helpful blog comments) - AI engines cite sources they trust.
- Google is explicit that `llms.txt` is not required for Google itself; it mainly helps other assistants. The prerendered pages are what actually matter.

## 7. Content roadmap (each post targets one long-tail query)

Publish steadily, 1-2 per month, each linking to its tool and 1-2 sibling tools:

1. "How to remove duplicates in Excel without formulas" -> /excel-cleaner
2. "Excel keeps changing leading zeros in CSV - how to stop it" -> /csv-to-excel
3. "Shopify CSV import errors and how to fix each one" -> /csv-validator
4. "CSV vs Excel: which format should you import?" -> /csv-cleaner
5. "How to clean a mailing list before Mailchimp import" -> /remove-duplicates
6. "Compare two Excel files and find changed rows" -> /compare-csv-files
7. "WooCommerce product export fields explained" -> /woocommerce-to-shopify
8. "How to fix a broken CSV: delimiters, encoding and ragged rows" -> /csv-validator
9. "Bulk-remove duplicate customers from a CRM export" -> /remove-duplicates
10. "Convert Excel to CSV without losing special characters" -> /excel-to-csv

## 8. Off-page rules

- Earn links by being useful: free sample-data downloads, answers to real forum questions, the blog guides above.
- Never buy links, never join link exchanges, never copy competitor pages - all are penalised.
- Local SEO (Google Business Profile) does not apply - DataFix has no physical location or local service area.

## 9. Measurement loop (30 min/week)

1. Search Console: top queries -> new pages or title tweaks; impressions with low CTR -> rewrite title/description; pages stuck at position 8-20 -> add internal links/content.
2. Bing Webmaster: same report (covers Yahoo/DDG/Brave traffic).
3. Plausible referrers: which directories/forums actually send visitors - double down there.
4. After each deploy: `npm run build && npm run indexnow`, confirm sitemap lastmod updated in Search Console.

## 10. Honest expectations

Technical SEO is now done, but rankings are not instant and not guaranteed: new domains typically need weeks-to-months, indexed pages, and external mentions before they outrank established competitors. The fastest realistic wins are the long-tail blog queries and directory listings; the head terms ("csv cleaner") are fought over by established tools.
