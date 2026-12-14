# Forge — Official Website & Dynamic CMS Platform

Production web platform for **Forge**, a software development company, AI infrastructure provider, and engineering studio.

## Architecture

- **Framework**: Next.js App Router (TypeScript, SSR for SEO & AI crawlability)
- **Styling**: Custom Vanilla CSS design system (`src/app/globals.css`) with dynamic CSS custom properties driven by Admin Branding settings
- **Database**: SQLite (`better-sqlite3`, WAL mode) stored in `data/forge.db`
- **File Storage**: Private server-side storage in `storage/media/` and `storage/downloads/` served via validated API routes (`/api/media/[id]`, `/api/downloads/[id]`)
- **Authentication**: `crypto.scrypt` salted password hashing + HTTP-only `SameSite=Lax` database-backed session cookies + rate limiting

## Public Routes

- `/` — Dynamic Forge homepage with interactive Ecosystem Showcase, Featured Projects, Capabilities, Services, Philosophy, and `Organization` JSON-LD
- `/projects` — Dynamic product catalog with search, category tabs, and status filters
- `/projects/[slug]` — Individual SSR product pages with interactive gallery/lightbox, features, technical specs, status-gated downloads, `SoftwareApplication` & `BreadcrumbList` JSON-LD
- `/services` — Agency services directory & validated contact form
- `/contact` — Dedicated project inquiry page
- `/privacy`, `/terms` — Legal pages
- `/llms.txt` & `/llms-full.txt` — Dynamically generated Markdown summaries for AI crawlers
- `/sitemap.xml` & `/robots.txt` — Dynamically generated from published database entries

## Admin CMS (`/admin`)

Default seeded credentials (override via `.env` before first boot, or change inside `/admin/branding`):

- **URL**: `/admin/login`
- **Email**: `admin@forgeapi.org`
- **Password**: `ForgeAdmin2026!`

Admin modules:
- `/admin` — Live database KPIs & audit activity log
- `/admin/projects` — Full Project CRUD, instant status switcher, featured/publish toggles, 5-tab editor with Downloads Manager & per-project SEO
- `/admin/services` — Full CRUD for agency services
- `/admin/media` — Managed image library (upload, preview, replace, delete)
- `/admin/content` — Edit homepage sections, navigation links, and footer
- `/admin/branding` — Replace main logo, alt logo, favicon, brand colors, socials, and admin password
- `/admin/contacts` — Client inquiry inbox with status workflow (`pending`, `contacted`, `completed`)
- `/admin/seo` — Global metadata, indexing switch, and live links to `/llms.txt` & `/sitemap.xml`

## Local Development

```bash
npm install
npm rebuild better-sqlite3
npm run dev
```

## Production Deployment

Copy `.env.example` to `.env`, set a strong `ADMIN_PASSWORD` and `NEXT_PUBLIC_SITE_URL`, and deploy with Node or Docker:

```bash
docker build -t forge-web .
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_SITE_URL=https://forgeapi.org \
  -e ADMIN_EMAIL=admin@forgeapi.org \
  -e ADMIN_PASSWORD=your-strong-password \
  -v forge_data:/app/data \
  -v forge_storage:/app/storage \
  forge-web
```
