import Link from "next/link";
import { Eye, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireSession, type CurrentUser } from "@/lib/auth";
import { listCustomers, type CustomerListDTO } from "@/lib/customers";
import { customerListFiltersSchema, type CustomerListFiltersInput } from "@/lib/validation/customers";
import { DeleteCustomerButton } from "./delete-customer-button";
import {
  CreateCustomerDialog,
  EditCustomerDialog,
  type CustomerAssigneeOption,
} from "./customer-dialogs";
import { CustomerFilters } from "./customer-filters";

const customerStatusValues = [
  "ACTIVE",
  "INACTIVE",
  "HOLD",
  "BLACKLIST",
] as const;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function CustomersPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const session = await requireSession();
  const params = (await searchParams) ?? {};
  const filters = readFilters(params);
  const customers = await listCustomers(session, filters);
  const assigneeOptions = buildAssigneeOptions(customers, session);
  const totals = buildCustomerTotals(customers);

  return (
    <div className="space-y-4 pb-8">
      <div className="flex flex-col gap-3 border-b border-panel-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold">Customers</h1>
          <p className="text-sm text-muted">
            Keep quotation-ready customer records, contacts, and delivery
            locations together in one place.
          </p>
        </div>
        <CreateCustomerDialog
          assigneeOptions={assigneeOptions}
          defaultAssigneeId={session.id}
        >
          <Button type="button">
            <Plus className="h-4 w-4" />
            Create Customer
          </Button>
        </CreateCustomerDialog>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile label="Total customers" value={totals.total} tone="total" />
        <KpiTile label="Active" value={totals.active} tone="active" />
        <KpiTile label="Hold" value={totals.hold} tone="hold" />
        <KpiTile label="Blacklisted" value={totals.blacklisted} tone="blacklisted" />
      </section>

      <CustomerFilters filters={filters} assigneeOptions={assigneeOptions} />

      <section className="rounded-sm border border-panel-border bg-white shadow-sm">
        <Table className="min-w-[92rem]">
          <TableHeader>
            <TableRow>
              <TableHead>Customer #</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Primary Contact</TableHead>
              <TableHead>Tax / Branch</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Payment Terms</TableHead>
              <TableHead>Assignee</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((customer) => (
              <CustomerRow
                key={customer.id}
                customer={customer}
                assigneeOptions={assigneeOptions}
              />
            ))}
            {customers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="py-10 text-center text-muted">
                  No customers found.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}

function CustomerRow({
  customer,
  assigneeOptions,
}: {
  customer: CustomerListDTO;
  assigneeOptions: CustomerAssigneeOption[];
}) {
  return (
    <TableRow>
      <TableCell className="font-semibold">{customer.id}</TableCell>
      <TableCell>
        <div className="space-y-0.5">
          <div className="font-medium">{customer.companyName}</div>
          {customer.billingAddress ? (
            <div className="max-w-[16rem] truncate text-xs text-muted">
              {customer.billingAddress}
            </div>
          ) : null}
        </div>
      </TableCell>
      <TableCell>
        <div className="space-y-0.5">
          <div className="font-medium">
            {customer.primaryContact?.name ?? "-"}
          </div>
          {customer.primaryContact?.phone ? (
            <div className="text-xs text-muted">
              {customer.primaryContact.phone}
            </div>
          ) : null}
          {customer.primaryContact?.email ? (
            <div className="max-w-[18rem] truncate text-xs text-muted">
              {customer.primaryContact.email}
            </div>
          ) : null}
        </div>
      </TableCell>
      <TableCell>
        <div className="space-y-0.5">
          <div className="font-medium">{customer.taxId ?? "-"}</div>
          <div className="text-xs text-muted">
            {formatBranchSummary(customer)}
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Badge className={statusBadgeClass(customer.status)}>
          {customer.status}
        </Badge>
      </TableCell>
      <TableCell>
        <div className="space-y-0.5">
          <div className="font-medium">{customer.paymentTerms ?? "-"}</div>
          <div className="text-xs text-muted">
            {customer.currency} · {customer.vatMode}
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="space-y-0.5">
          <div className="font-medium">
            {customer.assignee?.name ?? "Unassigned"}
          </div>
          {customer.assignee?.email ? (
            <div className="max-w-[14rem] truncate text-xs text-muted">
              {customer.assignee.email}
            </div>
          ) : null}
        </div>
      </TableCell>
      <TableCell className="text-muted">{formatDate(customer.updatedAt)}</TableCell>
      <TableCell className="text-right">
        <div className="flex items-center justify-end gap-1.5">
          <Button asChild variant="ghost" size="sm">
            <Link href={`/dashboard/customers/${customer.id}`}>
              <Eye className="h-4 w-4" />
              View
            </Link>
          </Button>
          <EditCustomerDialog customer={customer} assigneeOptions={assigneeOptions} />
          <DeleteCustomerButton
            customerId={customer.id}
            customerLabel={customer.companyName}
          />
        </div>
      </TableCell>
    </TableRow>
  );
}

function KpiTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "total" | "active" | "hold" | "blacklisted";
}) {
  return (
    <div className="border border-panel-border bg-white px-4 py-3 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {label}
          </p>
          <p className="mt-2 text-2xl font-semibold">{value}</p>
        </div>
        <div className={kpiToneClass(tone)} />
      </div>
    </div>
  );
}

function buildCustomerTotals(customers: CustomerListDTO[]) {
  return customers.reduce(
    (acc, customer) => {
      acc.total += 1;

      if (customer.status === "ACTIVE") acc.active += 1;
      if (customer.status === "HOLD") acc.hold += 1;
      if (customer.status === "BLACKLIST") acc.blacklisted += 1;

      return acc;
    },
    {
      total: 0,
      active: 0,
      hold: 0,
      blacklisted: 0,
    },
  );
}

function buildAssigneeOptions(
  customers: CustomerListDTO[],
  session: CurrentUser,
) {
  const options = new Map<string, CustomerAssigneeOption>();

  options.set(session.id, {
    id: session.id,
    name: session.name,
    email: session.email,
  });

  for (const customer of customers) {
    if (!customer.assignee) continue;

    options.set(customer.assignee.id, customer.assignee);
  }

  return Array.from(options.values()).sort((left, right) =>
    left.name.localeCompare(right.name),
  );
}

function readFilters(params: Record<string, string | string[] | undefined>) {
  const raw = {
    search: readParam(params.search),
    status: normalizeSelectValue(readParam(params.status)),
    customerType: normalizeSelectValue(readParam(params.customerType)),
    source: readParam(params.source),
    assigneeId: normalizeSelectValue(readParam(params.assigneeId)),
  };

  const parsed = customerListFiltersSchema.safeParse(raw);
  return parsed.success ? parsed.data : {};
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function normalizeSelectValue(value: string) {
  const trimmed = value.trim();
  return trimmed && trimmed !== "ALL" ? trimmed : "";
}

function statusBadgeClass(status: CustomerListDTO["status"]) {
  switch (status) {
    case "ACTIVE":
      return "bg-status-active/10 text-status-active";
    case "INACTIVE":
      return "bg-muted/10 text-muted";
    case "HOLD":
      return "bg-admin-orange/10 text-admin-orange";
    case "BLACKLIST":
      return "bg-destructive/10 text-destructive";
  }
}

function kpiToneClass(tone: "total" | "active" | "hold" | "blacklisted") {
  switch (tone) {
    case "total":
      return "h-3 w-3 rounded-full bg-admin-orange";
    case "active":
      return "h-3 w-3 rounded-full bg-status-active";
    case "hold":
      return "h-3 w-3 rounded-full bg-admin-orange";
    case "blacklisted":
      return "h-3 w-3 rounded-full bg-destructive";
  }
}

function formatBranchSummary(customer: CustomerListDTO) {
  const branchParts = [customer.branchType, customer.branchName, customer.branchCode]
    .filter(Boolean)
    .join(" · ");

  return branchParts || "No branch details";
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}
