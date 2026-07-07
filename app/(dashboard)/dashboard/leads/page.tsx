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
import { listLeads, type LeadListDTO } from "@/lib/leads";
import type {
  LeadListFiltersInput,
  LeadStatus,
} from "@/lib/validation/leads";
import { DeleteLeadButton } from "./delete-lead-button";
import {
  CreateLeadDialog,
  EditLeadDialog,
  type LeadAssigneeOption,
} from "./lead-dialogs";
import { LeadFilters } from "./lead-filters";

const leadStatusValues = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "LOST",
  "CONVERTED",
] as const satisfies readonly LeadStatus[];

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function LeadsPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const session = await requireSession();
  const params = (await searchParams) ?? {};
  const filters = readFilters(params);
  const leads = await listLeads(session, filters);
  const assigneeOptions = buildAssigneeOptions(leads, session);
  const totals = buildLeadTotals(leads);

  return (
    <div className="space-y-4 pb-8">
      <div className="flex flex-col gap-3 border-b border-panel-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold">Leads</h1>
          <p className="text-sm text-muted">
            Track the pipeline, keep assignments current, and move records
            without losing the admin chrome.
          </p>
        </div>
        <CreateLeadDialog
          assigneeOptions={assigneeOptions}
          defaultAssigneeId={session.id}
        >
          <Button type="button">
            <Plus className="h-4 w-4" />
            Create Lead
          </Button>
        </CreateLeadDialog>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile label="Total leads" value={totals.total} tone="total" />
        <KpiTile label="New" value={totals.new} tone="new" />
        <KpiTile label="Contacted" value={totals.contacted} tone="contacted" />
        <KpiTile label="Qualified" value={totals.qualified} tone="qualified" />
      </section>

      <LeadFilters filters={filters} assigneeOptions={assigneeOptions} />

      <section className="rounded-sm border border-panel-border bg-white shadow-sm">
        <Table className="min-w-[76rem]">
          <TableHeader>
            <TableRow>
              <TableHead>Lead #</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Assignee</TableHead>
              <TableHead className="text-right">Value</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.map((lead) => (
              <LeadRow
                key={lead.id}
                lead={lead}
                assigneeOptions={assigneeOptions}
              />
            ))}
            {leads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="py-10 text-center text-muted">
                  No leads found.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}

function LeadRow({
  lead,
  assigneeOptions,
}: {
  lead: LeadListDTO;
  assigneeOptions: LeadAssigneeOption[];
}) {
  return (
    <TableRow>
      <TableCell className="font-semibold">{lead.id}</TableCell>
      <TableCell>
        <div className="space-y-0.5">
          <div className="font-medium">{lead.companyName}</div>
          {lead.address || lead.city || lead.province ? (
            <div className="max-w-[16rem] truncate text-xs text-muted">
              {[lead.address, lead.city, lead.province]
                .filter(Boolean)
                .join(", ")}
            </div>
          ) : null}
        </div>
      </TableCell>
      <TableCell>
        <div className="space-y-0.5">
          <div className="font-medium">{lead.contactName}</div>
          <div className="text-xs text-muted">{lead.contactPhone}</div>
          <div className="max-w-[18rem] truncate text-xs text-muted">
            {lead.contactEmail}
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Badge className={statusBadgeClass(lead.status)}>{lead.status}</Badge>
      </TableCell>
      <TableCell className="text-muted">{lead.source ?? "-"}</TableCell>
      <TableCell>
        <div className="space-y-0.5">
          <div className="font-medium">
            {lead.assignee?.name ?? "Unassigned"}
          </div>
          {lead.assignee?.email ? (
            <div className="max-w-[14rem] truncate text-xs text-muted">
              {lead.assignee.email}
            </div>
          ) : null}
        </div>
      </TableCell>
      <TableCell className="text-right font-medium">
        {formatLeadValue(lead.estimatedValue)}
      </TableCell>
      <TableCell className="text-muted">{formatDate(lead.updatedAt)}</TableCell>
      <TableCell className="text-right">
        <div className="flex items-center justify-end gap-1.5">
          <Button asChild variant="ghost" size="sm">
            <Link href={`/dashboard/leads/${lead.id}`}>
              <Eye className="h-4 w-4" />
              View
            </Link>
          </Button>
          <EditLeadDialog lead={lead} assigneeOptions={assigneeOptions} />
          <DeleteLeadButton leadId={lead.id} leadLabel={lead.companyName} />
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
  tone: "total" | "new" | "contacted" | "qualified";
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

function buildLeadTotals(leads: LeadListDTO[]) {
  return leads.reduce(
    (acc, lead) => {
      acc.total += 1;

      if (lead.status === "NEW") acc.new += 1;
      if (lead.status === "CONTACTED") acc.contacted += 1;
      if (lead.status === "QUALIFIED") acc.qualified += 1;

      return acc;
    },
    {
      total: 0,
      new: 0,
      contacted: 0,
      qualified: 0,
    },
  );
}

function buildAssigneeOptions(
  leads: LeadListDTO[],
  session: CurrentUser,
) {
  const options = new Map<string, LeadAssigneeOption>();

  options.set(session.id, {
    id: session.id,
    name: session.name,
    email: session.email,
  });

  for (const lead of leads) {
    if (!lead.assignee) continue;

    options.set(lead.assignee.id, lead.assignee);
  }

  return Array.from(options.values()).sort((left, right) =>
    left.name.localeCompare(right.name),
  );
}

function readFilters(params: Record<string, string | string[] | undefined>) {
  const search = trimParam(readParam(params.search) || readParam(params.q));
  const status = parseLeadStatus(readParam(params.status));
  const source = trimParam(readParam(params.source));
  const assigneeId = normalizeSelectValue(readParam(params.assigneeId));
  const from = parseDateParam(readParam(params.from));
  const to = parseDateParam(readParam(params.to));

  return {
    search,
    status,
    source,
    assigneeId,
    from,
    to,
  } satisfies LeadListFiltersInput;
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function trimParam(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeSelectValue(value: string) {
  const trimmed = value.trim();
  return trimmed && trimmed !== "ALL" ? trimmed : undefined;
}

function parseLeadStatus(value: string): LeadStatus | undefined {
  const normalized = value.trim().toUpperCase();

  return leadStatusValues.includes(normalized as (typeof leadStatusValues)[number])
    ? (normalized as LeadStatus)
    : undefined;
}

function parseDateParam(value: string) {
  const trimmed = value.trim();

  if (!trimmed) return undefined;

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function statusBadgeClass(status: LeadStatus) {
  switch (status) {
    case "NEW":
      return "bg-status-pending/10 text-status-pending";
    case "CONTACTED":
      return "bg-tile-blue/10 text-tile-blue";
    case "QUALIFIED":
      return "bg-status-active/10 text-status-active";
    case "LOST":
      return "bg-destructive/10 text-destructive";
    case "CONVERTED":
      return "bg-admin-orange/10 text-admin-orange";
  }
}

function kpiToneClass(tone: "total" | "new" | "contacted" | "qualified") {
  switch (tone) {
    case "total":
      return "h-3 w-3 rounded-full bg-admin-orange";
    case "new":
      return "h-3 w-3 rounded-full bg-status-pending";
    case "contacted":
      return "h-3 w-3 rounded-full bg-tile-blue";
    case "qualified":
      return "h-3 w-3 rounded-full bg-status-active";
  }
}

function formatLeadValue(value: number | null) {
  if (value === null) return "-";

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}
