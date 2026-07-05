import { Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listUsers } from "@/lib/users";
import type { UserRole, UserStatus } from "@/lib/validation/users";
import { CreateUserDialog, EditUserDialog } from "./user-dialogs";

const roleValues = ["ALL", "ADMIN", "USER"] as const;
const statusValues = [
  "ALL",
  "ACTIVE",
  "PENDING",
  "INACTIVE",
  "SUSPENDED",
] as const;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function UsersPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = (await searchParams) ?? {};
  const query = readParam(params.q);
  const role = parseRole(readParam(params.role));
  const status = parseStatus(readParam(params.status));
  const users = await listUsers({ query, role, status });

  return (
    <div className="space-y-4 pb-8">
      <div className="flex flex-col gap-3 border-b border-panel-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold">User Management</h1>
          <p className="text-sm text-muted">
            Create users and manage role/status access without deleting records.
          </p>
        </div>
        <CreateUserDialog />
      </div>

      <section className="rounded-sm border border-panel-border bg-white shadow-sm">
        <form
          className="grid gap-3 border-b border-panel-border p-4 md:grid-cols-[1fr_11rem_12rem_auto]"
          action="/dashboard/users"
        >
          <Input
            name="q"
            defaultValue={query}
            placeholder="Search name or email"
          />
          <select
            name="role"
            defaultValue={role}
            className="h-9 rounded-md border border-panel-border bg-white px-3 text-sm"
          >
            {roleValues.map((value) => (
              <option key={value} value={value}>
                {value === "ALL" ? "All Roles" : value}
              </option>
            ))}
          </select>
          <select
            name="status"
            defaultValue={status}
            className="h-9 rounded-md border border-panel-border bg-white px-3 text-sm"
          >
            {statusValues.map((value) => (
              <option key={value} value={value}>
                {value === "ALL" ? "All Statuses" : value}
              </option>
            ))}
          </select>
          <Button type="submit" variant="outline">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
        </form>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-semibold">{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Badge variant={user.role === "ADMIN" ? "admin" : "user"}>
                    {user.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={statusBadge(user.status)}>
                    {user.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted">
                  {formatDate(user.updatedAt)}
                </TableCell>
                <TableCell className="text-right">
                  <EditUserDialog user={user} />
                </TableCell>
              </TableRow>
            ))}
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted">
                  No users found.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function parseRole(value: string): UserRole | "ALL" {
  return roleValues.includes(value as (typeof roleValues)[number])
    ? (value as UserRole | "ALL")
    : "ALL";
}

function parseStatus(value: string): UserStatus | "ALL" {
  return statusValues.includes(value as (typeof statusValues)[number])
    ? (value as UserStatus | "ALL")
    : "ALL";
}

function statusBadge(status: UserStatus) {
  return status.toLowerCase() as
    | "active"
    | "pending"
    | "inactive"
    | "suspended";
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}
