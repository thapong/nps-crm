import { AdminShell } from "@/components/admin/admin-shell";
import { requireSession } from "@/lib/auth";
import { logoutAction } from "./actions";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireSession();

  return (
    <AdminShell user={user} logoutAction={logoutAction}>
      {children}
    </AdminShell>
  );
}
