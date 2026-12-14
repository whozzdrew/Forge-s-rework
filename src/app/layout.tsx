import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { getSiteBundle } from "@/lib/db";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { branding, seo } = await getSiteBundle();
  const baseUrl = seo.canonical_base_url || "https://forgeapi.org";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: seo.site_title || `${branding.company_name} — Software & AI Infrastructure`,
      template: seo.title_template || `%s — ${branding.company_name}`,
    },
    description: seo.meta_description || branding.company_description,
    keywords: seo.keywords
      ? seo.keywords.split(",").map((k) => k.trim()).filter(Boolean)
      : undefined,
    robots: seo.allow_indexing
      ? { index: true, follow: true }
      : { index: false, follow: false },
    icons:
      branding.favicon_url &&
      !branding.favicon_url.includes("forge-official-logo") &&
      !branding.favicon_url.includes("forge-mark")
        ? { icon: branding.favicon_url }
        : undefined,
    openGraph: {
      type: "website",
      siteName: branding.company_name,
      title: seo.site_title,
      description: seo.meta_description,
      images: seo.og_image_url ? [{ url: seo.og_image_url }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: seo.site_title,
      description: seo.meta_description,
      images: seo.og_image_url ? [seo.og_image_url] : undefined,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { branding } = await getSiteBundle();
  const accent = branding?.primary_color || "#F5F5F7";
  const accentSecondary = branding?.secondary_color || "#30D158";
  const theme = branding?.theme || "apple-pro";
  const variant = branding?.layout_variant || "cinematic";

  return (
    <html
      lang="en"
      data-theme={theme}
      data-variant={variant}
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      style={
        {
          "--accent": accent,
          "--accent-secondary": accentSecondary,
        } as React.CSSProperties
      }
    >
      <body>{children}</body>
    </html>
  );
}
