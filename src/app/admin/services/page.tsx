import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDashboardStats, getServices } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { ServicesManagerClient } from "@/components/admin/ServicesManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  const services = await getServices(false);
  const stats = await getDashboardStats();

  return (
    <AdminShell userEmail={user.email} pendingContacts={stats.pendingContacts}>
      <ServicesManagerClient initialServices={services} />
    </AdminShell>
  );
}
