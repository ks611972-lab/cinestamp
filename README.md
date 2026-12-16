# CineStamp — *Your Night. Your Story.*

A complete, mobile-first **Personalised Digital Collectibles Platform** built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **HTML5 Canvas**, and **PostgreSQL (Drizzle ORM)**.

> **Central Idea:** *"Create something worth keeping from a night worth remembering."*
>
> **Important Notice:** `CineStamp` is a provisional working brand name pending trademark and domain checks. All generated collectibles are original, fictional entertainment keepsakes — never official cinema tickets, scannable passes, or government/studio-issued IDs.

---

## Architecture & Stack Note

This repository is provisioned as a **Next.js 16 (App Router) + PostgreSQL + Drizzle ORM** fullstack application. Rather than fighting the runtime environment, the platform adapts the modular blueprint cleanly onto Next.js Route Handlers and PostgreSQL while remaining **100% Cloudflare-ready**:

- **Frontend:** React 19, Next.js App Router, TypeScript, Tailwind CSS v4.
- **Image Rendering Engine:** Shared deterministic **HTML5 2D Canvas** renderer (`src/services/rendering/`) supporting 4 categories × 2 styles = **8 polished templates** at exact `4:5` portrait ratio:
  - **Free Standard:** `1080 × 1350` PNG with discreet CineStamp attribution pill.
  - **Premium HD:** `2160 × 2700` PNG or WebP with zero watermark.
- **Privacy-First Photos:** Uploaded images are validated (JPG/PNG/WebP, max 8 MB), cropped/panned/zoomed/rotated locally via `ImageUploaderCropper`, and rendered directly in the browser. Photos are never uploaded to or stored on the server.
- **Country Detection:** `src/services/geolocation.ts` reads `cf-ipcountry` (Cloudflare IP Geolocation) first, with `x-vercel-ip-country` / `x-country-code` fallbacks. No browser GPS permission is ever requested and full IP addresses are never stored.
- **Database:** PostgreSQL via Drizzle ORM (`src/db/schema.ts`) storing `collections`, `payment_orders`, `entitlements`, `entitlement_redemptions`, `webhook_events`, `analytics_events`, and `admin_sessions`. No fabricated analytics, reviews, or orders are ever seeded.
- **Security:** `Permissions-Policy: geolocation=()`, `X-Content-Type-Options: nosniff`, optional `X-Frame-Options: SAMEORIGIN` (set `STRICT_FRAME_OPTIONS=true` for standalone production outside embedded preview iframes), Zod request validation, anonymized daily-hashed rate limiting, HMAC-SHA256 signed `HttpOnly` entitlement tokens (only SHA-256 hash stored in DB), atomic credit redemption, and webhook signature verification.

---

## Implemented Features

