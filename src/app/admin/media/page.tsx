import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDashboardStats, getMediaAssets } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { MediaManagerClient } from "@/components/admin/MediaManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  const media = await getMediaAssets();
  const stats = await getDashboardStats();

  return (
    <AdminShell userEmail={user.email} pendingContacts={stats.pendingContacts}>
      <MediaManagerClient initialMedia={media} />
    </AdminShell>
  );
}
