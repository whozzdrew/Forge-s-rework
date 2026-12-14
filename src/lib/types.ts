export type ProjectStatus = string;

export type StatusTone = "live" | "beta" | "dev" | "soon" | "archived";

export interface CustomStatusDefinition {
  key: string;
  label: string;
  tone: StatusTone;
  downloadable: boolean;
}

export type SiteTheme =
  | "apple-pro"
  | "swiss-light"
  | "midnight-cobalt"
  | "forged-ember"
  | "emerald-terminal";

export type LayoutVariant =
  | "cinematic"
  | "editorial"
  | "brutalist-tech"
  | "soft-glass";

export type BackgroundStyle =
  | "ash"
  | "aurora"
  | "constellation"
  | "topography"
  | "radial-beams"
  | "minimal";

export type DownloadPlatform =
  | "windows"
  | "macos"
  | "linux"
  | "cross-platform"
  | "other";

export type MediaCategory =
  | "company_logo"
  | "project_logo"
  | "screenshot"
  | "cover"
  | "background"
  | "promotional"
  | "other";

export type ContactStatus = "pending" | "contacted" | "completed";

export interface ProjectFeature {
  title: string;
  description: string;
  icon?: string;
}

export interface ProjectScreenshot {
  url: string;
  caption: string;
  kind?: "image" | "video";
}

export interface ProjectCTA {
  type:
    | "download"
    | "website"
    | "docs"
    | "github"
    | "waitlist"
    | "contact"
    | "custom";
  label: string;
  url: string;
  primary?: boolean;
}

export interface ProjectDownload {
  id: string;
  project_id: string;
  label: string;
  version: string;
  platform: DownloadPlatform;
  architecture: string;
  description: string;
  source_type: "file" | "external";
  storage_filename: string | null;
  original_filename: string | null;
  file_size_bytes: number | null;
  external_url: string | null;
  enabled: boolean;
  download_count: number;
  release_notes: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  short_description: string;
  about_overview: string;
  about_problem: string;
  about_audience: string;
  about_why: string;
  category: string;
  status: ProjectStatus;
  published: boolean;
  featured: boolean;
  display_order: number;
  release_version: string;
  logo_url: string;
  cover_url: string;
  tags: string[];
  features: ProjectFeature[];
  screenshots: ProjectScreenshot[];
  tech_os: string[];
  tech_stack: string[];
  tech_requirements: string;
  tech_compatibility: string;
  changelog: string;
  ctas: ProjectCTA[];
  seo_title: string;
  seo_description: string;
  seo_og_image: string;
  seo_canonical: string;
  seo_noindex: boolean;
  seo_keywords: string;
  downloads?: ProjectDownload[];
  created_at: string;
  updated_at: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  cover_url: string;
  features: string[];
  starting_price: string;
  cta_label: string;
  cta_url: string;
  visible: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  company: string;
  project_type: string;
  budget: string;
  description: string;
  status: ContactStatus;
  created_at: string;
  updated_at: string;
}

export interface MediaAsset {
  id: string;
  filename: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  category: MediaCategory;
  alt_text: string;
  url: string;
  created_at: string;
}

export interface BrandingSettings {
  company_name: string;
  company_tagline: string;
  company_description: string;
  main_logo_url: string;
  alt_logo_url: string;
  favicon_url: string;
  primary_color: string;
  secondary_color: string;
  theme?: SiteTheme;
  layout_variant?: LayoutVariant;
  background_style?: BackgroundStyle;
  background_image_url?: string;
  social_links: {
    github: string;
    twitter: string;
    linkedin: string;
    discord: string;
    youtube: string;
  };
}

export interface AdPackage {
  id: string;
  name: string;
  placement: string;
  price: string;
  cadence: string;
  description: string;
  features: string[];
  available: boolean;
  highlighted?: boolean;
}

export interface SponsorEntry {
  id: string;
  name: string;
  tagline: string;
  logo_url: string;
  url: string;
  tier: string;
  active: boolean;
}

export interface AdvertisingSettings {
  eyebrow: string;
  headline: string;
  description: string;
  audience_highlights: { label: string; value: string; detail: string }[];
  packages: AdPackage[];
  sponsors: SponsorEntry[];
}

