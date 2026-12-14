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
3. Click **Deploy**.

### Security Model
- **Zero Default Credentials on Vercel**: If `ADMIN_EMAIL` or `ADMIN_PASSWORD` is unset on Vercel, `/api/auth/login` refuses every login attempt (`503`).
- **3-Factor Secret Verification**: Constant-time (`crypto.timingSafeEqual`) check of Email + Password + `ADMIN_ACCESS_KEY`.
- **Stateless HMAC-SHA256 Sessions**: Signed `HttpOnly`, `SameSite=Strict`, `Secure` cookies that work reliably across all Vercel Serverless instances.
- **Brute-Force Protection**: 5 attempts per 15 minutes per IP + 450ms constant failure delay.
- **Next.js `proxy.ts` Edge/Server Guard**: Blocks unauthenticated `/admin/*` and `/api/admin/*` requests before route handlers execute and sets `X-Robots-Tag: noindex, nofollow, noarchive`.

> **Note on Persistence on Vercel**: Vercel Serverless Functions have a read-only bundle filesystem and writable `/tmp` storage. Forge automatically reads bundled logos/covers from `storage/` and writes SQLite/uploads to `/tmp/` so it deploys with zero `EROFS` errors. Note that `/tmp` resets on cold starts; for permanent cross-redeploy CMS persistence on a single host, deploy the included `Dockerfile` on Railway/Fly.io/Render with persistent volumes (`/app/data`, `/app/storage`).

## Local Development

```bash
npm install
npm rebuild better-sqlite3
npm run dev
```

In local dev (when `VERCEL` is not set), default credentials fall back to `admin@forgeapi.org` / `ForgeAdmin2026!` unless overridden in `.env.local`.
