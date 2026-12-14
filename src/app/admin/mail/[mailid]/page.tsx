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
  updateMailMessageContent,
} from "@/lib/db";
import {
  fetchResendReceivedEmail,
  isMailSendConfigured,
  MAILBOX_ADDRESS,
  MAILBOX_NAME,
  makeSnippet,
  sanitizeMailHtml,
  stripHtml,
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

  // Auto-fetch missing body from Resend Receiving API if webhook arrived before key/indexing was ready
  if (
    message.direction === "inbound" &&
    !message.body_text.trim() &&
    !message.body_html.trim() &&
    message.provider_id &&
    message.provider_id !== "webhook" &&
    message.provider_id !== "system-seed"
  ) {
    const fetched = await fetchResendReceivedEmail(message.provider_id);
    if (fetched.ok && fetched.data) {
      const safeHtml = sanitizeMailHtml(String(fetched.data.html || ""));
      const finalText = String(fetched.data.text || "").trim() || stripHtml(safeHtml);
      const snippet = makeSnippet(finalText, safeHtml);
      message =
        (await updateMailMessageContent(message.id, {
          body_text: finalText,
          body_html: safeHtml,
          snippet,
          error_message: "",
        })) || message;
    } else if (fetched.error) {
      message =
        (await updateMailMessageContent(message.id, {
          body_text: "",
          body_html: "",
          snippet: message.snippet,
          error_message: fetched.error,
        })) || message;
    }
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