export interface HomepageContent {
  hero_headline: string;
  hero_description: string;
  hero_primary_cta_label: string;
  hero_primary_cta_url: string;
  hero_secondary_cta_label: string;
  hero_secondary_cta_url: string;
  intro_eyebrow: string;
  intro_heading: string;
  intro_body: string;
  intro_highlights: { label: string; value: string; detail: string }[];
  featured_eyebrow: string;
  featured_heading: string;
  featured_description: string;
  capabilities_eyebrow: string;
  capabilities_heading: string;
  capabilities: { title: string; description: string }[];
  services_eyebrow: string;
  services_heading: string;
  services_description: string;
  philosophy_eyebrow: string;
  philosophy_heading: string;
  philosophy_body: string;
  philosophy_pillars: { title: string; description: string }[];
  final_cta_heading: string;
  final_cta_description: string;
  final_cta_primary_label: string;
  final_cta_primary_url: string;
  final_cta_secondary_label: string;
  final_cta_secondary_url: string;
}

export interface NavigationSettings {
  links: { label: string; href: string }[];
  cta_label: string;
  cta_href: string;
}

export interface FooterSettings {
  company_summary: string;
  contact_email: string;
  location: string;
  copyright: string;
}

export interface SEOSettings {
  site_title: string;
  title_template: string;
  meta_description: string;
  og_image_url: string;
  canonical_base_url: string;
  allow_indexing: boolean;
  keywords: string;
}

export interface ActivityEntry {
  id: number;
  action: string;
  entity_type: string;
  entity_name: string;
  actor_email: string;
  created_at: string;
}

export interface PartnerEntry {
  id: string;
  name: string;
  category: string;
  description: string;
  logo_url: string;
  website_url: string;
  featured?: boolean;
  active: boolean;
}

export interface PartnersSettings {
  eyebrow: string;
  headline: string;
  description: string;
  tracks: { title: string; tag: string; description: string; perks: string[] }[];
  partners: PartnerEntry[];
}

export interface SiteBundle {
  branding: BrandingSettings;
  homepage: HomepageContent;
  navigation: NavigationSettings;
  footer: FooterSettings;
  seo: SEOSettings;
  statuses: CustomStatusDefinition[];
  advertising: AdvertisingSettings;
  partners: PartnersSettings;
}

export type MailFolder = "inbox" | "sent" | "drafts" | "archive" | "trash";
export type MailDirection = "inbound" | "outbound";
export type MailDeliveryStatus = "received" | "sent" | "queued" | "failed" | "draft";

export interface MailMessage {
  id: string;
  mailbox: string;
  folder: MailFolder;
  direction: MailDirection;
  from_email: string;
  from_name: string;
  to_email: string;
  cc: string;
  bcc: string;
  reply_to: string;
  subject: string;
  body_text: string;
  body_html: string;
  snippet: string;
  is_read: boolean;
  is_starred: boolean;
  thread_id: string;
  message_id_header: string;
  in_reply_to: string;
  provider_id: string;
  delivery_status: MailDeliveryStatus;
  error_message: string;
  created_at: string;
  updated_at: string;
}

export interface MailCounts {
  inbox: number;
  unread: number;
  starred: number;
  sent: number;
  drafts: number;
  archive: number;
  trash: number;
}

export const DEFAULT_STATUSES: CustomStatusDefinition[] = [
  { key: "available", label: "Available", tone: "live", downloadable: true },
  { key: "published", label: "Published", tone: "live", downloadable: true },
  { key: "beta", label: "Beta", tone: "beta", downloadable: true },
  { key: "in_development", label: "In Development", tone: "dev", downloadable: false },
  { key: "coming_soon", label: "Coming Soon", tone: "soon", downloadable: false },
  { key: "discontinued", label: "Discontinued", tone: "archived", downloadable: false },
];

export const PROJECT_STATUS_META: Record<
  string,
  { label: string; downloadable: boolean; tone: StatusTone }
> = Object.fromEntries(
  DEFAULT_STATUSES.map((s) => [
    s.key,
    { label: s.label, downloadable: s.downloadable, tone: s.tone },
  ])
);

export function resolveStatusMeta(
  statusKey: string,
  customStatuses?: CustomStatusDefinition[]
): { label: string; downloadable: boolean; tone: StatusTone } {
  const list = customStatuses && customStatuses.length > 0 ? customStatuses : DEFAULT_STATUSES;
  const found = list.find(
    (s) => s.key.toLowerCase() === (statusKey || "").toLowerCase()
  );
  if (found) {
    return { label: found.label, downloadable: found.downloadable, tone: found.tone };
  }
  const pretty = (statusKey || "In Development")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return { label: pretty, downloadable: false, tone: "dev" };
}
