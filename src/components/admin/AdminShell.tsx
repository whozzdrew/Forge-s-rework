"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  Handshake,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Palette,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/mail", label: "Mail", icon: Mail },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/services", label: "Services & Pricing", icon: Briefcase },
  { href: "/admin/advertising", label: "Advertise & Sponsors", icon: Megaphone },
  { href: "/admin/partners", label: "Partners", icon: Handshake },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
  { href: "/admin/content", label: "Site Content", icon: FileText },
  { href: "/admin/branding", label: "Themes & Branding", icon: Palette },
  { href: "/admin/contacts", label: "Inquiries", icon: Inbox },
  { href: "/admin/seo", label: "SEO & LLMs", icon: Globe },
];

export function AdminShell({
  userEmail,
  pendingContacts = 0,
  unreadMail = 0,
  children,
}: {
  userEmail: string;
  pendingContacts?: number;
  unreadMail?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div style={{ padding: "4px 8px" }}>
          <Link href="/admin" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img
              src="/api/media/forge-official-logo"
              alt="Forge"
              style={{ height: 26, width: "auto", objectFit: "contain" }}
            />
            <div>
              <div style={{ fontWeight: 600, fontSize: 14.5, letterSpacing: "-0.02em" }}>
                Forge CMS
              </div>
              <div className="mono" style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
                ADMIN CONSOLE
              </div>
            </div>
          </Link>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-nav-link ${active ? "active" : ""}`}
              >
                <Icon size={16} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.href === "/admin/mail" && unreadMail > 0 && (
                  <span
                    className="mono"
                    style={{
                      fontSize: 11,
                      padding: "1px 6px",
                      borderRadius: 4,
                      background: "rgba(48, 209, 88, 0.2)",
                      color: "#30D158",
                    }}
                  >
                    {unreadMail}
                  </span>
                )}
                {item.href === "/admin/contacts" && pendingContacts > 0 && (
                  <span
                    className="mono"
                    style={{
                      fontSize: 11,
                      padding: "1px 6px",
                      borderRadius: 4,
                      background: "rgba(255, 255, 255, 0.14)",
                      color: "#f5f5f7",
                    }}
                  >
                    {pendingContacts}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div
          style={{
            marginTop: "auto",
            paddingTop: 16,
            borderTop: "1px solid var(--border)",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div
            className="mono"
            style={{
              fontSize: 11,
              color: "var(--text-muted)",
              padding: "0 8px",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
            title={userEmail}
          >
            {userEmail}
          </div>
          <Link href="/" target="_blank" className="admin-nav-link">
            <ExternalLink size={15} />
            View Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="admin-nav-link"
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              width: "100%",
              textAlign: "left",
            }}
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="admin-main page-enter">{children}</main>
    </div>
  );
}
