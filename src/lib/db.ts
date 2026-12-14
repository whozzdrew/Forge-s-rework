import Database from "better-sqlite3";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import {
  DEFAULT_STATUSES,
  type ActivityEntry,
  type AdvertisingSettings,
  type BrandingSettings,
  type ContactSubmission,
  type CustomStatusDefinition,
  type FooterSettings,
  type HomepageContent,
  type MediaAsset,
  type NavigationSettings,
  type PartnersSettings,
  type Project,
  type ProjectDownload,
  type SEOSettings,
  type ServiceItem,
  type SiteBundle,
} from "./types";

const ROOT_DIR = process.cwd();
const IS_VERCEL = process.env.VERCEL === "1";

export const BUNDLED_MEDIA_DIR = path.join(ROOT_DIR, "storage", "media");
export const BUNDLED_DOWNLOADS_DIR = path.join(ROOT_DIR, "storage", "downloads");

export const DATA_DIR = IS_VERCEL
  ? "/tmp/forge-data"
  : path.join(ROOT_DIR, "data");
export const STORAGE_MEDIA_DIR = IS_VERCEL
  ? "/tmp/forge-storage/media"
  : BUNDLED_MEDIA_DIR;
export const STORAGE_DOWNLOADS_DIR = IS_VERCEL
  ? "/tmp/forge-storage/downloads"
  : BUNDLED_DOWNLOADS_DIR;
const DB_PATH = process.env.DATABASE_PATH || path.join(DATA_DIR, "forge.db");

export function resolveMediaFile(filename: string): string | null {
  const safe = path.basename(filename);
  const writable = path.join(STORAGE_MEDIA_DIR, safe);
  if (fs.existsSync(writable)) return writable;
  const bundled = path.join(BUNDLED_MEDIA_DIR, safe);
  if (fs.existsSync(bundled)) return bundled;
  return null;
}

export function resolveDownloadFile(filename: string): string | null {
  const safe = path.basename(filename);
  const writable = path.join(STORAGE_DOWNLOADS_DIR, safe);
  if (fs.existsSync(writable)) return writable;
  const bundled = path.join(BUNDLED_DOWNLOADS_DIR, safe);
  if (fs.existsSync(bundled)) return bundled;
  return null;
}