1. **THE DOOMSDAY ARCHIVE (12 Distinct Templates) + Classic Premiere Night Collection**
   - Configurable per-collection theme engine (`src/config/collection-themes.ts` & `src/config/templates.ts`) keeping the CineStamp brand separate from each collection's visual identity.
   - **THE DOOMSDAY ARCHIVE** (*"WHEN THE UNIVERSE ENDS, YOUR STORY REMAINS."*) includes **12 genuinely distinct emerald-gothic templates** (3 compositions per product × 4 products), every template rendered in both **Cinematic Realm** and **Arcane Meme** styles using the obsidian black (`#080B09`), forest green (`#123D2B`), emerald green (`#176B46`), ethereal green (`#A2B98A`), gunmetal (`#303B35`), ancient gold (`#B59A62`), and metallic silver (`#D0D0C5`) palette:
     - **MULTIVERSE SURVIVOR ID:** Sovereign Emerald Credential (`ARC-ID-01`), Citadel Vault Record (`ARC-ID-02`), Rose Window Sanctum ID (`ARC-ID-03`).
     - **FINAL NIGHT REPORT:** Arcane Telemetry Chronicle (`ARC-NR-04`), Illuminated Chronicle Folio (`ARC-NR-05`), Vault Dispatch Scroll (`ARC-NR-06`).
     - **LAST SQUAD STANDING:** Cathedral Ensemble Poster (`ARC-SQ-07`), Order of Survivors Manifest (`ARC-SQ-08`), Sanctum Triptych Gallery (`ARC-SQ-09`) — supporting **both group photos and up to 5 individual member portraits**.
     - **CLASSIFIED DOOMSDAY DOSSIER:** Sovereign Classified File (`ARC-CD-10`), Dimensional Ward Monitor (`ARC-CD-11`), Ethereal Intercept Archive (`ARC-CD-12`).
   - **8 original emerald-gothic composite backgrounds** (`public/assets/doomsday/`): `bg-stained-glass.jpg`, `bg-rose-window.jpg`, `bg-gothic-vault.jpg`, `bg-gothic-castle.jpg`, `bg-throne-room.jpg`, `bg-emerald-rift.jpg`, `bg-cloaked-hall.jpg`, `bg-oxidised-metal.jpg`, plus `banner-doomsday.jpg`, `metal-patina.jpg`, and `bg-parchment.jpg`.
   - **Classic Premiere Night Collection** remains selectable via the `/collections` switcher:
   - **Survivor Identity** (`survivor-id`) — *Obsidian Clearance* (Cinematic) & *Pop-Sticker Badge* (Fun)
   - **Movie Night Wrapped** (`movie-night-wrapped`) — *Premiere Chronicle* (Cinematic) & *Sunburst Recap* (Fun)
   - **Last Squad Standing** (`last-squad-standing`) — *Ensemble Edition* (Cinematic) & *Chaos Crew Zine* (Fun), up to 5 members with dynamic non-overlapping grid
   - **Classified Incident Report** (`classified-report`) — *Archival File // Noir* (Cinematic) & *Top Secret-ish Memo* (Fun)
   - Instant style switching without losing entered text or cropped photos.
   - Auto-fitting typography, multiline wrapping, and safe truncation for long names.
   - Zero fake QR codes or admission barcodes.

2. **All 6 Customer Screens + Legal + Admin**
   - `/` — Homepage with interactive fanned hero showcase, all 4 categories, How It Works, side-by-side Cinematic vs Fun switcher, collections roadmap, region-aware pricing, FAQ, and footer.
   - `/collections` — Active `Premiere Night Collection` + upcoming collection teasers (`Cricket Finals`, `Concert Nights`, `College Farewell`) with sponsorship-ready schema fields.
   - `/create` — Mobile-first personalisation editor with live preview, zoom modal, local photo upload/cropper, character counters, and tab-only `sessionStorage` draft persistence.
   - `/preview` — Full artwork preview, zoom lightbox, style switcher, Free Standard PNG download, and Premium HD upgrade or credit redemption.
   - `/checkout` — Plan switcher (Single HD vs Collector Pack ×3), market-specific providers, safe disabled state when `PAYMENTS_ENABLED=false`, idempotent order creation, and server-side verification.
   - `/success` — `"Your memory is ready!"` screen with clean download button (zero ads), WhatsApp share, Web Share API (with image file support), copy invite link, and Instagram Story tip.
   - `/privacy`, `/terms`, `/refund`, `/contact` — Full legal & support pages using configurable owner placeholders.
   - `/admin` — Session-protected internal dashboard reporting **actual database events and orders only**, country analytics, integration status booleans, and manual UPI QR order approval/rejection.

3. **SEO & Technical Readiness**
   - `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/icon.svg`, canonical URLs, Open Graph & Twitter metadata, and `WebApplication` JSON-LD.

---

## Local Setup Instructions

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL, ENTITLEMENT_SECRET, and optional ADMIN_PASSWORD

# 3. Push Drizzle schema to PostgreSQL
npx drizzle-kit push

