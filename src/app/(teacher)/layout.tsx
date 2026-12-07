import { AppShell } from "@/components/app-shell";
import { RoleGuard } from "@/components/role-guard";

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard role="teacher">
      <AppShell>{children}</AppShell>
    </RoleGuard>
  );
}
