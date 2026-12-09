import { VersionHistoryList } from "@/components/admin/VersionHistoryList";
import { CURRENT_APP_VERSION } from "@/lib/admin/version-history";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Versionsverlauf",
};

export const instant = false;

export default function AdminVersionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Versionsverlauf
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Kurze, nummerierte Änderungshistorie (SemVer). Stand {CURRENT_APP_VERSION}.
        </p>
      </div>

      <VersionHistoryList />
    </div>
  );
}
