import Link from "next/link";
import { Filter, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { LeadListFiltersInput } from "@/lib/validation/leads";
import type { LeadAssigneeOption } from "./lead-dialogs";

const leadStatusValues = [
  "ALL",
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "LOST",
  "CONVERTED",
] as const;

export function LeadFilters({
  filters,
  assigneeOptions,
}: {
  filters: LeadListFiltersInput;
  assigneeOptions: LeadAssigneeOption[];
}) {
  const hasFilters = Boolean(
    filters.search ||
      filters.status ||
      filters.source ||
      filters.assigneeId ||
      filters.from ||
      filters.to,
  );

  return (
    <section className="rounded-sm border border-panel-border bg-white shadow-sm">
      <form
        className="grid gap-3 border-b border-panel-border p-4 xl:grid-cols-[minmax(0,1.4fr)_10rem_11rem_12rem_10rem_10rem_auto]"
        action="/dashboard/leads"
        method="get"
      >
        <Input
          name="search"
          defaultValue={filters.search ?? ""}
          placeholder="Search company, contact, phone, email"
        />
        <select
          name="status"
          defaultValue={filters.status ?? "ALL"}
          className="h-9 rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {leadStatusValues.map((status) => (
            <option key={status} value={status}>
              {status === "ALL" ? "All Statuses" : formatStatusLabel(status)}
            </option>
          ))}
        </select>
        <Input
          name="source"
          defaultValue={filters.source ?? ""}
          placeholder="Source"
        />
        <select
          name="assigneeId"
          defaultValue={filters.assigneeId ?? "ALL"}
          className="h-9 rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="ALL">All assignees</option>
          {assigneeOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
        <Input
          name="from"
          type="date"
          defaultValue={formatDateForInput(filters.from)}
        />
        <Input
          name="to"
          type="date"
          defaultValue={formatDateForInput(filters.to)}
        />
        <div className="flex items-center gap-2">
          <Button type="submit" variant="outline" className="w-full xl:w-auto">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
          {hasFilters ? (
            <Button asChild variant="ghost" className="w-full xl:w-auto">
              <Link href="/dashboard/leads">
                <RotateCcw className="h-4 w-4" />
                Clear
              </Link>
            </Button>
          ) : null}
        </div>
      </form>
    </section>
  );
}

function formatDateForInput(value?: Date) {
  return value ? value.toISOString().slice(0, 10) : "";
}

function formatStatusLabel(status: "NEW" | "CONTACTED" | "QUALIFIED" | "LOST" | "CONVERTED") {
  switch (status) {
    case "NEW":
      return "New";
    case "CONTACTED":
      return "Contacted";
    case "QUALIFIED":
      return "Qualified";
    case "LOST":
      return "Lost";
    case "CONVERTED":
      return "Converted";
  }
}
