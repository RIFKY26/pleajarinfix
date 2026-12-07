import { AppShell } from "@/components/app-shell";
import { RoleGuard } from "@/components/role-guard";

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard role="parent">
      <AppShell>{children}</AppShell>
    </RoleGuard>
  );
}
