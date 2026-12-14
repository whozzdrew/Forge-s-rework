import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDashboardStats } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProjectEditorClient } from "@/components/admin/ProjectEditorClient";

export const dynamic = "force-dynamic";

export default async function AdminNewProjectPage() {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  const stats = await getDashboardStats();

  return (
    <AdminShell userEmail={user.email} pendingContacts={stats.pendingContacts}>
      <ProjectEditorClient isNew />
    </AdminShell>
  );
}
