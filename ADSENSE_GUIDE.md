# Google AdSense Setup Guide — NaveShield (ipo.naveshield.com)

Everything AdSense-related is controlled from **one file**: `src/config/adsense.ts`.
You never paste raw `<script>` tags into pages. The site injects them for you.

| What | File | Line |
|---|---|---|
| Publisher ID (`ca-pub-…`) | `src/config/adsense.ts` | **13** (`ADSENSE_CLIENT_ID`) |
| 160x600 left sidebar slot ID | `src/config/adsense.ts` | **17** (`left160x600`) |
| 300x600 right sidebar slot ID | `src/config/adsense.ts` | **19** (`right300x600`) |
| 728x90 in-content banner slot ID | `src/config/adsense.ts` | **21** (`banner728x90`) |
| AdSense `<script>` loader (reads the ID above) | `src/app/layout.tsx` | **51–66** |
| `<ins class="adsbygoogle">` markup for all 3 units | `src/components/AdSlot.tsx` | whole file |
| `ads.txt` | `ads.txt.example` → copy to `public/ads.txt` | — |

---

## Step 1: Apply for AdSense (before approval)

1. Deploy the site to `ipo.naveshield.com` (see README.md). The Privacy Policy, About and Contact pages that AdSense reviewers look for already exist.
2. Sign up at https://adsense.google.com and add the site `ipo.naveshield.com`.
3. AdSense shows a code snippet like this:
   ```html
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1234567890123456" crossorigin="anonymous"></script>
   ```
   Copy **only** the `ca-pub-1234567890123456` part.
4. Open `src/config/adsense.ts`, **line 13**, and replace the placeholder:
   ```ts
   export const ADSENSE_CLIENT_ID = 'ca-pub-1234567890123456';
   ```
   This makes `src/app/layout.tsx` (lines 51–66) load the exact script above on every page, using `next/script` with `strategy="afterInteractive"` so it doesn't slow first paint.
5. Create `public/ads.txt` from the example, with your number (without `ca-`):
   ```
   google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0
   ```
6. `npm run build`, redeploy, then click **Request review** in AdSense.

> Prefer a hard-coded tag? Delete the `{ADSENSE_ENABLED && (<Script …/>)}` block in `src/app/layout.tsx` and paste Google's `<script>` in its place inside `<body>`. The config approach is recommended.

## Step 2: Create the 3 ad units (after approval)

In AdSense go to **Ads → By ad unit → Display ads** and create:

| Name (suggestion) | Size | Where it shows |
|---|---|---|
| `NaveShield Left 160x600` | Fixed, **160 × 600** | Left sticky sidebar (desktop), stacked below content on mobile |
| `NaveShield Right 300x600` | Fixed, **300 × 600** | Right sticky sidebar, above the info card |
| `NaveShield Banner 728x90` | **Responsive** (horizontal) | Below the main table/cards on every page |

For each unit AdSense shows code containing `data-ad-slot="9876543210"`. Copy that number into `src/config/adsense.ts`:

```ts
export const AD_SLOTS = {
  left160x600: '9876543210',  // line 17
  right300x600: '8765432109', // line 19
  banner728x90: '7654321098', // line 21
} as const;
```

`npm run build` and redeploy. Each box switches from the grey placeholder to a live ad once its slot ID is real. Units still on the placeholder IDs stay placeholders, so it's safe to add them one at a time.

## How it works

- `AdSlot.tsx` always renders the AdSense markup:
  ```html
  <ins class="adsbygoogle" data-ad-client="ca-pub-…" data-ad-slot="…" style="display:inline-block;width:300px;height:600px"></ins>
  ```
  It calls `(adsbygoogle = window.adsbygoogle || []).push({})` once per unit, only when that unit's slot is configured.
- Every slot has a fixed reserved size, so ads never push content around (no CLS penalty).
- No ad ever appears inside a table or between calculator controls (AdSense placement policy).

## Policy checklist
- [x] Privacy Policy with the Google / DoubleClick DART cookie disclosure and opt-out links (`/privacy-policy`)
- [x] About and Contact (`/about`, `contact@ipo.naveshield.com`)
- [x] Clear financial disclaimer (not investment advice, SEBI 23 Nov 2026 advisory)
- [ ] Optional for EEA/UK visitors: enable Google's consent message (AdSense → Privacy & messaging)
