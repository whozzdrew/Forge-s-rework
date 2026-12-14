import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDashboardStats, getSiteBundle } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { SEOManagerClient } from "@/components/admin/SEOManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminSEOPage() {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  const { seo } = await getSiteBundle();
  const stats = await getDashboardStats();

  return (
    <AdminShell userEmail={user.email} pendingContacts={stats.pendingContacts}>
      <SEOManagerClient initialSeo={seo} />
    </AdminShell>
  );
}
