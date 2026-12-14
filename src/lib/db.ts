import crypto from "crypto";
import fs from "fs";
import {
  DEFAULT_STATUSES,
  type ActivityEntry,
  type AdvertisingSettings,
  type BrandingSettings,
  type ContactSubmission,
  type CustomStatusDefinition,
  type FooterSettings,
  type HomepageContent,
  type MailCounts,
  type MailDeliveryStatus,
  type MailDirection,
  type MailFolder,
  type MailMessage,
  type MediaAsset,
  type NavigationSettings,
  type PartnersSettings,
  type Project,
  type ProjectDownload,
  type SEOSettings,
  type ServiceItem,
  type SiteBundle,
} from "./types";
import {
  execStatements,
  execute,
  isPostgres,
  queryAll,
  queryOne,
  resolveDownloadFile,
  resolveMediaFile,
  STORAGE_DOWNLOADS_DIR,
  STORAGE_MEDIA_DIR,
} from "./sql";

export {
  isPostgres,
  resolveDownloadFile,
  resolveMediaFile,
  STORAGE_DOWNLOADS_DIR,
  STORAGE_MEDIA_DIR,
  queryAll,
  queryOne,
  execute,
};

let initPromise: Promise<void> | null = null;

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

function fileSizeOrZero(filePath: string | null): number {
  if (!filePath) return 0;
  try {
    return fs.statSync(filePath).size;
  } catch {
    return 0;
  }
}

export async function ensureDb(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      await initSchema();
      await seedIfEmpty();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
}

