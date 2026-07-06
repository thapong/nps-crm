import Link from "next/link";
import { Filter, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CustomerListFiltersInput } from "@/lib/validation/customers";
import type { CustomerAssigneeOption } from "./customer-dialogs";

const customerStatusValues = [
  "ALL",
  "ACTIVE",
  "INACTIVE",
  "HOLD",
  "BLACKLIST",
] as const;

const customerTypeValues = [
  "ALL",
  "COMPANY",
  "INDIVIDUAL",
  "GOVERNMENT",
] as const;

export function CustomerFilters({
  filters,
  assigneeOptions,
}: {
  filters: CustomerListFiltersInput;
  assigneeOptions: CustomerAssigneeOption[];
}) {
  const hasFilters = Boolean(
    filters.search ||
      filters.status ||
      filters.customerType ||
      filters.source ||
      filters.assigneeId,
  );

  return (
    <section className="rounded-sm border border-panel-border bg-white shadow-sm">
      <form
        className="grid gap-3 border-b border-panel-border p-4 xl:grid-cols-[minmax(0,1.4fr)_10rem_10rem_11rem_10rem_auto]"
        action="/dashboard/customers"
        method="get"
      >
        <Input
          name="search"
          defaultValue={filters.search ?? ""}
          placeholder="Search company, tax ID, contact"
        />
        <select
          name="status"
          defaultValue={filters.status ?? "ALL"}
          className="h-9 rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {customerStatusValues.map((status) => (
            <option key={status} value={status}>
              {status === "ALL" ? "All statuses" : formatStatusLabel(status)}
            </option>
          ))}
        </select>
        <select
          name="customerType"
          defaultValue={filters.customerType ?? "ALL"}
          className="h-9 rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {customerTypeValues.map((type) => (
            <option key={type} value={type}>
              {type === "ALL" ? "All types" : formatTypeLabel(type)}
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
        <div className="flex items-center gap-2">
          <Button type="submit" variant="outline" className="w-full xl:w-auto">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
          {hasFilters ? (
            <Button asChild variant="ghost" className="w-full xl:w-auto">
              <Link href="/dashboard/customers">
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

function formatStatusLabel(status: (typeof customerStatusValues)[number]) {
  switch (status) {
    case "ACTIVE":
      return "Active";
    case "INACTIVE":
      return "Inactive";
    case "HOLD":
      return "Hold";
    case "BLACKLIST":
      return "Blacklist";
  }
}

function formatTypeLabel(type: (typeof customerTypeValues)[number]) {
  switch (type) {
    case "COMPANY":
      return "Company";
    case "INDIVIDUAL":
      return "Individual";
    case "GOVERNMENT":
      return "Government";
  }
}
