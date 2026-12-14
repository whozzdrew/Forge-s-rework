import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDashboardStats, getProjects, getSiteBundle } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProjectsManagerClient } from "@/components/admin/ProjectsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");

  const projects = await getProjects({ includeDownloads: true });
  const { statuses } = await getSiteBundle();
  const stats = await getDashboardStats();

  return (
    <AdminShell userEmail={user.email} pendingContacts={stats.pendingContacts}>
      <ProjectsManagerClient initialProjects={projects} customStatuses={statuses} />
    </AdminShell>
  );
}
