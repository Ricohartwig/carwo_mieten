import { AdminShell } from "@/components/admin/AdminShell";
import {
  countNewInquiries,
  countNewInternalFeedback,
} from "@/lib/admin/data";

export const instant = false;

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [newInquiryCount, newFeedbackCount] = await Promise.all([
    countNewInquiries(),
    countNewInternalFeedback(),
  ]);
  return (
    <AdminShell
      newInquiryCount={newInquiryCount}
      newFeedbackCount={newFeedbackCount}
    >
      {children}
    </AdminShell>
  );
}
