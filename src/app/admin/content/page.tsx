import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDashboardStats, getSiteBundle } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentManagerClient } from "@/components/admin/ContentManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  const { homepage, navigation, footer } = await getSiteBundle();
  const stats = await getDashboardStats();

  return (
    <AdminShell userEmail={user.email} pendingContacts={stats.pendingContacts}>
      <ContentManagerClient
        initialHomepage={homepage}
        initialNavigation={navigation}
        initialFooter={footer}
      />
    </AdminShell>
  );
}
