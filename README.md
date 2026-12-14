# NaveShield — IPO GMP Today (ipo.naveshield.com)

Ultra-fast, SEO-optimised, static IPO Grey Market Premium tracker.
**Next.js 15 (App Router, `output: 'export'`) + Tailwind CSS.** No UI libraries, no web fonts, no images to download.

Pages: `/` Today IPO · `/past-ipo` Past IPO · `/about` About · `/privacy-policy` Privacy Policy & Disclaimer.
Hindi is the default; the **हिन्दी / English** button switches every label and remembers the choice.

## Run locally
```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static site -> out/
npm start            # preview out/ (npx serve)
```
Requires Node.js 18.18+ (20 LTS recommended).

## Daily update (about 10 seconds)
Edit **`src/data/ipoData.ts`** only:
1. `SITE_DATE`: today's date (drives the tagline, headings, table header, sitemap).
2. `todayIpos`: change `gmp` (and `status: 'Open' | 'Upcoming'`). Listing price, profit, gain % and the calculator are computed automatically.
3. When an IPO lists, move it to `pastIpos` with `finalGmp`, `listingPrice` and `listingDate`.
4. `sidebarNotes`: the one-line right-sidebar updates.
5. Commit and push (Cloudflare rebuilds), or `npm run build` and upload `out/`.

> The IPO figures in the file are the sample values from the design mock-ups, plus rows named "Sample …" for pagination. Replace them with real data before launch.

The SEBI advisory date (`SEBI_ADVISORY`) and contact email (`CONTACT_EMAIL`) are in the same file. All Hindi/English text is in `src/i18n/dictionary.ts`.

## Deploy to Cloudflare Pages
**Git (recommended):** push this folder to GitHub, then go to Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git.
- Framework preset: **Next.js (Static HTML Export)**
- Build command: `npm run build`
- Build output directory: `out`
- Environment variable: `NODE_VERSION = 20`

Then go to Custom domains → add `ipo.naveshield.com` (and `www`).

**Direct upload:** `npm run build`, then `npx wrangler pages deploy out --project-name naveshield`.

`public/_headers` sets long-term caching for hashed assets. `trailingSlash: true` gives clean URLs (`/past-ipo/`).

## AdSense
See **ADSENSE_GUIDE.md**. In short: paste your `ca-pub-…` ID and 3 slot IDs into `src/config/adsense.ts`. Until then, tidy placeholder boxes show and no ad script loads.

## Project structure
```
src/
  app/
    layout.tsx            # header, SEBI strip, footer, SEO metadata, AdSense loader
    page.tsx              # /            Today IPO (+ JSON-LD ItemList)
    past-ipo/page.tsx     # /past-ipo
    about/page.tsx        # /about
    privacy-policy/page.tsx
    sitemap.ts robots.ts not-found.tsx globals.css
  components/
    Header.tsx            # logo, 3 tabs (none active on /privacy-policy), live IST clock, language toggle
    WarningStrip.tsx  Footer.tsx  AdSlot.tsx  PageShell.tsx (3-column layout, cards)
    HomeContent.tsx       # profit calculator + today's table
    PastContent.tsx       # search, month & gain/discount filters, pagination
    AboutContent.tsx  PrivacyContent.tsx  LanguageProvider.tsx  LiveClock.tsx  Logo.tsx  format.ts
  config/adsense.ts       # AdSense IDs
  data/ipoData.ts         # ALL IPO data
  i18n/dictionary.ts      # Hindi + English strings
```

## Layout
- **Desktop (≥1280 px):** 160 px sticky ad | content | 300 px sticky ad + info card.
- **Mobile/tablet:** content first (calculator and live GMP list), then the ad sidebars stacked below. Tables become cards on phones, so there's no horizontal scrolling.

## Performance & SEO
- Fully pre-rendered HTML (Hindi) for every page, about 113 kB first-load JS, system fonts only.
- Per-page `<title>`, meta description, canonical URL, OpenGraph/Twitter tags targeting "IPO GMP Today", JSON-LD, `sitemap.xml`, `robots.txt`.
- The AdSense script loads after the page is interactive and ad boxes reserve their size (no layout shift).
