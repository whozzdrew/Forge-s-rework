import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDashboardStats, getSiteBundle } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { PartnersManagerClient } from "@/components/admin/PartnersManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminPartnersPage() {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  const { partners } = getSiteBundle();
  const stats = getDashboardStats();

  return (
    <AdminShell userEmail={user.email} pendingContacts={stats.pendingContacts}>
      <PartnersManagerClient initialPartners={partners} />
    </AdminShell>
  );
}
