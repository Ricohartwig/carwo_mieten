import { AdminShell } from "@/components/admin/AdminShell";
import {
  countNewInquiries,
  countNewInternalFeedback,
  listVehicles,
} from "@/lib/admin/data";
import { overdueInspections } from "@/lib/admin/vehicle-inspections";
import { Suspense } from "react";

export const instant = false;

async function AdminShellWithBadges({
  children,
}: {
  children: React.ReactNode;
}) {
  const [newInquiryCount, newFeedbackCount, vehicles] = await Promise.all([
    countNewInquiries(),
    countNewInternalFeedback(),
    listVehicles(),
  ]);
  return (
    <AdminShell
      newInquiryCount={newInquiryCount}
      newFeedbackCount={newFeedbackCount}
      overdueInspections={overdueInspections(vehicles)}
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