let dbInstance: Database.Database | null = null;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, key] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function getDb(): Database.Database {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(STORAGE_MEDIA_DIR, { recursive: true });
  fs.mkdirSync(STORAGE_DOWNLOADS_DIR, { recursive: true });

  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  initSchema(db);
  seedIfEmpty(db);

  dbInstance = db;
  return db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS media (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      category TEXT NOT NULL DEFAULT 'other',
      alt_text TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL DEFAULT '',
      short_description TEXT NOT NULL,
      about_overview TEXT NOT NULL DEFAULT '',
      about_problem TEXT NOT NULL DEFAULT '',
      about_audience TEXT NOT NULL DEFAULT '',
      about_why TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Developer Tools',
      status TEXT NOT NULL DEFAULT 'in_development',
      published INTEGER NOT NULL DEFAULT 1,
      featured INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 0,
      release_version TEXT NOT NULL DEFAULT '',
      logo_url TEXT NOT NULL DEFAULT '',
      cover_url TEXT NOT NULL DEFAULT '',
      tags_json TEXT NOT NULL DEFAULT '[]',
      features_json TEXT NOT NULL DEFAULT '[]',
      screenshots_json TEXT NOT NULL DEFAULT '[]',
      tech_os_json TEXT NOT NULL DEFAULT '[]',
      tech_stack_json TEXT NOT NULL DEFAULT '[]',
      tech_requirements TEXT NOT NULL DEFAULT '',
      tech_compatibility TEXT NOT NULL DEFAULT '',
      changelog TEXT NOT NULL DEFAULT '',
      ctas_json TEXT NOT NULL DEFAULT '[]',
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      seo_og_image TEXT NOT NULL DEFAULT '',
      seo_canonical TEXT NOT NULL DEFAULT '',
      seo_noindex INTEGER NOT NULL DEFAULT 0,
      seo_keywords TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS project_downloads (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      label TEXT NOT NULL,
      version TEXT NOT NULL DEFAULT '',
      platform TEXT NOT NULL DEFAULT 'cross-platform',
      architecture TEXT NOT NULL DEFAULT 'universal',
      description TEXT NOT NULL DEFAULT '',
      source_type TEXT NOT NULL DEFAULT 'external',
      storage_filename TEXT,
      original_filename TEXT,
      file_size_bytes INTEGER,
      external_url TEXT,
      enabled INTEGER NOT NULL DEFAULT 1,
      download_count INTEGER NOT NULL DEFAULT 0,
      release_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL,
      cover_url TEXT NOT NULL DEFAULT '',
      features_json TEXT NOT NULL DEFAULT '[]',
      starting_price TEXT NOT NULL DEFAULT '',
      cta_label TEXT NOT NULL DEFAULT 'Start a conversation',
      cta_url TEXT NOT NULL DEFAULT '/contact',
      visible INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_submissions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT NOT NULL DEFAULT '',
      project_type TEXT NOT NULL,
      budget TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      ip_hash TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_name TEXT NOT NULL,
      actor_email TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

function fileSizeOrZero(filePath: string): number {
  try {
    return fs.statSync(filePath).size;
  } catch {
    return 0;
  }
}

function seedIfEmpty(db: Database.Database) {
  const now = new Date().toISOString();

  // 1. Seed Admin User
  const userCount = (db.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number }).c;
  if (userCount === 0) {
    const email = (process.env.ADMIN_EMAIL || "admin@forgeapi.org").toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "ForgeAdmin2026!";
    db.prepare(
      "INSERT INTO users (id, email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(crypto.randomUUID(), email, "Forge Admin", hashPassword(password), "admin", now);
  }

  // 2. Seed Managed Media Assets
  const mediaCount = (db.prepare("SELECT COUNT(*) as c FROM media").get() as { c: number }).c;
  if (mediaCount === 0) {
    const seedMedia = [
      {
        id: "forge-logo",
        filename: "forge-official-logo.png",
        original_name: "forge-official-logo.png",
        mime_type: "image/png",
        category: "company_logo",
        alt_text: "Forge official 3D logo",
      },
      {
        id: "forge-mark",
        filename: "forge-official-logo.png",
        original_name: "forge-official-logo.png",
        mime_type: "image/png",
        category: "company_logo",
        alt_text: "Forge official mark",
      },
      {
        id: "forge-api-cover",
        filename: "forge-api-cover.jpg",
        original_name: "forge-api-cover.jpg",
        mime_type: "image/jpeg",
        category: "cover",
        alt_text: "Forge API unified AI routing topology interface",
      },
      {
        id: "forge-ade-cover",
        filename: "forge-ade-cover.jpg",
        original_name: "forge-ade-cover.jpg",
        mime_type: "image/jpeg",
        category: "cover",
        alt_text: "Forge ADE multi-agent workspace and git worktree isolation interface",
      },
      {
        id: "forge-desktop-cover",
        filename: "forge-desktop-cover.jpg",
        original_name: "forge-desktop-cover.jpg",
        mime_type: "image/jpeg",
        category: "cover",
        alt_text: "Forge Desktop AI native workspace interface",
      },
      {
        id: "forge-ide-cover",
        filename: "forge-ide-cover.jpg",
        original_name: "forge-ide-cover.jpg",
        mime_type: "image/jpeg",
        category: "cover",
        alt_text: "Forge IDE code editor with inline AI diff interface",
      },
    ];

    const insertMedia = db.prepare(
      "INSERT INTO media (id, filename, original_name, mime_type, size_bytes, category, alt_text, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    for (const m of seedMedia) {
      const resolved = resolveMediaFile(m.filename);
      const size = resolved ? fileSizeOrZero(resolved) : 0;
      insertMedia.run(m.id, m.filename, m.original_name, m.mime_type, size, m.category, m.alt_text, now);
    }
  } else {
    // Auto-upgrade legacy SVG placeholders to the official Forge logo when present
    const officialPath = resolveMediaFile("forge-official-logo.png");
    if (officialPath) {
      const officialSize = fileSizeOrZero(officialPath);
      db.prepare(
        "UPDATE media SET filename = ?, original_name = ?, mime_type = ?, size_bytes = ? WHERE id IN ('forge-logo', 'forge-mark') AND filename IN ('forge-logo.svg', 'forge-mark.svg')"
      ).run("forge-official-logo.png", "forge-official-logo.png", "image/png", officialSize);

      const hasOfficialId = db
        .prepare("SELECT id FROM media WHERE id = 'forge-official-logo'")
        .get();
      if (!hasOfficialId) {
        db.prepare(
          "INSERT INTO media (id, filename, original_name, mime_type, size_bytes, category, alt_text, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        ).run(
          "forge-official-logo",
          "forge-official-logo.png",
          "forge-official-logo.png",
          "image/png",
          officialSize,
          "company_logo",
          "Forge official 3D logo",
          now
        );
      }
    }
  }

  // Ensure forge-official-logo exists even on fresh seed
  const officialPathCheck = resolveMediaFile("forge-official-logo.png");
  if (officialPathCheck) {
    const existsOfficial = db
      .prepare("SELECT id FROM media WHERE id = 'forge-official-logo'")
      .get();
    if (!existsOfficial) {
      db.prepare(
        "INSERT INTO media (id, filename, original_name, mime_type, size_bytes, category, alt_text, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      ).run(
        "forge-official-logo",
        "forge-official-logo.png",
        "forge-official-logo.png",
        "image/png",
        fileSizeOrZero(officialPathCheck),
        "company_logo",
        "Forge official 3D logo",
        now
      );
    }
  }

  // 3. Seed Site Settings
  const settingsCount = (db.prepare("SELECT COUNT(*) as c FROM site_settings").get() as { c: number }).c;
  if (settingsCount === 0) {
    const branding: BrandingSettings = {
      company_name: "Forge",
      company_tagline: "Developer Tools, Desktop AI & Engineering Studio",
      company_description:
        "Forge is a software engineering company building developer tools, agentic workspaces, desktop AI applications, and custom production systems for technical teams.",
      main_logo_url: "/api/media/forge-official-logo",
      alt_logo_url: "/api/media/forge-official-logo",
      favicon_url: "/api/media/forge-official-logo",
      primary_color: "#F5F5F7",
      secondary_color: "#30D158",
      theme: "apple-pro",
      layout_variant: "cinematic",
      social_links: {
        github: "https://github.com/forge-engineering",
        twitter: "https://x.com/forge_dev",
        linkedin: "https://linkedin.com/company/forge-software",
        discord: "https://discord.gg/forge",
        youtube: "",
      },
    };

    const homepage: HomepageContent = {
      hero_headline: "Engineering developer tools, desktop AI, and custom software.",
      hero_description:
        "Forge builds an interconnected ecosystem of precision software—from multi-agent development environments and native desktop AI to modern IDEs—alongside bespoke engineering for ambitious teams.",
      hero_primary_cta_label: "Explore Projects",
      hero_primary_cta_url: "/projects",
      hero_secondary_cta_label: "Development Services",
      hero_secondary_cta_url: "/services",
      intro_eyebrow: "About Forge",
      intro_heading: "A product-first software company with an engineering studio at its core.",
      intro_body:
        "We design, ship, and maintain our own developer tools, agentic environments, and desktop software. That same systems discipline powers our agency practice: when we partner with clients, we bring production architecture, not agency templates.",
      intro_highlights: [
        {
          label: "Own Product Ecosystem",
          value: "3 Core Platforms",
          detail: "Agentic development environments, native desktop AI, and low-latency code editors.",
        },
        {
          label: "Production Engineering",
          value: "Full-Stack & Systems",
          detail: "End-to-end architecture across native desktop apps, web platforms, and AI pipelines.",
        },
        {
          label: "Long-Term Maintainability",
          value: "Built to Operate",
          detail: "Typed interfaces, observable backends, and clean codebases engineered for years of iteration.",
        },
      ],
      featured_eyebrow: "Product Ecosystem",
      featured_heading: "Software built by Forge.",
      featured_description:
        "Independent tools and workspaces designed to work cleanly on their own or together across modern software workflows.",
      capabilities_eyebrow: "What We Build",
      capabilities_heading: "Focused engineering across six core domains.",
      capabilities: [
        {
          title: "Software Development",
          description:
            "End-to-end engineering of reliable desktop, cloud, and internal software products built with strict type safety and clear operational boundaries.",
        },
        {
          title: "AI Development",
          description:
            "Practical AI applications, structured tool-use workflows, evaluation harnesses, and agentic systems engineered for deterministic behavior.",
        },
        {
          title: "Developer Tools",
          description:
            "CLIs, SDKs, editors, and local-first workflows designed around keyboard speed, low latency, and clean developer ergonomics.",
        },
        {
          title: "AI Infrastructure",
          description:
            "High-availability inference pipelines, multi-provider integrations, usage metering, and secure key governance.",
        },
        {
          title: "Custom Software Solutions",
          description:
            "Tailored operational platforms, data pipelines, and internal tooling scoped to your exact domain requirements.",
        },
        {
          title: "Web Development",
          description:
            "Fast, crawlable, conversion-ready web applications and company platforms built with modern SSR architectures.",
        },
      ],
      services_eyebrow: "Engineering Studio",
      services_heading: "Partner with Forge on your next system.",
      services_description:
        "Beyond our own product line, we work directly with founders and technical organizations to architect, build, and ship custom software and AI integrations.",
      philosophy_eyebrow: "Engineering Philosophy",
      philosophy_heading: "Software should feel fast, legible, and dependable.",
      philosophy_body:
        "We avoid bloated abstractions and novelty-driven interfaces. Every product and client engagement is guided by four operational standards.",
      philosophy_pillars: [
        {
          title: "Practical Engineering",
          description:
            "We choose proven primitives, simple data models, and explicit boundaries over fragile complexity.",
        },
        {
          title: "Deliberate User Experience",
          description:
            "Clear hierarchy, responsive feedback, and keyboard-friendly interactions that respect the user's attention.",
        },
        {
          title: "Measured Performance",
          description:
            "Sub-second page loads, lean bundles, and low-overhead backends designed for real-world workloads.",
        },
        {
          title: "Operational Reliability",
          description:
            "Graceful degradation, automatic failover, strict input validation, and transparent error states.",
        },
      ],
      final_cta_heading: "Explore the Forge ecosystem or build with our team.",
      final_cta_description:
        "Try our developer tools and desktop software, or reach out to scope a custom engineering engagement.",
      final_cta_primary_label: "Browse All Projects",
      final_cta_primary_url: "/projects",
      final_cta_secondary_label: "Start a Project",
      final_cta_secondary_url: "/contact",
    };

    const navigation: NavigationSettings = {
      links: [
        { label: "Projects", href: "/projects" },
        { label: "Services", href: "/services" },
        { label: "Partners", href: "/partners" },
        { label: "Advertise", href: "/advertise" },
        { label: "Donate", href: "/donate" },
        { label: "Contact", href: "/contact" },
      ],
      cta_label: "Start a Project",
      cta_href: "/contact",
    };

    const footer: FooterSettings = {
      company_summary:
        "Forge builds developer tools, agentic environments, desktop AI software, and bespoke web and software systems.",
      contact_email: "hello@forgeapi.org",
      location: "Remote-first · Global Engineering",
      copyright: `© ${new Date().getFullYear()} Forge Software. All rights reserved.`,
    };

    const seo: SEOSettings = {
      site_title: "Forge — Developer Tools, Desktop AI & Engineering Studio",
      title_template: "%s — Forge",
      meta_description:
        "Forge is a software development company and technology agency building Forge ADE, Forge Desktop AI, Forge IDE, and custom software solutions.",
      og_image_url: "/api/media/forge-ade-cover",
      canonical_base_url: process.env.NEXT_PUBLIC_SITE_URL || "https://forgeapi.org",
      allow_indexing: true,
      keywords:
        "Forge, Forge ADE, Forge Desktop AI, Forge IDE, developer tools, software development company, agentic development environment, custom software engineering",
    };

    const insertSetting = db.prepare(
      "INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)"
    );
    insertSetting.run("branding", JSON.stringify(branding), now);
    insertSetting.run("homepage", JSON.stringify(homepage), now);
    insertSetting.run("navigation", JSON.stringify(navigation), now);
    insertSetting.run("footer", JSON.stringify(footer), now);
    insertSetting.run("seo", JSON.stringify(seo), now);
  } else {
    // Idempotent upgrades for existing databases
    const bRow = db
      .prepare("SELECT value_json FROM site_settings WHERE key = 'branding'")
      .get() as { value_json: string } | undefined;
    if (bRow) {
      const b = safeJsonParse<BrandingSettings>(bRow.value_json, {} as BrandingSettings);
      let changed = false;
      if (b.main_logo_url === "/api/media/forge-logo" || !b.main_logo_url) {
        b.main_logo_url = "/api/media/forge-official-logo";
        b.alt_logo_url = "/api/media/forge-official-logo";
        b.favicon_url = "/api/media/forge-official-logo";
        changed = true;
      }
      if (!b.theme) {
        b.theme = "apple-pro";
        changed = true;
      }
      if (!b.layout_variant) {
        b.layout_variant = "cinematic";
        changed = true;
      }
      if (changed) {
        db.prepare("UPDATE site_settings SET value_json = ?, updated_at = ? WHERE key = 'branding'").run(
          JSON.stringify(b),
          now
        );
      }
    }

    const nRow = db
      .prepare("SELECT value_json FROM site_settings WHERE key = 'navigation'")
      .get() as { value_json: string } | undefined;
    if (nRow) {
      const nav = safeJsonParse<NavigationSettings>(nRow.value_json, { links: [], cta_label: "", cta_href: "/contact" });
      let navChanged = false;
      const nextLinks = [...(nav.links || [])];
      const ensureLink = (label: string, href: string) => {
        if (!nextLinks.some((l) => l.href === href)) {
          const contactIdx = nextLinks.findIndex((l) => l.href === "/contact");
          if (contactIdx >= 0) nextLinks.splice(contactIdx, 0, { label, href });
          else nextLinks.push({ label, href });
          navChanged = true;
        }
      };
      ensureLink("Partners", "/partners");
      ensureLink("Advertise", "/advertise");
      ensureLink("Donate", "/donate");
      if (navChanged) {
        nav.links = nextLinks;
        db.prepare("UPDATE site_settings SET value_json = ?, updated_at = ? WHERE key = 'navigation'").run(
          JSON.stringify(nav),
          now
        );
      }
    }
  }

  // Ensure customizable statuses setting exists
  const statusesRow = db
    .prepare("SELECT key FROM site_settings WHERE key = 'statuses'")
    .get();
  if (!statusesRow) {
    db.prepare("INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)").run(
      "statuses",
      JSON.stringify(DEFAULT_STATUSES),
      now
    );
  }

  // Ensure advertising & sponsors setting exists
  const advRow = db
    .prepare("SELECT key FROM site_settings WHERE key = 'advertising'")
    .get();
  if (!advRow) {
    const defaultAdvertising: AdvertisingSettings = {
      eyebrow: "Sponsors & Partnerships",
      headline: "Put your developer product in front of engineers building with Forge.",
      description:
        "Sponsor Forge's product pages, release channels, and ecosystem directory. Clean, developer-native placements—zero intrusive banners or ad trackers.",
      audience_highlights: [
        {
          label: "Audience Profile",
          value: "Builders & Engineers",
          detail: "Software engineers, AI founders, DevOps leads, and technical decision-makers.",
        },
        {
          label: "Ad Philosophy",
          value: "Native & Minimal",
          detail: "Clean titanium sponsor cards that respect developer attention and load instantaneously.",
        },
        {
          label: "Direct Attribution",
          value: "Verified Clicks",
          detail: "Direct do-follow partner links, custom UTM tracking, and transparent monthly reporting.",
        },
      ],
      packages: [
        {
          id: "ad-homepage-premier",
          name: "Premier Ecosystem Sponsor",
          placement: "Homepage + Projects Directory",
          price: "$1,200",
          cadence: "/ month",
          description:
            "Top-tier brand placement across the Forge homepage and product directory with logo, tagline, and direct partner CTA.",
          features: [
            "Dedicated sponsor spotlight on Forge homepage",
            "Featured partner card in /projects directory",
            "Release notes mention across Forge ADE & Desktop AI",
            "Direct partner link with custom UTM attribution",
          ],
          available: true,
          highlighted: true,
        },
        {
          id: "ad-directory-spot",
          name: "Directory Partner Spot",
          placement: "Projects & Downloads Pages",
          price: "$650",
          cadence: "/ month",
          description:
            "High-intent placement directly alongside Forge software downloads and technical specifications.",
          features: [
            "Clean partner card on /projects and product pages",
            "Logo + concise 1-line technical pitch",
            "No competing ad rotation in your slot",
            "Monthly click summary report",
          ],
          available: true,
          highlighted: false,
        },
        {
          id: "ad-release-partner",
          name: "Launch & Release Sponsor",
          placement: "Release Changelog + Dedicated Feature",
          price: "$400",
          cadence: "/ release",
          description:
            "Sponsor a major Forge ADE, Forge Desktop AI, or Forge IDE release with a dedicated partner callout.",
          features: [
            "Featured sponsor callout in release announcement",
            "Permanent placement in release changelog archive",
            "Social shoutout across Forge channels",
            "Fast 48-hour creative turnaround",
          ],
          available: true,
          highlighted: false,
        },
      ],
      sponsors: [],
    };
    db.prepare("INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)").run(
      "advertising",
      JSON.stringify(defaultAdvertising),
      now
    );
  }

  // Ensure partners setting exists
  const partnersRow = db
    .prepare("SELECT key FROM site_settings WHERE key = 'partners'")
    .get();
  if (!partnersRow) {
    const defaultPartners: PartnersSettings = {
      eyebrow: "Forge Partner Network",
      headline: "Building the next generation of developer software together.",
      description:
        "We collaborate with infrastructure providers, toolmakers, research teams, and engineering studios that share our commitment to speed, clarity, and technical craft.",
      tracks: [
        {
          title: "Technology Partners",
          tag: "Integrations",
          description:
            "Integrate your runtimes, model providers, cloud platforms, or developer services directly into Forge ADE, Forge Desktop AI, and Forge IDE.",
          perks: [
            "Native integration & co-engineered connectors",
            "Joint technical documentation and starter templates",
            "Co-marketing across Forge release announcements",
          ],
        },
        {
          title: "Enterprise & Agency Partners",
          tag: "Delivery",
          description:
            "Partner with the Forge engineering studio to deliver custom AI systems, web applications, and developer platforms for your clients.",
          perks: [
            "Dedicated senior engineering collaboration",
            "Priority architecture reviews & technical advisory",
            "Flexible co-delivery or white-label engagements",
          ],
        },
        {
          title: "Ecosystem & Launch Partners",
          tag: "Community",
          description:
            "Collaborate on open-source tooling, developer workshops, benchmarks, and product launches reaching technical builders.",
          perks: [
            "Featured partner placement on Forge /partners",
            "Early access to upcoming Forge Desktop AI & IDE builds",
            "Direct channel with the core Forge engineering team",
          ],
        },
      ],
      partners: [],
    };
    db.prepare("INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)").run(
      "partners",
      JSON.stringify(defaultPartners),
      now
    );
  }

  // Remove retired Forge API seed if still present on existing DB
  db.prepare("DELETE FROM projects WHERE id = 'proj-forge-api' OR slug = 'forge-api'").run();

  // 4. Seed Initial Forge Projects
  const projCount = (db.prepare("SELECT COUNT(*) as c FROM projects").get() as { c: number }).c;
  if (projCount === 0) {
    const insertProject = db.prepare(`
      INSERT INTO projects (
        id, slug, name, tagline, short_description,
        about_overview, about_problem, about_audience, about_why,
        category, status, published, featured, display_order, release_version,
        logo_url, cover_url, tags_json, features_json, screenshots_json,
        tech_os_json, tech_stack_json, tech_requirements, tech_compatibility, changelog,
        ctas_json, seo_title, seo_description, seo_og_image, seo_canonical, seo_noindex, seo_keywords,
        created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?
      )
    `);

    const forgeAdeId = "proj-forge-ade";
    insertProject.run(
      forgeAdeId,
      "forge-ade",
      "Forge ADE",
      "An agentic development environment built for parallel AI coding workflows.",
      "Run multiple AI coding agents simultaneously across isolated Git worktrees, persistent terminals, and synchronized workspaces without branch collisions.",
      "Forge ADE (Agentic Development Environment) is a dedicated desktop and daemon environment engineered for developers orchestrating multiple coding agents at once. Each agent operates in its own isolated Git worktree with dedicated terminal sessions and live diff inspection.",
      "Running more than one coding agent on a single repository quickly creates dirty working trees, conflicting edits, broken test runs, and lost terminal context.",
      "Software engineers, staff developers, and technical founders who use AI coding agents daily across complex repositories.",
      "True Git worktree isolation, persistent terminals that survive reconnects, side-by-side diff review, and one-click merge verification.",
      "Developer Tools",
      "beta",
      1,
      1,
      2,
      "v0.9.4-beta",
      "/api/media/forge-mark",
      "/api/media/forge-ade-cover",
      JSON.stringify(["Agentic IDE", "Git Worktrees", "Parallel Agents", "Terminals", "Developer Tools"]),
      JSON.stringify([
        {
          title: "Parallel Coding Agents",
          description: "Dispatch independent tasks to multiple agents simultaneously—refactoring, bug fixing, and test authoring in parallel.",
        },
        {
          title: "Git Worktree Isolation",
          description: "Automatically provision isolated Git worktrees per agent so branches, dependencies, and builds never collide.",
        },
        {
          title: "Persistent Terminal Sessions",
          description: "Keep dev servers, test watchers, and agent shells running continuously inside managed background sessions.",
        },
        {
          title: "Multi-Workspace Orchestration",
          description: "Switch instantaneously between repositories, feature branches, and active agent clusters from one keyboard-first interface.",
        },
        {
          title: "Live Diff & Review Workflow",
          description: "Inspect synthesized diffs, test pass status, and commit previews before merging any agent branch into main.",
        },
      ]),
      JSON.stringify([
        {
          url: "/api/media/forge-ade-cover",
          caption: "Three parallel coding agents executing across isolated Git worktrees",
          kind: "image",
        },
      ]),
      JSON.stringify(["macOS", "Linux", "Windows"]),
      JSON.stringify(["Rust", "TypeScript", "Git Worktree", "PTY Daemon", "MCP"]),
      "Git 2.38+, 8GB RAM minimum (16GB recommended for 3+ parallel agent workspaces).",
      "Works with Claude Code, Codex CLI, Gemini CLI, Aider, Forge API, and custom local agent runners.",
      "## v0.9.4-beta\n- Added automatic worktree cleanup and branch merge preview.\n- Improved persistent PTY memory footprint under heavy test logs.\n\n## v0.9.0-beta\n- Initial public beta release with multi-agent split workspace.",
      JSON.stringify([
        { type: "website", label: "Visit Forge ADE", url: "https://forgeapi.org/ade", primary: true },
        { type: "download", label: "Download Beta", url: "#downloads", primary: false },
        { type: "docs", label: "Documentation", url: "https://forgeapi.org/ade", primary: false },
      ]),
      "Forge ADE — Agentic Development Environment",
      "Run parallel AI coding agents with Git worktree isolation, persistent terminal sessions, and multi-workspace orchestration.",
      "/api/media/forge-ade-cover",
      "",
      0,
      "Forge ADE, agentic development environment, parallel coding agents, git worktree isolation",
      now,
      now
    );

    const forgeDesktopId = "proj-forge-desktop-ai";
    insertProject.run(
      forgeDesktopId,
      "forge-desktop-ai",
      "Forge Desktop AI",
      "A fast, native desktop workspace for interacting with cloud and local AI models.",
      "A unified desktop application for engineers, researchers, and builders to run prompts, tools, structured code workflows, and local models from one calm interface.",
      "Forge Desktop AI brings cloud models via Forge API and local inference engines into a single native-feeling desktop workspace. Designed for speed and focus, it combines a structured prompt canvas, reusable prompt libraries, local file context, and tool execution.",
      "Switching between browser tabs, disconnected chat UIs, and ad-hoc local model runners slows down daily technical work and fragments prompt history.",
      "Developers, technical writers, product teams, and power users who want one reliable desktop client for every model they use.",
      "Keyboard-driven command palette, unified access to local and cloud models, structured code blocks, and zero browser tab clutter.",
      "Desktop Applications",
      "in_development",
      1,
      1,
      3,
      "v0.4.0-alpha",
      "/api/media/forge-mark",
      "/api/media/forge-desktop-cover",
      JSON.stringify(["Desktop App", "AI Workspace", "Local Models", "Cross-Platform"]),
      JSON.stringify([
        {
          title: "Unified Model Switcher",
          description: "Switch between Forge API cloud models and local Ollama or llama.cpp instances mid-session.",
        },
        {
          title: "Structured Prompt Canvas",
          description: "Inspect token usage, latency, parameters, and formatted code outputs with clean syntax highlighting.",
        },
        {
          title: "Local Files & Workspace Context",
          description: "Attach project files, logs, and datasets securely without uploading entire repositories to third-party web apps.",
        },
        {
          title: "Command Palette & Shortcuts",
          description: "Invoke models, prompt templates, and tools from anywhere with instant keyboard shortcuts.",
        },
      ]),
      JSON.stringify([
        {
          url: "/api/media/forge-desktop-cover",
          caption: "Forge Desktop AI prompt canvas and structured TypeScript output view",
          kind: "image",
        },
      ]),
      JSON.stringify(["macOS", "Windows", "Linux"]),
      JSON.stringify(["Rust", "Tauri", "TypeScript", "SQLite", "Forge API"]),
      "macOS 13+, Windows 11, or modern Linux (Ubuntu 22.04+ / Fedora 39+).",
      "Native integration with Forge API, OpenAI-compatible endpoints, and local model servers.",
      "## v0.4.0-alpha\n- Internal engineering preview with streaming backpressure and local model detection.\n- Public desktop binaries will unlock once beta testing begins.",
      JSON.stringify([
        { type: "contact", label: "Request Early Access", url: "/contact?project=Forge+Desktop+AI", primary: true },
        { type: "website", label: "Explore Forge API", url: "https://forgeapi.org", primary: false },
      ]),
      "Forge Desktop AI — Unified Desktop AI Workspace",
      "A desktop application for interacting with cloud and local AI models, structured prompts, and developer tools.",
      "/api/media/forge-desktop-cover",
      "",
      0,
      "Forge Desktop AI, desktop AI application, local AI client, multi-model desktop app",
      now,
      now
    );

    const forgeIdeId = "proj-forge-ide";
    insertProject.run(
      forgeIdeId,
      "forge-ide",
      "Forge IDE",
      "A modern, low-latency code editor engineered for AI-assisted software development.",
      "An integrated development environment focused on crisp editing ergonomics, fast indexing, inline AI diffs, and deep integration with the Forge ecosystem.",
      "Forge IDE rethinks the daily code editor around speed and clarity. Built for large codebases, it pairs instantaneous file and symbol navigation with context-aware inline diff suggestions and an integrated terminal—without overwhelming the editing surface.",
      "Modern editors often force a choice between heavyweight memory-hungry IDEs and bolted-on AI extensions that fight over keybindings and UI real estate.",
      "Full-stack engineers, systems programmers, and software teams seeking a fast, cohesive coding environment.",
      "Native performance, clean inline diff reviews, built-in Forge API routing, and seamless handoff to Forge ADE for parallel background tasks.",
      "Developer Tools",
      "coming_soon",
      1,
      1,
      4,
      "Pre-release",
      "/api/media/forge-mark",
      "/api/media/forge-ide-cover",
      JSON.stringify(["IDE", "Code Editor", "AI-Assisted Coding", "Developer Tools"]),
      JSON.stringify([
        {
          title: "Low-Latency Editing Core",
          description: "Fast startup, instant symbol search, and responsive rendering even on large monorepos.",
        },
        {
          title: "Inline AI Diff Suggestions",
          description: "Review, accept, reject, or refine multi-line code edits inline without leaving your cursor position.",
        },
        {
          title: "Integrated Terminal & Test Runner",
          description: "Run compilers, unit tests, and diagnostics directly alongside your editor with structured problem linking.",
        },
        {
          title: "Native Forge Ecosystem Sync",
          description: "Connect directly to Forge API for model selection and hand off long-running tasks to Forge ADE.",
        },
      ]),
      JSON.stringify([
        {
          url: "/api/media/forge-ide-cover",
          caption: "Forge IDE editor with inline AI diff suggestion and integrated Cargo test runner",
          kind: "image",
        },
      ]),
      JSON.stringify(["macOS", "Windows", "Linux"]),
      JSON.stringify(["Rust", "Tree-sitter", "LSP", "TypeScript", "Forge API"]),
      "Planned support for Apple Silicon, x86_64 Linux, and Windows 11.",
      "Full Language Server Protocol (LSP) and Tree-sitter grammar compatibility.",
      "## Roadmap\n- Core editor engine and LSP bridge complete.\n- Inline diff engine and Forge ADE handoff in active development.",
      JSON.stringify([
        { type: "waitlist", label: "Join Early Access", url: "/contact?project=Forge+IDE", primary: true },
      ]),
      "Forge IDE — Modern AI-Assisted Integrated Development Environment",
      "An integrated development environment focused on speed, clean editing ergonomics, and native AI-assisted coding.",
      "/api/media/forge-ide-cover",
      "",
      0,
      "Forge IDE, AI code editor, developer IDE, modern integrated development environment",
      now,
      now
    );

    // Seed sample downloads for Forge ADE (beta)
    const insertDownload = db.prepare(`
      INSERT INTO project_downloads (
        id, project_id, label, version, platform, architecture, description,
        source_type, storage_filename, original_filename, file_size_bytes, external_url,
        enabled, download_count, release_notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertDownload.run(
      "dl-forge-ade-mac",
      forgeAdeId,
      "Forge ADE for macOS",
      "v0.9.4-beta",
      "macos",
      "arm64 / universal",
      "Native macOS build with Git worktree daemon and persistent terminal engine.",
      "external",
      null,
      null,
      null,
      "https://forgeapi.org/ade",
      1,
      0,
      "Public beta installer for macOS 13+ (Apple Silicon & Intel).",
      now,
      now
    );

    insertDownload.run(
      "dl-forge-ade-linux",
      forgeAdeId,
      "Forge ADE for Linux",
      "v0.9.4-beta",
      "linux",
      "x64",
      "AppImage and Debian package for Ubuntu 22.04+, Fedora, and Arch Linux.",
      "external",
      null,
      null,
      null,
      "https://forgeapi.org/ade",
      1,
      0,
      "Includes systemd user service for persistent workspace daemon.",
      now,
      now
    );
  }

  // 5. Seed Agency Services
  const svcCount = (db.prepare("SELECT COUNT(*) as c FROM services").get() as { c: number }).c;
  if (svcCount === 0) {
    const seedServices = [
      {
        name: "Website Development",
        slug: "website-development",
        description:
          "High-craft, search-optimized company websites and product platforms engineered for fast load times, clear positioning, and effortless content management.",
        features: [
          "Custom visual design system (zero generic templates)",
          "Server-rendered SEO, Open Graph & Schema.org markup",
          "Dynamic CMS & media management tailored to your team",
          "Responsive engineering across desktop, tablet, and mobile",
        ],
        starting_price: "From $4,500",
        cta_label: "Scope a website",
        cta_url: "/contact?type=Website+Development",
      },
      {
        name: "Custom Web Applications",
        slug: "custom-web-applications",
        description:
          "Production web applications, SaaS platforms, customer portals, and internal operational tools designed around real workflows and maintainable data models.",
        features: [
          "Type-safe full-stack architecture & relational databases",
          "Role-based authentication, permissions, and audit trails",
          "Real-time interfaces, dashboards, and third-party API integrations",
          "Automated testing, CI/CD, and deployment documentation",
        ],
        starting_price: "From $12,000",
        cta_label: "Discuss web app",
        cta_url: "/contact?type=Custom+Web+Applications",
      },
      {
        name: "Software Development",
        slug: "software-development",
        description:
          "End-to-end engineering for desktop software, developer tools, CLIs, APIs, and core backend systems built for long-term reliability.",
        features: [
          "Cross-platform desktop applications & local daemons",
          "High-throughput backend services and API gateways",
          "Architecture reviews and legacy system modernization",
          "Clean documentation and handoff for internal teams",
        ],
        starting_price: "Custom scope",
        cta_label: "Talk to engineering",
        cta_url: "/contact?type=Software+Development",
      },
      {
        name: "AI Integrations",
        slug: "ai-integrations",
        description:
          "Integrate production AI capabilities into existing products—multi-model routing, structured extraction, RAG pipelines, and dependable agentic workflows.",
        features: [
          "Multi-provider LLM routing & failover architecture",
          "Tool-calling workflows with strict schema validation",
          "Retrieval pipelines, embeddings, and evaluation suites",
          "Cost controls, latency optimization, and usage telemetry",
        ],
        starting_price: "From $8,000",
        cta_label: "Plan AI integration",
        cta_url: "/contact?type=AI+Integrations",
      },
      {
        name: "Automation Systems",
        slug: "automation-systems",
        description:
          "Eliminate repetitive operational bottlenecks with reliable, observable backend automations connecting your CRM, billing, data warehouse, and internal tools.",
        features: [
          "Event-driven webhooks, queues, and scheduled jobs",
          "Idempotent pipelines with retry and alerting safeguards",
          "Document processing and structured data sync",
          "Self-hosted or cloud-native deployment options",
        ],
        starting_price: "From $5,500",
        cta_label: "Automate workflows",
        cta_url: "/contact?type=Automation+Systems",
      },
      {
        name: "Business Websites",
        slug: "business-websites",
        description:
          "Credible, technically sound digital presence for growing companies, technical startups, and service organizations that want to stand out cleanly.",
        features: [
          "Clear information architecture and technical copywriting",
          "Lead capture forms with CRM-ready structured storage",
          "Performance optimization and accessibility compliance",
          "Self-service editing through an integrated admin panel",
        ],
        starting_price: "From $3,500",
        cta_label: "Request proposal",
        cta_url: "/contact?type=Business+Websites",
      },
      {
        name: "Custom Digital Solutions",
        slug: "custom-digital-solutions",
        description:
          "Dedicated engineering partnerships for unique product ideas, technical prototypes, or multi-surface ecosystems that don't fit off-the-shelf software.",
        features: [
          "Technical discovery, architecture blueprint, and prototyping",
          "Dedicated senior engineering sprint execution",
          "Cross-surface product ecosystems (web, API, desktop)",
          "Ongoing maintenance and iterative release cycles",
        ],
        starting_price: "Custom scope",
        cta_label: "Start discovery",
        cta_url: "/contact?type=Custom+Digital+Solutions",
      },
    ];

    const insertSvc = db.prepare(`
      INSERT INTO services (
        id, name, slug, description, cover_url, features_json,
        starting_price, cta_label, cta_url, visible, display_order,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    seedServices.forEach((s, idx) => {
      insertSvc.run(
        crypto.randomUUID(),
        s.name,
        s.slug,
        s.description,
        "",
        JSON.stringify(s.features),
        s.starting_price,
        s.cta_label,
        s.cta_url,
        1,
        idx + 1,
        now,
        now
      );
    });
  }

  // 6. Seed initial activity entry if empty
  const actCount = (db.prepare("SELECT COUNT(*) as c FROM activity_log").get() as { c: number }).c;
  if (actCount === 0) {
    db.prepare(
      "INSERT INTO activity_log (action, entity_type, entity_name, actor_email, created_at) VALUES (?, ?, ?, ?, ?)"
    ).run("initialized", "system", "Forge Platform & Ecosystem", "system", now);
  }
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function mapDownloadRow(row: Record<string, unknown>): ProjectDownload {
  return {
    id: String(row.id),
    project_id: String(row.project_id),
    label: String(row.label),
    version: String(row.version || ""),
    platform: String(row.platform || "cross-platform") as ProjectDownload["platform"],
    architecture: String(row.architecture || "universal"),
    description: String(row.description || ""),
    source_type: (row.source_type === "file" ? "file" : "external") as "file" | "external",
    storage_filename: row.storage_filename ? String(row.storage_filename) : null,
    original_filename: row.original_filename ? String(row.original_filename) : null,
    file_size_bytes: row.file_size_bytes != null ? Number(row.file_size_bytes) : null,
    external_url: row.external_url ? String(row.external_url) : null,
    enabled: Boolean(row.enabled),
    download_count: Number(row.download_count || 0),
    release_notes: String(row.release_notes || ""),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export function mapProjectRow(
  row: Record<string, unknown>,
  downloads?: ProjectDownload[]
): Project {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    tagline: String(row.tagline || ""),
    short_description: String(row.short_description || ""),
    about_overview: String(row.about_overview || ""),
    about_problem: String(row.about_problem || ""),
    about_audience: String(row.about_audience || ""),
    about_why: String(row.about_why || ""),
    category: String(row.category || "Developer Tools"),
    status: String(row.status || "in_development") as Project["status"],
    published: Boolean(row.published),
    featured: Boolean(row.featured),
    display_order: Number(row.display_order || 0),
    release_version: String(row.release_version || ""),
    logo_url: String(row.logo_url || ""),
    cover_url: String(row.cover_url || ""),
    tags: safeJsonParse(String(row.tags_json || "[]"), []),
    features: safeJsonParse(String(row.features_json || "[]"), []),
    screenshots: safeJsonParse(String(row.screenshots_json || "[]"), []),
    tech_os: safeJsonParse(String(row.tech_os_json || "[]"), []),
    tech_stack: safeJsonParse(String(row.tech_stack_json || "[]"), []),
    tech_requirements: String(row.tech_requirements || ""),
    tech_compatibility: String(row.tech_compatibility || ""),
    changelog: String(row.changelog || ""),
    ctas: safeJsonParse(String(row.ctas_json || "[]"), []),
    seo_title: String(row.seo_title || ""),
    seo_description: String(row.seo_description || ""),
    seo_og_image: String(row.seo_og_image || ""),
    seo_canonical: String(row.seo_canonical || ""),
    seo_noindex: Boolean(row.seo_noindex),
    seo_keywords: String(row.seo_keywords || ""),
    downloads,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export function mapServiceRow(row: Record<string, unknown>): ServiceItem {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description || ""),
    cover_url: String(row.cover_url || ""),
    features: safeJsonParse(String(row.features_json || "[]"), []),
    starting_price: String(row.starting_price || ""),
    cta_label: String(row.cta_label || "Start a conversation"),
    cta_url: String(row.cta_url || "/contact"),
    visible: Boolean(row.visible),
    display_order: Number(row.display_order || 0),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export function mapMediaRow(row: Record<string, unknown>): MediaAsset {
  const id = String(row.id);
  return {
    id,
    filename: String(row.filename),
    original_name: String(row.original_name),
    mime_type: String(row.mime_type),
    size_bytes: Number(row.size_bytes || 0),
    category: String(row.category || "other") as MediaAsset["category"],
    alt_text: String(row.alt_text || ""),
    url: `/api/media/${id}`,
    created_at: String(row.created_at),
  };
}

export function logActivity(
  action: string,
  entity_type: string,
  entity_name: string,
  actor_email: string
) {
  const db = getDb();
  db.prepare(
    "INSERT INTO activity_log (action, entity_type, entity_name, actor_email, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(action, entity_type, entity_name, actor_email, new Date().toISOString());
}

export function getSiteBundle(): SiteBundle {
  const db = getDb();
  const rows = db.prepare("SELECT key, value_json FROM site_settings").all() as {
    key: string;
    value_json: string;
  }[];
  const map = new Map<string, unknown>();
  for (const r of rows) {
    map.set(r.key, safeJsonParse(r.value_json, {}));
  }
  return {
    branding: map.get("branding") as BrandingSettings,
    homepage: map.get("homepage") as HomepageContent,
    navigation: map.get("navigation") as NavigationSettings,
    footer: map.get("footer") as FooterSettings,
    seo: map.get("seo") as SEOSettings,
    statuses: (map.get("statuses") as CustomStatusDefinition[]) || DEFAULT_STATUSES,
    advertising: map.get("advertising") as AdvertisingSettings,
    partners: map.get("partners") as PartnersSettings,
  };
}

export function getSetting<T>(key: string): T {
  const db = getDb();
  const row = db
    .prepare("SELECT value_json FROM site_settings WHERE key = ?")
    .get(key) as { value_json: string } | undefined;
  return safeJsonParse(row?.value_json, {} as T);
}

export function saveSetting(key: string, value: unknown) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
  ).run(key, JSON.stringify(value), now);
}

export function getProjects(options?: {
  publishedOnly?: boolean;
  featuredOnly?: boolean;
  includeDownloads?: boolean;
}): Project[] {
  const db = getDb();
  const where: string[] = [];
  if (options?.publishedOnly) where.push("published = 1");
  if (options?.featuredOnly) where.push("featured = 1");
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM projects ${clause} ORDER BY display_order ASC, created_at DESC`)
    .all() as Record<string, unknown>[];

  return rows.map((r) => {
    let downloads: ProjectDownload[] | undefined;
    if (options?.includeDownloads) {
      const dlRows = db
        .prepare("SELECT * FROM project_downloads WHERE project_id = ? ORDER BY created_at ASC")
        .all(String(r.id)) as Record<string, unknown>[];
      downloads = dlRows.map(mapDownloadRow);
    }
    return mapProjectRow(r, downloads);
  });
}

export function getProjectBySlug(slug: string, publishedOnly = true): Project | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT * FROM projects WHERE slug = ? ${publishedOnly ? "AND published = 1" : ""}`
    )
    .get(slug) as Record<string, unknown> | undefined;
  if (!row) return null;
  const dlRows = db
    .prepare("SELECT * FROM project_downloads WHERE project_id = ? ORDER BY created_at ASC")
    .all(String(row.id)) as Record<string, unknown>[];
  return mapProjectRow(row, dlRows.map(mapDownloadRow));
}

export function getProjectById(id: string): Project | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM projects WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const dlRows = db
    .prepare("SELECT * FROM project_downloads WHERE project_id = ? ORDER BY created_at ASC")
    .all(String(row.id)) as Record<string, unknown>[];
  return mapProjectRow(row, dlRows.map(mapDownloadRow));
}

export function getServices(visibleOnly = true): ServiceItem[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM services ${visibleOnly ? "WHERE visible = 1" : ""} ORDER BY display_order ASC, created_at ASC`
    )
    .all() as Record<string, unknown>[];
  return rows.map(mapServiceRow);
}

export function getContacts(): ContactSubmission[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM contact_submissions ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    company: String(r.company || ""),
    project_type: String(r.project_type || ""),
    budget: String(r.budget || ""),
    description: String(r.description || ""),
    status: String(r.status || "pending") as ContactSubmission["status"],
    created_at: String(r.created_at),
    updated_at: String(r.updated_at),
  }));
}

export function getMediaAssets(category?: string): MediaAsset[] {
  const db = getDb();
  const rows = category
    ? (db
        .prepare("SELECT * FROM media WHERE category = ? ORDER BY created_at DESC")
        .all(category) as Record<string, unknown>[])
    : (db
        .prepare("SELECT * FROM media ORDER BY created_at DESC")
        .all() as Record<string, unknown>[]);
  return rows.map(mapMediaRow);
}

export function getDashboardStats() {
  const db = getDb();
  const totalProjects = (db.prepare("SELECT COUNT(*) as c FROM projects").get() as { c: number }).c;
  const publishedProjects = (
    db.prepare("SELECT COUNT(*) as c FROM projects WHERE published = 1").get() as { c: number }
  ).c;
  const inDevProjects = (
    db
      .prepare("SELECT COUNT(*) as c FROM projects WHERE status IN ('in_development', 'coming_soon')")
      .get() as { c: number }
  ).c;
  const totalServices = (db.prepare("SELECT COUNT(*) as c FROM services").get() as { c: number }).c;
  const totalContacts = (
    db.prepare("SELECT COUNT(*) as c FROM contact_submissions").get() as { c: number }
  ).c;
  const pendingContacts = (
    db
      .prepare("SELECT COUNT(*) as c FROM contact_submissions WHERE status = 'pending'")
      .get() as { c: number }
  ).c;
  const totalMedia = (db.prepare("SELECT COUNT(*) as c FROM media").get() as { c: number }).c;
  const totalDownloads = (
    db.prepare("SELECT COALESCE(SUM(download_count), 0) as s FROM project_downloads").get() as {
      s: number;
    }
  ).s;
  const recentActivity = db
    .prepare("SELECT * FROM activity_log ORDER BY id DESC LIMIT 12")
    .all() as ActivityEntry[];

  return {
    totalProjects,
    publishedProjects,
    inDevProjects,
    totalServices,
    totalContacts,
    pendingContacts,
    totalMedia,
    totalDownloads,
    recentActivity,
  };
}
