import { AdminShell } from "@/components/admin/AdminShell";

export const instant = false;

export default function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}