async function initSchema() {
  const autoInc = isPostgres()
    ? "SERIAL PRIMARY KEY"
    : "INTEGER PRIMARY KEY AUTOINCREMENT";

  await execStatements([
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS media (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      category TEXT NOT NULL DEFAULT 'other',
      alt_text TEXT NOT NULL DEFAULT '',
      data_base64 TEXT,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS projects (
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
    )`,
    `CREATE TABLE IF NOT EXISTS project_downloads (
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
    )`,
    `CREATE TABLE IF NOT EXISTS services (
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
    )`,
    `CREATE TABLE IF NOT EXISTS contact_submissions (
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
    )`,
    `CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS activity_log (
      id ${autoInc},
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_name TEXT NOT NULL,
      actor_email TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS mail_messages (
      id TEXT PRIMARY KEY,
      mailbox TEXT NOT NULL DEFAULT 'hello@forgeapi.org',
      folder TEXT NOT NULL DEFAULT 'inbox',
      direction TEXT NOT NULL DEFAULT 'inbound',
      from_email TEXT NOT NULL,
      from_name TEXT NOT NULL DEFAULT '',
      to_email TEXT NOT NULL,
      cc TEXT NOT NULL DEFAULT '',
      bcc TEXT NOT NULL DEFAULT '',
      reply_to TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT '(No subject)',
      body_text TEXT NOT NULL DEFAULT '',
      body_html TEXT NOT NULL DEFAULT '',
      snippet TEXT NOT NULL DEFAULT '',
      is_read INTEGER NOT NULL DEFAULT 0,
      is_starred INTEGER NOT NULL DEFAULT 0,
      thread_id TEXT NOT NULL DEFAULT '',
      message_id_header TEXT NOT NULL DEFAULT '',
      in_reply_to TEXT NOT NULL DEFAULT '',
      provider_id TEXT NOT NULL DEFAULT '',
      delivery_status TEXT NOT NULL DEFAULT 'received',
      error_message TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
  ]);

  // Ensure data_base64 column exists on legacy local SQLite DBs
  if (!isPostgres()) {
    try {
      await execute("ALTER TABLE media ADD COLUMN data_base64 TEXT");
    } catch {
      // column already exists
    }
  }
}

async function seedIfEmpty() {
  const now = new Date().toISOString();

  // 1. Seed Admin User
  const userRow = await queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM users");
  if (Number(userRow?.c || 0) === 0) {
    const email = (process.env.ADMIN_EMAIL || "admin@forgeapi.org").toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "ForgeAdmin2026!";
    await execute(
      "INSERT INTO users (id, email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      [crypto.randomUUID(), email, "Forge Admin", hashPassword(password), "admin", now]
    );
  }

  // 2. Seed Managed Media Assets
  const mediaRow = await queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM media");
  if (Number(mediaRow?.c || 0) === 0) {
    const seedMedia = [
      {
        id: "forge-official-logo",
        filename: "forge-official-logo.png",
        original_name: "forge-official-logo.png",
        mime_type: "image/png",
        category: "company_logo",
        alt_text: "Forge official 3D logo",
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

    for (const m of seedMedia) {
      const size = fileSizeOrZero(resolveMediaFile(m.filename));
      await execute(
        "INSERT INTO media (id, filename, original_name, mime_type, size_bytes, category, alt_text, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [m.id, m.filename, m.original_name, m.mime_type, size, m.category, m.alt_text, now]
      );
    }
  } else {
    const existsOfficial = await queryOne("SELECT id FROM media WHERE id = 'forge-official-logo'");
    if (!existsOfficial) {
      const size = fileSizeOrZero(resolveMediaFile("forge-official-logo.png"));
      await execute(
        "INSERT INTO media (id, filename, original_name, mime_type, size_bytes, category, alt_text, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [
          "forge-official-logo",
          "forge-official-logo.png",
          "forge-official-logo.png",
          "image/png",
          size,
          "company_logo",
          "Forge official 3D logo",
          now,
        ]
      );
    }
  }

  // 3. Seed Site Settings
  const settingsRow = await queryOne<{ c: number | string }>(
    "SELECT COUNT(*) as c FROM site_settings"
  );
  if (Number(settingsRow?.c || 0) === 0) {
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
      background_style: "ash",
      background_image_url: "",
      social_links: {
        github: "https://github.com/forge-engineering",
        twitter: "https://x.com/forge_dev",
        linkedin: "https://linkedin.com/company/forge-software",
        discord: "https://discord.gg/Za3uQ2t4Dj",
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
        "Forge is a software development company and freelance engineering studio building Forge ADE, Forge Desktop AI, Forge IDE, and custom software solutions.",
      og_image_url: "/api/media/forge-ade-cover",
      canonical_base_url: process.env.NEXT_PUBLIC_SITE_URL || "https://forgeapi.org",
      allow_indexing: true,
      keywords:
        "Forge, Forge ADE, Forge Desktop AI, Forge IDE, developer tools, freelance software development, custom software engineering",
    };

    for (const [k, v] of [
      ["branding", branding],
      ["homepage", homepage],
      ["navigation", navigation],
      ["footer", footer],
      ["seo", seo],
    ] as const) {
      await execute(
        "INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)",
        [k, JSON.stringify(v), now]
      );
    }
  }

  // Ensure statuses setting exists
  if (!(await queryOne("SELECT key FROM site_settings WHERE key = 'statuses'"))) {
    await execute(
      "INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)",
      ["statuses", JSON.stringify(DEFAULT_STATUSES), now]
    );
  }

  // Ensure advertising setting exists
  if (!(await queryOne("SELECT key FROM site_settings WHERE key = 'advertising'"))) {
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
    await execute(
      "INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)",
      ["advertising", JSON.stringify(defaultAdvertising), now]
    );
  }

  // Ensure partners setting exists
  if (!(await queryOne("SELECT key FROM site_settings WHERE key = 'partners'"))) {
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
    await execute(
      "INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)",
      ["partners", JSON.stringify(defaultPartners), now]
    );
  }

  // Migrate legacy placeholder Discord URL on existing databases
  const brandingRow = await queryOne<{ value_json: string }>(
    "SELECT value_json FROM site_settings WHERE key = 'branding'"
  );
  if (brandingRow?.value_json) {
    const parsed = safeJsonParse<BrandingSettings | null>(brandingRow.value_json, null);
    if (
      parsed &&
      parsed.social_links &&
      (!parsed.social_links.discord ||
        parsed.social_links.discord === "https://discord.gg/forge")
    ) {
      parsed.social_links.discord = "https://discord.gg/Za3uQ2t4Dj";
      await execute(
        "UPDATE site_settings SET value_json = ?, updated_at = ? WHERE key = 'branding'",
        [JSON.stringify(parsed), now]
      );
    }
  }

  // 4. Seed Initial Forge Projects (Forge ADE, Forge Desktop AI, Forge IDE)
  const projCountRow = await queryOne<{ c: number | string }>(
    "SELECT COUNT(*) as c FROM projects"
  );
  if (Number(projCountRow?.c || 0) === 0) {
    const insertSql = `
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
    `;

    const forgeAdeId = "proj-forge-ade";
    await execute(insertSql, [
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
      1,
      "v0.9.4-beta",
      "/api/media/forge-official-logo",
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
      "Works with Claude Code, Codex CLI, Gemini CLI, Aider, and custom local agent runners.",
      "## v0.9.4-beta\n- Added automatic worktree cleanup and branch merge preview.\n- Improved persistent PTY memory footprint under heavy test logs.\n\n## v0.9.0-beta\n- Initial public beta release with multi-agent split workspace.",
      JSON.stringify([
        { type: "download", label: "Download Beta", url: "#downloads", primary: true },
        { type: "website", label: "Visit Forge ADE", url: "https://forgeapi.org/ade", primary: false },
      ]),
      "Forge ADE — Agentic Development Environment",
      "Run parallel AI coding agents with Git worktree isolation, persistent terminal sessions, and multi-workspace orchestration.",
      "/api/media/forge-ade-cover",
      "",
      0,
      "Forge ADE, agentic development environment, parallel coding agents, git worktree isolation",
      now,
      now,
    ]);

    await execute(insertSql, [
      "proj-forge-desktop-ai",
      "forge-desktop-ai",
      "Forge Desktop AI",
      "A fast, native desktop workspace for interacting with cloud and local AI models.",
      "A unified desktop application for engineers, researchers, and builders to run prompts, tools, structured code workflows, and local models from one calm interface.",
      "Forge Desktop AI brings cloud models and local inference engines into a single native-feeling desktop workspace. Designed for speed and focus, it combines a structured prompt canvas, reusable prompt libraries, local file context, and tool execution.",
      "Switching between browser tabs, disconnected chat UIs, and ad-hoc local model runners slows down daily technical work and fragments prompt history.",
      "Developers, technical writers, product teams, and power users who want one reliable desktop client for every model they use.",
      "Keyboard-driven command palette, unified access to local and cloud models, structured code blocks, and zero browser tab clutter.",
      "Desktop Applications",
      "in_development",
      1,
      1,
      2,
      "v0.4.0-alpha",
      "/api/media/forge-official-logo",
      "/api/media/forge-desktop-cover",
      JSON.stringify(["Desktop App", "AI Workspace", "Local Models", "Cross-Platform"]),
      JSON.stringify([
        {
          title: "Unified Model Switcher",
          description: "Switch between cloud AI providers and local Ollama or llama.cpp instances mid-session.",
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
      JSON.stringify(["Rust", "Tauri", "TypeScript", "SQLite"]),
      "macOS 13+, Windows 11, or modern Linux (Ubuntu 22.04+ / Fedora 39+).",
      "Native integration with OpenAI-compatible endpoints and local model servers.",
      "## v0.4.0-alpha\n- Internal engineering preview with streaming backpressure and local model detection.\n- Public desktop binaries will unlock once beta testing begins.",
      JSON.stringify([
        { type: "contact", label: "Request Early Access", url: "/contact?project=Forge+Desktop+AI", primary: true },
      ]),
      "Forge Desktop AI — Unified Desktop AI Workspace",
      "A desktop application for interacting with cloud and local AI models, structured prompts, and developer tools.",
      "/api/media/forge-desktop-cover",
      "",
      0,
      "Forge Desktop AI, desktop AI application, local AI client, multi-model desktop app",
      now,
      now,
    ]);

    await execute(insertSql, [
      "proj-forge-ide",
      "forge-ide",
      "Forge IDE",
      "A modern, low-latency code editor engineered for AI-assisted software development.",
      "An integrated development environment focused on crisp editing ergonomics, fast indexing, inline AI diffs, and deep integration with the Forge ecosystem.",
      "Forge IDE rethinks the daily code editor around speed and clarity. Built for large codebases, it pairs instantaneous file and symbol navigation with context-aware inline diff suggestions and an integrated terminal—without overwhelming the editing surface.",
      "Modern editors often force a choice between heavyweight memory-hungry IDEs and bolted-on AI extensions that fight over keybindings and UI real estate.",
      "Full-stack engineers, systems programmers, and software teams seeking a fast, cohesive coding environment.",
      "Native performance, clean inline diff reviews, and seamless handoff to Forge ADE for parallel background tasks.",
      "Developer Tools",
      "coming_soon",
      1,
      1,
      3,
      "Pre-release",
      "/api/media/forge-official-logo",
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
          description: "Hand off long-running tasks directly to Forge ADE with shared Git worktrees.",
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
      JSON.stringify(["Rust", "Tree-sitter", "LSP", "TypeScript"]),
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
      now,
    ]);

    const dlSql = `
      INSERT INTO project_downloads (
        id, project_id, label, version, platform, architecture, description,
        source_type, storage_filename, original_filename, file_size_bytes, external_url,
        enabled, download_count, release_notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await execute(dlSql, [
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
      now,
    ]);

    await execute(dlSql, [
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
      now,
    ]);
  }

  // 5. Seed Agency Services
  const svcCountRow = await queryOne<{ c: number | string }>(
    "SELECT COUNT(*) as c FROM services"
  );
  if (Number(svcCountRow?.c || 0) === 0) {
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

    for (let idx = 0; idx < seedServices.length; idx++) {
      const s = seedServices[idx];
      await execute(
        `INSERT INTO services (
          id, name, slug, description, cover_url, features_json,
          starting_price, cta_label, cta_url, visible, display_order,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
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
          now,
        ]
      );
    }
  }

  // 6. Seed initial activity entry
  const actCountRow = await queryOne<{ c: number | string }>(
    "SELECT COUNT(*) as c FROM activity_log"
  );
  if (Number(actCountRow?.c || 0) === 0) {
    await execute(
      "INSERT INTO activity_log (action, entity_type, entity_name, actor_email, created_at) VALUES (?, ?, ?, ?, ?)",
      ["initialized", "system", "Forge Platform & Ecosystem", "system", now]
    );
  }

  // 7. Seed welcome mail in hello@forgeapi.org inbox
  const mailCountRow = await queryOne<{ c: number | string }>(
    "SELECT COUNT(*) as c FROM mail_messages"
  );
  if (Number(mailCountRow?.c || 0) === 0) {
    const welcomeId = "welcome-hello-forge";
    const welcomeText = [
      "Welcome to Forge Mail (hello@forgeapi.org).",
      "",
      "This mailbox is built directly into your Forge Admin Console and supports real sending and receiving via Resend (free tier) or Cloudflare Email Routing.",
      "",
      "Quick Setup Checklist:",
      "1. Sending (Resend): Create a free account at resend.com, verify your domain forgeapi.org (SPF/DKIM DNS records), and add RESEND_API_KEY to Vercel Environment Variables.",
      "2. Receiving (Resend Inbound or Cloudflare Email Routing): Enable Inbound Receiving for forgeapi.org and point the webhook to:",
      "   POST https://forgeapi.org/api/webhooks/mail",
      "   Add RESEND_WEBHOOK_SECRET (from Resend Webhooks) or MAIL_WEBHOOK_SECRET (for Cloudflare Email Worker) to Vercel.",
      "3. Redeploy on Vercel. Every email sent to hello@forgeapi.org will arrive right here in /admin/mail, and replies sent from /admin/mail will deliver directly from hello@forgeapi.org.",
    ].join("\n");

    await execute(
      `INSERT INTO mail_messages (
        id, mailbox, folder, direction, from_email, from_name, to_email, cc, bcc, reply_to,
        subject, body_text, body_html, snippet, is_read, is_starred, thread_id,
        message_id_header, in_reply_to, provider_id, delivery_status, error_message, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        welcomeId,
        "hello@forgeapi.org",
        "inbox",
        "inbound",
        "system@forgeapi.org",
        "Forge System",
        "hello@forgeapi.org",
        "",
        "",
        "hello@forgeapi.org",
        "Welcome to hello@forgeapi.org — Setup & Live Mail Guide",
        welcomeText,
        "",
        "Welcome to Forge Mail (hello@forgeapi.org). Connect RESEND_API_KEY and your inbound webhook to send and receive real emails.",
        0,
        1,
        welcomeId,
        `<${welcomeId}@forgeapi.org>`,
        "",
        "system-seed",
        "received",
        "",
        now,
        now,
      ]
    );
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

export async function logActivity(
  action: string,
  entity_type: string,
  entity_name: string,
  actor_email: string
) {
  await ensureDb();
  await execute(
    "INSERT INTO activity_log (action, entity_type, entity_name, actor_email, created_at) VALUES (?, ?, ?, ?, ?)",
    [action, entity_type, entity_name, actor_email, new Date().toISOString()]
  );
}

export async function getSiteBundle(): Promise<SiteBundle> {
  await ensureDb();
  const rows = await queryAll<{ key: string; value_json: string }>(
    "SELECT key, value_json FROM site_settings"
  );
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

export async function getSetting<T>(key: string): Promise<T> {
  await ensureDb();
  const row = await queryOne<{ value_json: string }>(
    "SELECT value_json FROM site_settings WHERE key = ?",
    [key]
  );
  return safeJsonParse(row?.value_json, {} as T);
}

export async function saveSetting(key: string, value: unknown): Promise<void> {
  await ensureDb();
  const now = new Date().toISOString();
  await execute(
    `INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
    [key, JSON.stringify(value), now]
  );
}

export async function getProjects(options?: {
  publishedOnly?: boolean;
  featuredOnly?: boolean;
  includeDownloads?: boolean;
}): Promise<Project[]> {
  await ensureDb();
  const where: string[] = [];
  if (options?.publishedOnly) where.push("published = 1");
  if (options?.featuredOnly) where.push("featured = 1");
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const rows = await queryAll<Record<string, unknown>>(
    `SELECT * FROM projects ${clause} ORDER BY display_order ASC, created_at DESC`
  );

  const results: Project[] = [];
  for (const r of rows) {
    let downloads: ProjectDownload[] | undefined;
    if (options?.includeDownloads) {
      const dlRows = await queryAll<Record<string, unknown>>(
        "SELECT * FROM project_downloads WHERE project_id = ? ORDER BY created_at ASC",
        [String(r.id)]
      );
      downloads = dlRows.map(mapDownloadRow);
    }
    results.push(mapProjectRow(r, downloads));
  }
  return results;
}

export async function getProjectBySlug(
  slug: string,
  publishedOnly = true
): Promise<Project | null> {
  await ensureDb();
  const row = await queryOne<Record<string, unknown>>(
    `SELECT * FROM projects WHERE slug = ? ${publishedOnly ? "AND published = 1" : ""}`,
    [slug]
  );
  if (!row) return null;
  const dlRows = await queryAll<Record<string, unknown>>(
    "SELECT * FROM project_downloads WHERE project_id = ? ORDER BY created_at ASC",
    [String(row.id)]
  );
  return mapProjectRow(row, dlRows.map(mapDownloadRow));
}

export async function getProjectById(id: string): Promise<Project | null> {
  await ensureDb();
  const row = await queryOne<Record<string, unknown>>(
    "SELECT * FROM projects WHERE id = ?",
    [id]
  );
  if (!row) return null;
  const dlRows = await queryAll<Record<string, unknown>>(
    "SELECT * FROM project_downloads WHERE project_id = ? ORDER BY created_at ASC",
    [String(row.id)]
  );
  return mapProjectRow(row, dlRows.map(mapDownloadRow));
}

export async function getServices(visibleOnly = true): Promise<ServiceItem[]> {
  await ensureDb();
  const rows = await queryAll<Record<string, unknown>>(
    `SELECT * FROM services ${visibleOnly ? "WHERE visible = 1" : ""} ORDER BY display_order ASC, created_at ASC`
  );
  return rows.map(mapServiceRow);
}

export async function getContacts(): Promise<ContactSubmission[]> {
  await ensureDb();
  const rows = await queryAll<Record<string, unknown>>(
    "SELECT * FROM contact_submissions ORDER BY created_at DESC"
  );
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

export async function getMediaAssets(category?: string): Promise<MediaAsset[]> {
  await ensureDb();
  const rows = category
    ? await queryAll<Record<string, unknown>>(
        "SELECT id, filename, original_name, mime_type, size_bytes, category, alt_text, created_at FROM media WHERE category = ? ORDER BY created_at DESC",
        [category]
      )
    : await queryAll<Record<string, unknown>>(
        "SELECT id, filename, original_name, mime_type, size_bytes, category, alt_text, created_at FROM media ORDER BY created_at DESC"
      );
  return rows.map(mapMediaRow);
}

export async function getDashboardStats() {
  await ensureDb();
  const [
    totalProjects,
    publishedProjects,
    inDevProjects,
    totalServices,
    totalContacts,
    pendingContacts,
    totalMedia,
    totalDownloads,
    recentActivity,
  ] = await Promise.all([
    queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM projects"),
    queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM projects WHERE published = 1"),
    queryOne<{ c: number | string }>(
      "SELECT COUNT(*) as c FROM projects WHERE status IN ('in_development', 'coming_soon')"
    ),
    queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM services"),
    queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM contact_submissions"),
    queryOne<{ c: number | string }>(
      "SELECT COUNT(*) as c FROM contact_submissions WHERE status = 'pending'"
    ),
    queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM media"),
    queryOne<{ s: number | string }>(
      "SELECT COALESCE(SUM(download_count), 0) as s FROM project_downloads"
    ),
    queryAll<ActivityEntry>("SELECT * FROM activity_log ORDER BY id DESC LIMIT 12"),
  ]);

  return {
    totalProjects: Number(totalProjects?.c || 0),
    publishedProjects: Number(publishedProjects?.c || 0),
    inDevProjects: Number(inDevProjects?.c || 0),
    totalServices: Number(totalServices?.c || 0),
    totalContacts: Number(totalContacts?.c || 0),
    pendingContacts: Number(pendingContacts?.c || 0),
    totalMedia: Number(totalMedia?.c || 0),
    totalDownloads: Number(totalDownloads?.s || 0),
    recentActivity,
    dbMode: isPostgres() ? ("postgres" as const) : ("sqlite" as const),
    isEphemeralVercel: process.env.VERCEL === "1" && !isPostgres(),
  };
}

export function mapMailRow(r: Record<string, unknown>): MailMessage {
  return {
    id: String(r.id),
    mailbox: String(r.mailbox || "hello@forgeapi.org"),
    folder: String(r.folder || "inbox") as MailFolder,
    direction: String(r.direction || "inbound") as MailDirection,
    from_email: String(r.from_email || ""),
    from_name: String(r.from_name || ""),
    to_email: String(r.to_email || ""),
    cc: String(r.cc || ""),
    bcc: String(r.bcc || ""),
    reply_to: String(r.reply_to || ""),
    subject: String(r.subject || "(No subject)"),
    body_text: String(r.body_text || ""),
    body_html: String(r.body_html || ""),
    snippet: String(r.snippet || ""),
    is_read: Boolean(Number(r.is_read || 0)),
    is_starred: Boolean(Number(r.is_starred || 0)),
    thread_id: String(r.thread_id || r.id),
    message_id_header: String(r.message_id_header || ""),
    in_reply_to: String(r.in_reply_to || ""),
    provider_id: String(r.provider_id || ""),
    delivery_status: String(r.delivery_status || "received") as MailDeliveryStatus,
    error_message: String(r.error_message || ""),
    created_at: String(r.created_at),
    updated_at: String(r.updated_at),
  };
}

export async function getMailMessages(options?: {
  folder?: MailFolder | "starred" | "all";
  q?: string;
}): Promise<MailMessage[]> {
  await ensureDb();
  const folder = options?.folder || "inbox";
  const q = (options?.q || "").trim().toLowerCase();

  let rows: Record<string, unknown>[];
  if (folder === "starred") {
    rows = await queryAll<Record<string, unknown>>(
      "SELECT * FROM mail_messages WHERE is_starred = 1 AND folder != 'trash' ORDER BY created_at DESC"
    );
  } else if (folder === "all") {
    rows = await queryAll<Record<string, unknown>>(
      "SELECT * FROM mail_messages ORDER BY created_at DESC"
    );
  } else {
    rows = await queryAll<Record<string, unknown>>(
      "SELECT * FROM mail_messages WHERE folder = ? ORDER BY created_at DESC",
      [folder]
    );
  }

  let items = rows.map(mapMailRow);
  if (q) {
    items = items.filter(
      (m) =>
        m.subject.toLowerCase().includes(q) ||
        m.from_email.toLowerCase().includes(q) ||
        m.from_name.toLowerCase().includes(q) ||
        m.to_email.toLowerCase().includes(q) ||
        m.body_text.toLowerCase().includes(q)
    );
  }
  return items;
}

export async function getMailMessageById(id: string): Promise<MailMessage | null> {
  await ensureDb();
  const row = await queryOne<Record<string, unknown>>(
    "SELECT * FROM mail_messages WHERE id = ?",
    [id]
  );
  return row ? mapMailRow(row) : null;
}

export async function getMailThread(threadId: string): Promise<MailMessage[]> {
  await ensureDb();
  const rows = await queryAll<Record<string, unknown>>(
    "SELECT * FROM mail_messages WHERE thread_id = ? ORDER BY created_at ASC",
    [threadId]
  );
  return rows.map(mapMailRow);
}

export async function getMailCounts(): Promise<MailCounts> {
  await ensureDb();
  const [inbox, unread, starred, sent, drafts, archive, trash] = await Promise.all([
    queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM mail_messages WHERE folder = 'inbox'"),
    queryOne<{ c: number | string }>(
      "SELECT COUNT(*) as c FROM mail_messages WHERE folder = 'inbox' AND is_read = 0"
    ),
    queryOne<{ c: number | string }>(
      "SELECT COUNT(*) as c FROM mail_messages WHERE is_starred = 1 AND folder != 'trash'"
    ),
    queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM mail_messages WHERE folder = 'sent'"),
    queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM mail_messages WHERE folder = 'drafts'"),
    queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM mail_messages WHERE folder = 'archive'"),
    queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM mail_messages WHERE folder = 'trash'"),
  ]);

  return {
    inbox: Number(inbox?.c || 0),
    unread: Number(unread?.c || 0),
    starred: Number(starred?.c || 0),
    sent: Number(sent?.c || 0),
    drafts: Number(drafts?.c || 0),
    archive: Number(archive?.c || 0),
    trash: Number(trash?.c || 0),
  };
}

export async function findThreadIdForInbound(
  inReplyTo: string,
  subject: string
): Promise<string | null> {
  await ensureDb();
  if (inReplyTo) {
    const byHeader = await queryOne<{ thread_id: string }>(
      "SELECT thread_id FROM mail_messages WHERE message_id_header = ? ORDER BY created_at DESC LIMIT 1",
      [inReplyTo]
    );
    if (byHeader?.thread_id) return String(byHeader.thread_id);
  }
  const normalized = (subject || "").replace(/^(re|fwd):\s*/i, "").trim();
  if (normalized) {
    const bySubject = await queryOne<{ thread_id: string }>(
      "SELECT thread_id FROM mail_messages WHERE LOWER(subject) = LOWER(?) OR LOWER(subject) = LOWER(?) ORDER BY created_at DESC LIMIT 1",
      [normalized, `Re: ${normalized}`]
    );
    if (bySubject?.thread_id) return String(bySubject.thread_id);
  }
  return null;
}

export async function createMailMessage(
  msg: Omit<MailMessage, "created_at" | "updated_at"> & {
    created_at?: string;
    updated_at?: string;
  }
): Promise<MailMessage> {
  await ensureDb();
  const now = new Date().toISOString();
  const createdAt = msg.created_at || now;
  const updatedAt = msg.updated_at || now;

  await execute(
    `INSERT INTO mail_messages (
      id, mailbox, folder, direction, from_email, from_name, to_email, cc, bcc, reply_to,
      subject, body_text, body_html, snippet, is_read, is_starred, thread_id,
      message_id_header, in_reply_to, provider_id, delivery_status, error_message, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      msg.id,
      msg.mailbox,
      msg.folder,
      msg.direction,
      msg.from_email,
      msg.from_name,
      msg.to_email,
      msg.cc,
      msg.bcc,
      msg.reply_to,
      msg.subject,
      msg.body_text,
      msg.body_html,
      msg.snippet,
      msg.is_read ? 1 : 0,
      msg.is_starred ? 1 : 0,
      msg.thread_id || msg.id,
      msg.message_id_header,
      msg.in_reply_to,
      msg.provider_id,
      msg.delivery_status,
      msg.error_message,
      createdAt,
      updatedAt,
    ]
  );

  return {
    ...msg,
    thread_id: msg.thread_id || msg.id,
    created_at: createdAt,
    updated_at: updatedAt,
  };
}

export async function updateMailMessage(
  id: string,
  patch: Partial<Pick<MailMessage, "folder" | "is_read" | "is_starred">>
): Promise<MailMessage | null> {
  await ensureDb();
  const existing = await getMailMessageById(id);
  if (!existing) return null;

  const folder = patch.folder ?? existing.folder;
  const isRead = patch.is_read !== undefined ? patch.is_read : existing.is_read;
  const isStarred = patch.is_starred !== undefined ? patch.is_starred : existing.is_starred;
  const now = new Date().toISOString();

  await execute(
    "UPDATE mail_messages SET folder = ?, is_read = ?, is_starred = ?, updated_at = ? WHERE id = ?",
    [folder, isRead ? 1 : 0, isStarred ? 1 : 0, now, id]
  );

  return {
    ...existing,
    folder,
    is_read: isRead,
    is_starred: isStarred,
    updated_at: now,
  };
}

export async function updateMailMessageContent(
  id: string,
  content: {
    body_text: string;
    body_html: string;
    snippet: string;
    error_message?: string;
  }
): Promise<MailMessage | null> {
  await ensureDb();
  const existing = await getMailMessageById(id);
  if (!existing) return null;
  const now = new Date().toISOString();
  const errMsg = content.error_message ?? "";

  await execute(
    "UPDATE mail_messages SET body_text = ?, body_html = ?, snippet = ?, error_message = ?, updated_at = ? WHERE id = ?",
    [content.body_text, content.body_html, content.snippet, errMsg, now, id]
  );

  return {
    ...existing,
    body_text: content.body_text,
    body_html: content.body_html,
    snippet: content.snippet,
    error_message: errMsg,
    updated_at: now,
  };
}

export async function deleteMailMessage(id: string): Promise<boolean> {
  await ensureDb();
  const existing = await getMailMessageById(id);
  if (!existing) return false;
  await execute("DELETE FROM mail_messages WHERE id = ?", [id]);
  return true;
}
