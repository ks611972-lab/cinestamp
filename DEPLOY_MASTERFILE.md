# 🚀 CINESTAMP — DEPLOYMENT MASTERFILE
### Complete production deployment guide · Next.js 16 + PostgreSQL (Drizzle ORM)
**Product:** CineStamp — *Your Night. Your Story.* · Featuring **THE DOOMSDAY ARCHIVE** (emerald-gothic, 12 templates) + Premiere Night Collection

> ⚠️ The `https://3000-*.e2b.app` preview links from the AI workspace are **temporary sandbox URLs** (token-protected, HTTP 403 when opened directly). For a permanent public website, deploy using **one** of the 3 options below.

---

## ✅ What's in this package

| File | Purpose |
|---|---|
| `Dockerfile` + `docker-compose.yml` | One-command VPS/container deploy (app + PostgreSQL) |
| `vercel.json` | Vercel one-click/import configuration |
| `.env.production.example` | All production environment variables (template) |
| `deploy.sh` | One-command VPS deploy script (schema + seed + build + PM2) |
| `src/db/seed.ts` | Seeds 5 collections (2 active, 3 upcoming) — idempotent, no fake data |
| `DEPLOY_MASTERFILE.md` | This file |

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL + Drizzle ORM · HTML5 Canvas rendering (photos never leave the browser)

---

## 🏆 OPTION A — Vercel + Free PostgreSQL (FASTEST · RECOMMENDED)

**Time: ~10 minutes · Cost: ₹0 to start**

### Step 1 — Create a free PostgreSQL database
Pick one:
- **Neon** → https://neon.tech → Create project → copy the `postgresql://…` connection string
- **Supabase** → https://supabase.com → New project → Settings → Database → Connection string (URI)

### Step 2 — Push this code to GitHub
```bash
git init && git add . && git commit -m "CineStamp production"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/cinestamp.git
git push -u origin main
```

### Step 3 — Import into Vercel
1. https://vercel.com → **Add New → Project** → import your `cinestamp` repo
2. Framework auto-detects **Next.js** (config already in `vercel.json`, region Mumbai `bom1`)
3. **Environment Variables** — add these (from `.env.production.example`):

| Variable | Value |
|---|---|
| `DATABASE_URL` | Your Neon/Supabase connection string |
| `PUBLIC_SITE_URL` | `https://your-project.vercel.app` (later: your domain) |
| `NEXT_PUBLIC_SITE_URL` | Same as above |
| `ENTITLEMENT_SECRET` | Run: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ANALYTICS_SALT` | Run the same command again (different value) |
| `ADMIN_PASSWORD` | A strong password for `/admin` |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Your real support email |
| `NEXT_PUBLIC_OWNER_NAME` | Your legal name/company |
| `STRICT_FRAME_OPTIONS` | `true` |
| `PAYMENTS_ENABLED` | `false` (turn on later — see §5) |
| `ADS_ENABLED` | `false` (turn on later — see §6) |

4. Click **Deploy** → wait ~2 minutes

### Step 4 — Create tables + seed (one time only)
On your own computer, pointing at the **production** database:
```bash
DATABASE_URL="postgresql://…your-production-db…" npx drizzle-kit push
DATABASE_URL="postgresql://…your-production-db…" npx tsx src/db/seed.ts
```

### Step 5 — Verify (all must return 200)
```
https://your-project.vercel.app/api/health        → {"ok":true}
https://your-project.vercel.app/                  → Homepage
https://your-project.vercel.app/collections       → THE DOOMSDAY ARCHIVE (12 templates)
https://your-project.vercel.app/create            → Studio
```

### Step 6 — Custom domain (optional)
Vercel → Project → Settings → Domains → add `your-domain.com`, then point DNS as instructed and update `PUBLIC_SITE_URL` + `NEXT_PUBLIC_SITE_URL`.

---

## 🐳 OPTION B — Docker on any VPS (Hostinger / DigitalOcean / AWS / Hetzner)

**Time: ~15 minutes · Full control · App + Database in one command**

```bash
# On the server (Ubuntu 22.04+ with Docker installed):
git clone https://github.com/YOUR-USERNAME/cinestamp.git
cd cinestamp

cp .env.production.example .env.production
nano .env.production        # fill DATABASE secrets, domain, passwords

docker compose --env-file .env.production up -d --build
docker compose exec app npx drizzle-kit push
docker compose exec app npx tsx src/db/seed.ts

curl http://localhost:3000/api/health   # → {"ok":true}
```

**Put it on your domain with HTTPS (Nginx reverse proxy):**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        # Country detection (Cloudflare alternative):
        proxy_set_header CF-IPCountry $http_cf_ipcountry;
    }
}
```
Then: `sudo certbot --nginx -d your-domain.com`

**Useful commands:** `docker compose logs -f app` · `docker compose up -d --build` (redeploy) · `docker compose down` (stop, data kept in volume `cinestamp_db`)

