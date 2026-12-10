import { AdminShell } from "@/components/admin/AdminShell";
import {
  countNewInquiries,
  countNewInternalFeedback,
} from "@/lib/admin/data";
import { Suspense } from "react";

export const instant = false;

async function AdminShellWithBadges({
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

export default function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <AdminShell newInquiryCount={0} newFeedbackCount={0}>
          {children}
        </AdminShell>
      }
    >
      <AdminShellWithBadges>{children}</AdminShellWithBadges>
    </Suspense>
  );
}
