import { AdminShell } from "@/components/admin/AdminShell";
import { countNewInquiries } from "@/lib/admin/data";

export const instant = false;

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const newInquiryCount = await countNewInquiries();
  return (
    <AdminShell newInquiryCount={newInquiryCount}>{children}</AdminShell>
  );
}
