import { redirect } from "next/navigation";
import { AdminMailClient } from "@/components/admin/AdminMailClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/auth";
import {
  getDashboardStats,
  getMailCounts,
  getMailMessages,
  getSiteBundle,
} from "@/lib/db";
import {
  isMailSendConfigured,
  isMailWebhookConfigured,
  MAILBOX_ADDRESS,
  MAILBOX_NAME,
} from "@/lib/mail";

export const dynamic = "force-dynamic";

export default async function AdminMailPage() {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  const [stats, counts, messages, bundle] = await Promise.all([
    getDashboardStats(),
    getMailCounts(),
    getMailMessages({ folder: "inbox" }),
    getSiteBundle(),
  ]);

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    bundle.seo.canonical_base_url ||
    "https://forgeapi.org";

  return (
    <AdminShell
      userEmail={user.email}
      pendingContacts={stats.pendingContacts}
      unreadMail={counts.unread}
    >
      <AdminMailClient
        mailbox={MAILBOX_ADDRESS}
        mailboxName={MAILBOX_NAME}
        siteUrl={siteUrl}
        sendConfigured={isMailSendConfigured()}
        webhookConfigured={isMailWebhookConfigured()}
        initialFolder="inbox"
        initialCounts={counts}
        initialMessages={messages}
      />
    </AdminShell>
  );
}
