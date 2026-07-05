import { AlertTriangle, CheckCircle2, Clock3, Users } from "lucide-react";
import { getUserStats } from "@/lib/users";
import { requireSession } from "@/lib/auth";

const tileStyles = [
  {
    label: "Total Users",
    key: "total",
    color: "bg-tile-blue",
    icon: Users,
  },
  {
    label: "Active",
    key: "active",
    color: "bg-tile-cyan",
    icon: CheckCircle2,
  },
  {
    label: "Pending",
    key: "pending",
    color: "bg-tile-yellow",
    icon: Clock3,
  },
  {
    label: "Suspended",
    key: "suspended",
    color: "bg-tile-purple",
    icon: AlertTriangle,
  },
] as const;

export default async function DashboardPage() {
  const user = await requireSession();
  const stats =
    user.role === "ADMIN"
      ? await getUserStats()
      : {
          total: 1,
          active: user.status === "ACTIVE" ? 1 : 0,
          pending: 0,
          inactive: 0,
          suspended: 0,
        };

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between border-b border-panel-border pb-4">
        <div>
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted">
            Welcome back, {user.name}. Manage starter app access from here.
          </p>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {tileStyles.map((tile) => {
          const Icon = tile.icon;
          return (
            <div
              key={tile.key}
              className={`${tile.color} relative min-h-28 overflow-hidden rounded-sm p-4 text-white shadow-sm`}
            >
              <div className="text-3xl font-bold">{stats[tile.key]}</div>
              <div className="mt-5 text-sm font-medium">{tile.label}</div>
              <Icon className="absolute bottom-3 right-4 h-16 w-16 opacity-20" />
            </div>
          );
        })}
      </section>

      <section className="grid gap-4 lg:grid-cols-[18rem_1fr]">
        <div className="space-y-4">
          <div className="rounded-sm border border-panel-border bg-white p-4 shadow-sm">
            <h2 className="text-sm font-semibold">Current User</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Role</dt>
                <dd className="font-semibold">{user.role}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Status</dt>
                <dd className="font-semibold">{user.status}</dd>
              </div>
            </dl>
          </div>
          <div className="rounded-sm border border-panel-border bg-white p-4 shadow-sm">
            <h2 className="text-sm font-semibold">Quick Start</h2>
            <p className="mt-2 text-sm text-muted">
              Configure MySQL, seed the first Admin, then adapt this starter for
              your next project.
            </p>
          </div>
        </div>

        <div className="rounded-sm border border-panel-border bg-white shadow-sm">
          <div className="border-b border-panel-border p-4">
            <h2 className="text-sm font-semibold">Access Summary</h2>
            <p className="text-xs text-muted">
              Account statuses control whether users can sign in.
            </p>
          </div>
          <div className="grid gap-0 md:grid-cols-4">
            <SummaryItem label="Active" value={stats.active} />
            <SummaryItem label="Pending" value={stats.pending} />
            <SummaryItem label="Inactive" value={stats.inactive} />
            <SummaryItem label="Suspended" value={stats.suspended} />
          </div>
        </div>
      </section>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: number }) {
  return (
    <div className="border-b border-panel-border p-4 md:border-b-0 md:border-r last:md:border-r-0">
      <div className="text-xs font-semibold uppercase text-muted">{label}</div>
      <div className="mt-2 text-2xl font-bold">{value}</div>
    </div>
  );
}
