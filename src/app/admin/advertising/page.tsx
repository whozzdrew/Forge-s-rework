import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDashboardStats, getSiteBundle } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdvertisingManagerClient } from "@/components/admin/AdvertisingManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminAdvertisingPage() {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  const { advertising } = await getSiteBundle();
  const stats = await getDashboardStats();

  return (
    <AdminShell userEmail={user.email} pendingContacts={stats.pendingContacts}>
      <AdvertisingManagerClient initialAdvertising={advertising} />
    </AdminShell>
  );
}
