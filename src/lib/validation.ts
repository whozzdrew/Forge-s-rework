import crypto from "crypto";
import { z } from "zod";

export const projectFeatureSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(600),
  icon: z.string().trim().max(300).optional().default(""),
});

export const projectScreenshotSchema = z.object({
  url: z.string().trim().min(1).max(500),
  caption: z.string().trim().max(240).optional().default(""),
  kind: z.enum(["image", "video"]).optional().default("image"),
});

export const projectCTASchema = z.object({
  type: z.enum([
    "download",
    "website",
    "docs",
    "github",
    "waitlist",
    "contact",
    "custom",
  ]),
  label: z.string().trim().min(1).max(80),
  url: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine(
      (v) =>
        v.startsWith("/") ||
        v.startsWith("#") ||
        v.startsWith("https://") ||
        v.startsWith("http://") ||
        v.startsWith("mailto:"),
      "URL must start with /, #, http://, https://, or mailto:"
    ),
  primary: z.boolean().optional().default(false),
});

export const projectInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens"),
  tagline: z.string().trim().max(220).optional().default(""),
  short_description: z.string().trim().min(1, "Short description is required").max(500),
  about_overview: z.string().trim().max(4000).optional().default(""),
  about_problem: z.string().trim().max(4000).optional().default(""),
  about_audience: z.string().trim().max(4000).optional().default(""),
  about_why: z.string().trim().max(4000).optional().default(""),
  category: z.string().trim().min(1).max(80),
  status: z.enum([
    "available",
    "published",
    "beta",
    "in_development",
    "coming_soon",
    "discontinued",
  ]),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
  display_order: z.number().int().min(0).max(9999).optional().default(0),
  release_version: z.string().trim().max(40).optional().default(""),
  logo_url: z.string().trim().max(500).optional().default(""),
  cover_url: z.string().trim().max(500).optional().default(""),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
  features: z.array(projectFeatureSchema).max(24).optional().default([]),
  screenshots: z.array(projectScreenshotSchema).max(24).optional().default([]),
  tech_os: z.array(z.string().trim().min(1).max(50)).max(12).optional().default([]),
  tech_stack: z.array(z.string().trim().min(1).max(50)).max(30).optional().default([]),
  tech_requirements: z.string().trim().max(1500).optional().default(""),
  tech_compatibility: z.string().trim().max(1500).optional().default(""),
  changelog: z.string().trim().max(8000).optional().default(""),
  ctas: z.array(projectCTASchema).max(8).optional().default([]),
  seo_title: z.string().trim().max(160).optional().default(""),
  seo_description: z.string().trim().max(320).optional().default(""),
  seo_og_image: z.string().trim().max(500).optional().default(""),
  seo_canonical: z.string().trim().max(500).optional().default(""),
  seo_noindex: z.boolean().optional().default(false),
  seo_keywords: z.string().trim().max(300).optional().default(""),
});

export const serviceInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens"),
  description: z.string().trim().min(1, "Description is required").max(1200),
  cover_url: z.string().trim().max(500).optional().default(""),
  features: z.array(z.string().trim().min(1).max(160)).max(15).optional().default([]),
  starting_price: z.string().trim().max(80).optional().default(""),
  cta_label: z.string().trim().max(60).optional().default("Discuss project"),
  cta_url: z.string().trim().max(300).optional().default("/contact"),
  visible: z.boolean().default(true),
  display_order: z.number().int().min(0).max(9999).optional().default(0),
});

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(180),
  company: z.string().trim().max(140).optional().default(""),
  project_type: z.string().trim().min(1, "Select a project type").max(100),
  budget: z.string().trim().max(80).optional().default(""),
  description: z
    .string()
    .trim()
    .min(15, "Please provide at least a brief overview of your project (15+ characters)")
    .max(5000),
  website: z.string().optional().default(""), // honeypot field
  form_started_at: z.number().optional(),
});

export const downloadExternalSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(120),
  version: z.string().trim().min(1, "Version is required").max(40),
  platform: z.enum(["windows", "macos", "linux", "cross-platform", "other"]),
  architecture: z.string().trim().max(40).optional().default("universal"),
  description: z.string().trim().max(400).optional().default(""),
  external_url: z
    .string()
    .trim()
    .url("Must be a valid https:// or http:// URL")
    .refine((u) => u.startsWith("https://") || u.startsWith("http://"), "Only http/https allowed"),
  enabled: z.boolean().optional().default(true),
  release_notes: z.string().trim().max(4000).optional().default(""),
});

export function hashIp(ip: string): string {
  return crypto.createHash("sha256").update(ip || "unknown").digest("hex").slice(0, 24);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function isSafeHexColor(val: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(val.trim());
}

export const ALLOWED_IMAGE_MIMES: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
  "image/x-icon": ".ico",
  "image/vnd.microsoft.icon": ".ico",
  "image/gif": ".gif",
};

export const ALLOWED_DOWNLOAD_EXTENSIONS = new Set([
  ".zip",
  ".tar",
  ".gz",
  ".tgz",
  ".dmg",
  ".pkg",
  ".exe",
  ".msi",
  ".deb",
  ".rpm",
  ".appimage",
  ".sh",
  ".txt",
  ".md",
  ".json",
  ".pdf",
]);

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
export const MAX_DOWNLOAD_SIZE = 250 * 1024 * 1024; // 250MB
