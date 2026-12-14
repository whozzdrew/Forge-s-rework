import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDashboardStats, getProjectById } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProjectEditorClient } from "@/components/admin/ProjectEditorClient";

export const dynamic = "force-dynamic";

export default async function AdminEditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");

  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) notFound();

  const stats = await getDashboardStats();
  return (
    <AdminShell userEmail={user.email} pendingContacts={stats.pendingContacts}>
      <ProjectEditorClient initialProject={project} />
    </AdminShell>
  );
}
