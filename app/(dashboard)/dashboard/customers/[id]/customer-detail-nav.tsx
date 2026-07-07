import Link from "next/link";
import { cn } from "@/lib/utils";
import type { CustomerWorkspaceTab } from "./detail-tabs";

const navItems: Array<{ key: CustomerWorkspaceTab; label: string }> = [
  { key: "summary", label: "Summary" },
  { key: "contacts", label: "Contacts" },
  { key: "ship-to", label: "Ship-to" },
  { key: "quotation", label: "Quotation" },
];

export function CustomerDetailNav({
  customerId,
  activeTab,
  basePath,
}: {
  customerId: string;
  activeTab: CustomerWorkspaceTab;
  basePath?: string;
}) {
  const tabBasePath = basePath ?? `/dashboard/customers/${customerId}`;

  return (
    <nav className="flex flex-wrap gap-2 border-b border-panel-border pb-3">
      {navItems.map((item) => (
        <Link
          key={item.key}
          href={buildCustomerDetailTabHref(customerId, item.key, tabBasePath)}
          className={cn(
            "inline-flex h-9 items-center rounded-md border px-3 text-sm font-semibold transition-colors",
            item.key === activeTab
              ? "border-admin-orange bg-admin-orange text-white"
              : "border-panel-border bg-white text-foreground hover:bg-workspace",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function buildCustomerDetailTabHref(
  customerId: string,
  tab: CustomerWorkspaceTab,
  basePath = `/dashboard/customers/${customerId}`,
) {
  return `${basePath}?tab=${tab}`;
}