---

## 🖥️ OPTION C — VPS with Node.js + PM2 (no Docker)

```bash
# Server needs: Node.js 20+, PostgreSQL 15+, git
git clone https://github.com/YOUR-USERNAME/cinestamp.git && cd cinestamp
cp .env.production.example .env.production   # fill it in
npm i -g pm2
bash deploy.sh        # installs, pushes schema, seeds, builds, starts on :3000
```
Then add the same Nginx + Certbot HTTPS block from Option B.

Railway / Render also work: create a PostgreSQL add-on, set the same env vars, build `npm run build`, start `npm run start`, then run the Step-4 schema/seed commands once.

---

## 🔑 Environment variables — what actually matters

| Variable | Required? | Notes |
|---|---|---|
| `DATABASE_URL` | ✅ Yes | Without it the site returns 500. Neon/Supabase free tier is fine. |
| `ENTITLEMENT_SECRET` | ✅ Yes (prod) | Signs premium HD download passes. Random 64-char hex. |
| `ANALYTICS_SALT` | ✅ Yes (prod) | Privacy-safe analytics hashing. Random 64-char hex. |
| `ADMIN_PASSWORD` | Recommended | Protects `/admin`. Leave empty = admin locked (safe). |
| `PUBLIC_SITE_URL` / `NEXT_PUBLIC_SITE_URL` | ✅ Yes | Your real domain, no trailing slash. |
| `PAYMENTS_ENABLED` | No | Keep `false` until a gateway below is approved. Free downloads always work. |
| `ADS_ENABLED` | No | Keep `false` until AdSense approves you. No fake ads are ever shown. |
| `STRICT_FRAME_OPTIONS` | No | `true` on your own domain (clickjacking protection). |

Full annotated list: **`.env.production.example`**

---

## 💳 5. Turning ON payments (later, when ready)

Free Standard PNG downloads work forever with payments OFF. When you're ready:

**India — Cashfree:** set `PAYMENTS_ENABLED=true`, `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, `CASHFREE_ENVIRONMENT=production`. Webhook URL to register in Cashfree:
`https://your-domain.com/api/payments/webhook/cashfree`

**International — PayPal:** set `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_WEBHOOK_ID`, `PAYPAL_ENVIRONMENT=production`. Webhook:
`https://your-domain.com/api/payments/webhook/paypal`

**India — Bank-approved merchant UPI QR (optional):** `MANUAL_QR_ENABLED=true` + QR image URL + merchant name. Orders stay *pending* until you verify them in `/admin`. Never use a personal QR.

> Test first with `PAYMENT_SANDBOX_MODE=true` on a staging deploy — never in production.

## 📢 6. Turning ON ads (later, when AdSense approves)

Set `ADS_ENABLED=true`, `ADSENSE_CLIENT_ID=ca-pub-…`, and the 3 slot IDs (`ADSENSE_SLOT_HOME/COLLECTIONS/PREVIEW`). Ads never appear for premium users, never block downloads, and empty slots collapse automatically.

## 🌍 7. Country detection (₹ / $ pricing)

Behind **Cloudflare** (free plan): enable the orange-cloud proxy — `cf-ipcountry` is forwarded automatically. On Nginx without Cloudflare, pass a country header as shown in Option B. Manual region switcher in the site header always works regardless. No GPS is ever requested; no full IPs are stored.

---

## 🩺 Troubleshooting

| Symptom | Fix |
|---|---|
| Blank page / 500 on every page | `DATABASE_URL` missing/wrong, or tables not created → run Step 4 (`drizzle-kit push` + seed) |
| `{"ok":false}` on `/api/health` | Database unreachable — check connection string & that Neon/Supabase project isn't paused |
| Collections page empty | Seed didn't run → `npx tsx src/db/seed.ts` against production DB |
| Prices show $ instead of ₹ | You're not behind Cloudflare / no country header — use the header switcher, or set `DEFAULT_MARKET=IN` |
| `/admin` says "not configured" | Set `ADMIN_PASSWORD` in env and redeploy |
| Site blocked in an iframe ("refused to connect") | Set `STRICT_FRAME_OPTIONS=false` (only needed when embedding) |
| Build fails on Vercel | Check the build log for the missing env var; `DATABASE_URL` must exist at deploy time |

## 🔒 Pre-launch checklist
- [ ] `ENTITLEMENT_SECRET`, `ANALYTICS_SALT`, `ADMIN_PASSWORD` are strong & unique
- [ ] `.env.production` is **not** committed to git (it's in `.gitignore`)
- [ ] HTTPS working on your domain
- [ ] `/api/health` returns `{"ok":true}`
- [ ] Created one free collectible end-to-end on a phone + downloaded the PNG
- [ ] Legal pages show your real name/email (env vars above)
- [ ] Payments/ads left OFF until gateways approve you
