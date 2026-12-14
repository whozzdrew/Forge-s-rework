import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDashboardStats, getSiteBundle } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { BrandingManagerClient } from "@/components/admin/BrandingManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminBrandingPage() {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  const { branding, statuses } = await getSiteBundle();
  const stats = await getDashboardStats();

  return (
    <AdminShell userEmail={user.email} pendingContacts={stats.pendingContacts}>
      <BrandingManagerClient initialBranding={branding} initialStatuses={statuses} />
    </AdminShell>
  );
}
