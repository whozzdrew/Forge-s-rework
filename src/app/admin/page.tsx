import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Plus } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { getDashboardStats } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");

  const stats = await getDashboardStats();

  const cards = [
    { label: "Total Projects", value: stats.totalProjects, href: "/admin/projects" },
    { label: "Published Projects", value: stats.publishedProjects, href: "/admin/projects" },
    { label: "In Development / Soon", value: stats.inDevProjects, href: "/admin/projects" },
    { label: "Agency Services", value: stats.totalServices, href: "/admin/services" },
    {
      label: "Contact Inquiries",
      value: stats.totalContacts,
      sub: stats.pendingContacts > 0 ? `${stats.pendingContacts} pending` : "All reviewed",
      href: "/admin/contacts",
    },
    { label: "Total Downloads", value: stats.totalDownloads, href: "/admin/projects" },
    { label: "Media Assets", value: stats.totalMedia, href: "/admin/media" },
  ];

  return (
    <AdminShell userEmail={user.email} pendingContacts={stats.pendingContacts}>
      <div className="admin-topbar">
        <div>
          <span className="eyebrow" style={{ marginBottom: 6 }}>
            Dashboard
          </span>
          <h1 className="h2" style={{ fontSize: "1.75rem" }}>
            Forge Operations Overview
          </h1>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/admin/projects/new" className="btn btn-primary btn-sm">
            <Plus size={15} />
            New Project
          </Link>
          <Link href="/admin/content" className="btn btn-secondary btn-sm">
            Edit Homepage
          </Link>
        </div>
      </div>

      {stats.isEphemeralVercel ? (
        <div
          className="alert alert-error"
          style={{ marginBottom: 22, lineHeight: 1.55 }}
        >
          <strong>Database not connected yet (running on temporary /tmp storage):</strong>{" "}
          Changes saved here will NOT persist across Vercel serverless instances until you connect{" "}
          <strong>Neon Postgres</strong> in Vercel → Storage → Create Database → Neon and{" "}
          <strong>Redeploy</strong>.
        </div>
      ) : (
        <div
          className="mono"
          style={{
            marginBottom: 18,
            fontSize: 12,
            color: "#30D158",
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "5px 12px",
            borderRadius: 999,
            background: "rgba(48, 209, 88, 0.1)",
            border: "1px solid rgba(48, 209, 88, 0.28)",
          }}
        >
          ● DATABASE: {stats.dbMode === "postgres" ? "NEON POSTGRES (PERSISTENT)" : "LOCAL SQLITE"}
        </div>
      )}

      <div className="grid-4" style={{ marginBottom: 32 }}>
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="surface-card" style={{ padding: 20 }}>
            <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em" }}>
              {c.label}
            </div>
            <div
              className="mono"
              style={{ fontSize: "1.85rem", fontWeight: 600, marginTop: 8, letterSpacing: "-0.03em" }}
            >
              {c.value}
            </div>
            {c.sub && (
              <div style={{ fontSize: 12, color: "var(--accent)", marginTop: 4 }}>{c.sub}</div>
            )}
          </Link>
        ))}
      </div>

      <div className="grid-2" style={{ gap: 24, alignItems: "start" }}>
        <div className="surface-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 className="h3">Recent Activity</h2>
            <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
              LIVE AUDIT LOG
            </span>
          </div>

          {stats.recentActivity.length === 0 ? (
            <p style={{ color: "var(--text-muted)", margin: 0 }}>No recent updates logged.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {stats.recentActivity.map((act) => (
                <div
                  key={act.id}
                  style={{
                    padding: "11px 0",
                    borderBottom: "1px solid var(--border)",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                    fontSize: 13.5,
                  }}
                >
                  <div>
                    <span style={{ color: "var(--text)" }}>{act.action}</span>{" "}
                    <span style={{ color: "var(--text-secondary)" }}>{act.entity_type}</span>{" "}
                    <strong style={{ fontWeight: 500 }}>{act.entity_name}</strong>
                  </div>
                  <span className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                    {new Date(act.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card">
          <h2 className="h3" style={{ marginBottom: 16 }}>
            Quick Management
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { title: "Manage Projects & Downloads", desc: "Create products, toggle status, upload release packages", href: "/admin/projects" },
              { title: "Manage Partners", desc: "Add, edit, or remove partners displayed on /partners", href: "/admin/partners" },
              { title: "Manage Agency Services & Pricing", desc: "Update offerings, inline pricing, features, and visibility", href: "/admin/services" },
              { title: "Manage Advertise & Sponsors", desc: "Edit sponsorship tiers, pricing, and active sponsors", href: "/admin/advertising" },
              { title: "Themes, Style Variants & Branding", desc: "Switch themes, layout styles, backgrounds, logos & statuses", href: "/admin/branding" },
              { title: "Review Client Inquiries", desc: "Read project briefs and track inquiry status", href: "/admin/contacts" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  padding: "12px 14px",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  background: "#0c0e12",
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{item.title}</div>
                  <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>{item.desc}</div>
                </div>
                <ArrowRight size={15} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
