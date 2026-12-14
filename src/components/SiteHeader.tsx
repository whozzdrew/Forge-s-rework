"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import type { BrandingSettings, NavigationSettings } from "@/lib/types";

export function SiteHeader({
  branding,
  navigation,
}: {
  branding: BrandingSettings;
  navigation: NavigationSettings;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const links = navigation?.links || [
    { label: "Projects", href: "/projects" },
    { label: "Services", href: "/services" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <>
      <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
        <div className="container">
          <div className="header-pill">
            <Link href="/" className="brand-link" aria-label={branding.company_name}>
              {branding.main_logo_url && (
                <img
                  src={branding.main_logo_url}
                  alt={branding.company_name}
                  className="brand-logo-img"
                  style={{ height: 28, width: "auto", objectFit: "contain" }}
                />
              )}
              <span style={{ fontWeight: 600, fontSize: 16, letterSpacing: "-0.03em" }}>
                {branding.company_name}
              </span>
            </Link>

            <nav className="nav-links" aria-label="Main navigation">
              {links.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-link ${active ? "active" : ""}`}
                    style={{ position: "relative" }}
                  >
                    {active && (
                      <motion.span
                        layoutId="header-active-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        style={{
                          position: "absolute",
                          inset: 0,
                          borderRadius: 9999,
                          background: "rgba(255,255,255,0.11)",
                          border: "1px solid rgba(255,255,255,0.12)",
                          zIndex: -1,
                        }}
                      />
                    )}
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="header-actions">
              {navigation?.cta_label && (
                <Link
                  href={navigation.cta_href || "/contact"}
                  className="btn btn-primary btn-sm desktop-cta"
                >
                  {navigation.cta_label}
                  <ArrowRight size={13} className="arrow-right" />
                </Link>
              )}
              <button
                type="button"
                className="mobile-menu-btn"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={open}
              >
                {open ? <X size={17} /> : <Menu size={17} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className={`mobile-drawer ${open ? "open" : ""}`} role="dialog" aria-label="Mobile menu">
        {links.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            style={{
              padding: "10px 6px",
              fontSize: 15,
              borderBottom: "1px solid var(--border)",
              color: pathname.startsWith(item.href) ? "var(--text)" : "var(--text-secondary)",
            }}
          >
            {item.label}
          </Link>
        ))}
        {navigation?.cta_label && (
          <Link
            href={navigation.cta_href || "/contact"}
            className="btn btn-primary"
            style={{ marginTop: 8 }}
          >
            {navigation.cta_label}
            <ArrowRight size={15} />
          </Link>
        )}
      </div>
    </>
  );
}
