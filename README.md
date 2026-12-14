# Forge — Official Website & Dynamic CMS Platform

Production web platform for **Forge**, a software development company, developer tools maker, and engineering studio.

## Deploying to Vercel

1. Import `whozzdrew/Forge-s-rework` in [Vercel](https://vercel.com/new).
2. Add these **Environment Variables** in **Project Settings → Environment Variables** (required to unlock `/admin`):
   - `NEXT_PUBLIC_SITE_URL` — your live URL (e.g. `https://forge.dev`)
   - `ADMIN_EMAIL` — your private administrator email
   - `ADMIN_PASSWORD` — strong password (minimum 10 characters; no default password works on Vercel)
   - `ADMIN_ACCESS_KEY` — extra secret access key required as a 3rd factor on `/admin/login`
   - `SESSION_SECRET` — random 32+ character string used to sign HMAC-SHA256 session cookies
3. **Enable Persistent Database (Required so Admin changes persist globally on Vercel)**:
   - Open your Vercel project → **Storage** tab → **Create Database** → select **Neon (Serverless Postgres)** (Free tier) and connect it to the project.
   - Vercel automatically injects `DATABASE_URL` / `POSTGRES_URL` into your environment.
4. Click **Deploy** (or **Redeploy** after connecting Neon). On first load, Forge automatically creates all Postgres tables, seeds initial data, and persists all admin changes (themes, branding, projects, services, pricing, partners, sponsors, media uploads, and contacts) globally across every Vercel serverless instance.

### Security Model
- **Zero Default Credentials on Vercel**: If `ADMIN_EMAIL` or `ADMIN_PASSWORD` is unset on Vercel, `/api/auth/login` refuses every login attempt (`503`).
- **3-Factor Secret Verification**: Constant-time (`crypto.timingSafeEqual`) check of Email + Password + `ADMIN_ACCESS_KEY`.
- **Stateless HMAC-SHA256 Sessions**: Signed `HttpOnly`, `SameSite=Strict`, `Secure` cookies that work reliably across all Vercel Serverless instances.
- **Brute-Force Protection**: 5 attempts per 15 minutes per IP + 450ms constant failure delay.
- **Next.js `proxy.ts` Edge/Server Guard**: Blocks unauthenticated `/admin/*` and `/api/admin/*` requests before route handlers execute and sets `X-Robots-Tag: noindex, nofollow, noarchive`.

> **Database & Media Architecture**: When `DATABASE_URL` / `POSTGRES_URL` is configured (e.g. Neon Postgres on Vercel), Forge uses Postgres for all CMS data and stores uploaded media assets directly in Postgres so every edit and upload persists globally across cold starts and serverless instances. In local development without `DATABASE_URL`, Forge automatically falls back to local SQLite (`data/forge.db`) and `storage/`.

## Local Development

```bash
npm install
npm rebuild better-sqlite3
npm run dev
```

In local dev (when `VERCEL` is not set), default credentials fall back to `admin@forgeapi.org` / `ForgeAdmin2026!` unless overridden in `.env.local`.
