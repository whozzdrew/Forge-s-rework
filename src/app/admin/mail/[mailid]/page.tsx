import { notFound, redirect } from "next/navigation";
import { AdminMailDetailClient } from "@/components/admin/AdminMailDetailClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/auth";
import {
  getDashboardStats,
  getMailCounts,
  getMailMessageById,
  getMailThread,
  updateMailMessage,
} from "@/lib/db";
import {
  isMailSendConfigured,
  MAILBOX_ADDRESS,
  MAILBOX_NAME,
} from "@/lib/mail";

export const dynamic = "force-dynamic";

export default async function AdminMailDetailPage({
  params,
}: {
  params: Promise<{ mailid: string }>;
}) {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  const { mailid } = await params;

  let message = await getMailMessageById(mailid);
  if (!message) {
    notFound();
  }

  if (!message.is_read) {
    message = (await updateMailMessage(message.id, { is_read: true })) || message;
  }

  const [stats, counts, thread] = await Promise.all([
    getDashboardStats(),
    getMailCounts(),
    getMailThread(message.thread_id || message.id),
  ]);

  return (
    <AdminShell
      userEmail={user.email}
      pendingContacts={stats.pendingContacts}
      unreadMail={counts.unread}
    >
      <AdminMailDetailClient
        mailbox={MAILBOX_ADDRESS}
        mailboxName={MAILBOX_NAME}
        sendConfigured={isMailSendConfigured()}
        initialMessage={message}
        initialThread={thread}
      />
    </AdminShell>
  );
}
