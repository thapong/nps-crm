import { Badge } from "@/components/ui/badge";
import { requireSession } from "@/lib/auth";
import { ChangePasswordForm } from "./change-password-form";

export default async function ProfilePage() {
  const user = await requireSession();

  return (
    <div className="space-y-4 pb-8">
      <div className="border-b border-panel-border pb-4">
        <h1 className="text-xl font-semibold">Profile</h1>
        <p className="text-sm text-muted">
          Review your signed-in account details.
        </p>
      </div>

      <section className="max-w-2xl rounded-sm border border-panel-border bg-white shadow-sm">
        <div className="border-b border-panel-border p-4">
          <h2 className="text-sm font-semibold">Account</h2>
        </div>
        <dl className="divide-y divide-panel-border text-sm">
          <div className="grid gap-1 p-4 sm:grid-cols-3">
            <dt className="font-semibold text-muted">Name</dt>
            <dd className="sm:col-span-2">{user.name}</dd>
          </div>
          <div className="grid gap-1 p-4 sm:grid-cols-3">
            <dt className="font-semibold text-muted">Email</dt>
            <dd className="sm:col-span-2">{user.email}</dd>
          </div>
          <div className="grid gap-1 p-4 sm:grid-cols-3">
            <dt className="font-semibold text-muted">Role</dt>
            <dd className="sm:col-span-2">
              <Badge variant={user.role === "ADMIN" ? "admin" : "user"}>
                {user.role}
              </Badge>
            </dd>
          </div>
          <div className="grid gap-1 p-4 sm:grid-cols-3">
            <dt className="font-semibold text-muted">Status</dt>
            <dd className="sm:col-span-2">
              <Badge variant={user.status.toLowerCase() as "active"}>
                {user.status}
              </Badge>
            </dd>
          </div>
        </dl>
      </section>

      <section className="max-w-2xl rounded-sm border border-panel-border bg-white shadow-sm">
        <div className="border-b border-panel-border p-4">
          <h2 className="text-sm font-semibold">Change Password</h2>
          <p className="mt-1 text-xs text-muted">
            Enter your old password to verify your identity before saving a new
            password.
          </p>
        </div>
        <div className="p-4">
          <ChangePasswordForm />
        </div>
      </section>
    </div>
  );
}