# 4. Seed initial collections catalog (1 active + 3 upcoming; zero fake orders/analytics)
npx tsx src/db/seed.ts

# 5. Start development server
npm run dev
```

To build and run in production mode:

```bash
npm run build
npm run start
```

---

## Payment Configuration Instructions

Premium checkout is **safely disabled by default** (`PAYMENTS_ENABLED=false`). Free Standard downloads remain 100% functional.

Before enabling live payments, verify minimum transaction amounts, gateway fees, and digital-product eligibility with your chosen provider.

### 1. Cashfree (India Domestic + Optional International)
1. Set `PAYMENTS_ENABLED=true`.
2. Set `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, and `CASHFREE_ENVIRONMENT=sandbox` (or `production`).
3. Configure your Cashfree webhook URL to:
   `https://<your-domain>/api/payments/webhook/cashfree`
   Webhooks are verified via `x-webhook-timestamp` + raw payload HMAC-SHA256 against `x-webhook-signature`.
4. Only set `CASHFREE_INTL_ENABLED=true` once your account is approved for international USD collection.

### 2. PayPal Business (International USD)
1. Set `PAYMENTS_ENABLED=true`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_ENVIRONMENT=sandbox` (or `production`), and `PAYPAL_WEBHOOK_ID`.
2. Configure PayPal webhook URL to:
   `https://<your-domain>/api/payments/webhook/paypal`

### 3. Bank-Approved Merchant UPI QR (India Only, Optional)
1. Use **only** a merchant QR approved by your bank for commercial collection (never an unapproved personal QR).
2. Set `PAYMENTS_ENABLED=true`, `MANUAL_QR_ENABLED=true`, `MANUAL_QR_IMAGE_URL`, `MANUAL_QR_MERCHANT_NAME`, and `MANUAL_QR_UPI_ID`.
3. Customers submit their UPI UTR/reference; orders remain strictly `pending` until an administrator clicks **Verify** inside `/admin`.

### 4. Staging Sandbox Test Mode (Development/QA Only)
Set `PAYMENTS_ENABLED=true` and `PAYMENT_SANDBOX_MODE=true` to test server-created orders, simulated success/failure, signed entitlement cookies, and atomic HD credit redemption without external gateway credentials. Sandbox orders are tagged `isSandbox=true` and excluded from live revenue totals. **Never enable in production.**

---

## Advertising Configuration Instructions

Standard display advertising is **disabled by default** (`ADS_ENABLED=false`). No rewarded video ads exist, and empty `<AdSlot />` components return `null` so no blank boxes or fake ads appear.

1. Once approved by Google AdSense, set:
   ```env
   ADS_ENABLED=true
   ADSENSE_CLIENT_ID=ca-pub-xxxxxxxxxxxxxxxx
   ADSENSE_SLOT_HOME=1234567890
   ADSENSE_SLOT_COLLECTIONS=2345678901
   ADSENSE_SLOT_PREVIEW=3456789012
   ```
2. Visitors will see the consent banner (`ConsentBanner`) before ad scripts render inside eligible placements.
3. Visitors with active premium HD credits receive an **ad-free** experience automatically.

---

## Deployment & Cloudflare Geolocation

Deploy on any Node.js hosting platform supporting Next.js App Router + PostgreSQL (e.g., Railway, Render, Fly.io, VPS, or Vercel with Postgres) behind **Cloudflare DNS proxy (orange cloud)** with **IP Geolocation** enabled (on by default in Cloudflare).

Cloudflare automatically forwards `cf-ipcountry` to every request, enabling zero-GPS country detection. You can also test locally by sending a custom header:

```bash
curl -H "cf-ipcountry: IN" http://localhost:3000/api/market
curl -H "cf-ipcountry: US" http://localhost:3000/api/market
```

Set `ENTITLEMENT_SECRET`, `ANALYTICS_SALT`, `ADMIN_PASSWORD`, and `PUBLIC_SITE_URL` as private server secrets in your deployment dashboard.
