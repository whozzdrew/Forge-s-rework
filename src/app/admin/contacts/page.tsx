import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getContacts, getDashboardStats } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContactsManagerClient } from "@/components/admin/ContactsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminContactsPage() {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  const contacts = await getContacts();
  const stats = await getDashboardStats();

  return (
    <AdminShell userEmail={user.email} pendingContacts={stats.pendingContacts}>
      <ContactsManagerClient initialContacts={contacts} />
    </AdminShell>
  );
}
