import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import {
  ArrowLeft,
  BadgeInfo,
  CalendarDays,
  CreditCard,
  MapPinned,
  Sparkles,
  Truck,
  UserRound,
} from "lucide-react";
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
import { requireSession } from "@/lib/auth";
import { getCustomerById, type CustomerDetailDTO } from "@/lib/customers";
import { DeleteCustomerContactButton } from "./contact-delete-button";
import {
  CreateContactDialog,
  EditContactDialog,
  SetPrimaryContactButton,
} from "./contact-dialogs";
import { CustomerDetailNav } from "./customer-detail-nav";
import { readCustomerWorkspaceTab } from "./detail-tabs";
import { DeleteCustomerShipToButton } from "./ship-to-delete-button";
import {
  CreateShipToDialog,
  EditShipToDialog,
  SetDefaultShipToButton,
} from "./ship-to-dialogs";

type PageParams = Promise<{ id: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function CustomerDetailPage({
  params,
  searchParams,
}: {
  params: PageParams;
  searchParams?: SearchParams;
}) {
  const session = await requireSession();
  const { id } = await params;
  const currentTab = readCustomerWorkspaceTab(readParam((await searchParams)?.tab));
  const customer = await getCustomerById(session, id);

  if (!customer) {
    notFound();
  }

  return (
    <div className="space-y-4 pb-8">
      <div className="flex flex-col gap-3 border-b border-panel-border pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
            <Link href="/dashboard/customers">
              <ArrowLeft className="h-4 w-4" />
              Back to Customers
            </Link>
          </Button>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold">{customer.companyName}</h1>
              <Badge className={statusBadgeClass(customer.status)}>
                {customer.status}
              </Badge>
            </div>
            <p className="text-sm text-muted">
              {customer.id} | Created by {customer.createdBy.name}
              {customer.assignee ? ` | Assigned to ${customer.assignee.name}` : ""}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-muted sm:justify-end">
          <MetricPill label="Contacts" value={customer.contacts.length} />
          <MetricPill label="Ship-to" value={customer.shipTos.length} />
          <MetricPill label="Updated" value={formatDate(customer.updatedAt)} />
        </div>
      </div>

      <CustomerDetailNav customerId={customer.id} activeTab={currentTab} />

      {currentTab === "summary" ? <SummaryTab customer={customer} /> : null}
      {currentTab === "contacts" ? <ContactsTab customer={customer} /> : null}
      {currentTab === "ship-to" ? <ShipToTab customer={customer} /> : null}
      {currentTab === "quotation" ? <QuotationTab customer={customer} /> : null}
    </div>
  );
}

function SummaryTab({ customer }: { customer: CustomerDetailDTO }) {
  return (
    <section className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(20rem,0.7fr)]">
      <div className="space-y-4">
        <section className="border border-panel-border bg-white shadow-sm">
          <div className="border-b border-panel-border p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Summary
                </p>
                <h2 className="mt-1 text-base font-semibold">{customer.companyName}</h2>
                <p className="mt-1 text-sm text-muted">Customer record {customer.id}</p>
              </div>
              <Sparkles className="mt-0.5 h-4 w-4 text-admin-orange" />
            </div>
            {customer.notes ? (
              <p className="mt-3 max-w-3xl text-sm text-foreground">
                {customer.notes}
              </p>
            ) : null}
          </div>
          <div className="grid gap-3 p-4 sm:grid-cols-3">
            <InfoStat label="Created" value={formatDate(customer.createdAt)} />
            <InfoStat label="Updated" value={formatDate(customer.updatedAt)} />
            <InfoStat
              label="Quotation days"
              value={customer.defaultValidityDays.toString()}
            />
          </div>
        </section>

        <section className="border border-panel-border bg-white shadow-sm">
          <div className="border-b border-panel-border p-4">
            <h2 className="text-sm font-semibold">Billing information</h2>
          </div>
          <dl className="divide-y divide-panel-border text-sm">
            <DetailRow
              label="Billing address"
              value={formatBillingAddress(customer)}
              icon={MapPinned}
            />
            <DetailRow label="Branch" value={formatBranch(customer)} icon={MapPinned} />
            <DetailRow label="Tax ID" value={customer.taxId ?? "-"} icon={BadgeInfo} />
            <DetailRow label="Source" value={customer.source ?? "-"} icon={Sparkles} />
          </dl>
        </section>
      </div>

      <div className="space-y-4">
        <section className="border border-panel-border bg-white shadow-sm">
          <div className="border-b border-panel-border p-4">
            <h2 className="text-sm font-semibold">Ownership</h2>
          </div>
          <dl className="divide-y divide-panel-border text-sm">
            <DetailRow
              label="Created by"
              value={`${customer.createdBy.name} | ${customer.createdBy.email}`}
              icon={UserRound}
            />
            <DetailRow
              label="Assignee"
              value={
                customer.assignee
                  ? `${customer.assignee.name} | ${customer.assignee.email}`
                  : "Unassigned"
              }
              icon={UserRound}
            />
            <DetailRow label="Status" value={customer.status} icon={BadgeInfo} />
            <DetailRow
              label="Customer type"
              value={formatEnumLabel(customer.customerType)}
              icon={BadgeInfo}
            />
          </dl>
        </section>
      </div>
    </section>
  );
}

function ContactsTab({ customer }: { customer: CustomerDetailDTO }) {
  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold">Contacts</h2>
          <p className="text-sm text-muted">
            Keep the ordering, accounting, and delivery contacts current.
          </p>
        </div>
        <CreateContactDialog customerId={customer.id} />
      </div>

      <section className="rounded-sm border border-panel-border bg-white shadow-sm">
        <Table className="min-w-[72rem]">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Primary</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customer.contacts.map((contact) => (
              <TableRow key={contact.id}>
                <TableCell>
                  <div className="space-y-0.5">
                    <div className="font-medium">{contact.name}</div>
                    <div className="text-xs text-muted">{contact.position ?? "-"}</div>
                  </div>
                </TableCell>
                <TableCell>{formatEnumLabel(contact.type)}</TableCell>
                <TableCell>{contact.phone ?? "-"}</TableCell>
                <TableCell>{contact.email ?? "-"}</TableCell>
                <TableCell>{contact.department ?? "-"}</TableCell>
                <TableCell>
                  <Badge className={contactBadgeClass(contact.isPrimary)}>
                    {contact.isPrimary ? "Primary" : "No"}
                  </Badge>
                </TableCell>
                <TableCell>{formatDate(contact.updatedAt)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    {!contact.isPrimary ? (
                      <SetPrimaryContactButton
                        customerId={customer.id}
                        contactId={contact.id}
                      />
                    ) : null}
                    <EditContactDialog customerId={customer.id} contact={contact} />
                    <DeleteCustomerContactButton
                      customerId={customer.id}
                      contactId={contact.id}
                      contactLabel={contact.name}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {customer.contacts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-muted">
                  No contacts found for this customer.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </section>
    </section>
  );
}

function ShipToTab({ customer }: { customer: CustomerDetailDTO }) {
  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold">Ship-to locations</h2>
          <p className="text-sm text-muted">
            Maintain every delivery point and default receiving address.
          </p>
        </div>
        <CreateShipToDialog customerId={customer.id} />
      </div>

      <section className="rounded-sm border border-panel-border bg-white shadow-sm">
        <Table className="min-w-[78rem]">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Default</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customer.shipTos.map((shipTo) => (
              <TableRow key={shipTo.id}>
                <TableCell className="font-medium">{shipTo.name}</TableCell>
                <TableCell>{shipTo.contactName ?? "-"}</TableCell>
                <TableCell>{shipTo.phone ?? "-"}</TableCell>
                <TableCell>
                  <div className="max-w-[24rem] text-sm text-foreground">
                    {formatShipToAddress(shipTo)}
                  </div>
                  {shipTo.deliveryInstruction ? (
                    <div className="mt-1 text-xs text-muted">
                      {shipTo.deliveryInstruction}
                    </div>
                  ) : null}
                </TableCell>
                <TableCell>
                  <Badge className={shipToBadgeClass(shipTo.isDefault)}>
                    {shipTo.isDefault ? "Default" : "No"}
                  </Badge>
                </TableCell>
                <TableCell>{formatDate(shipTo.updatedAt)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    {!shipTo.isDefault ? (
                      <SetDefaultShipToButton
                        customerId={customer.id}
                        shipToId={shipTo.id}
                      />
                    ) : null}
                    <EditShipToDialog customerId={customer.id} shipTo={shipTo} />
                    <DeleteCustomerShipToButton
                      customerId={customer.id}
                      shipToId={shipTo.id}
                      shipToLabel={shipTo.name}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {customer.shipTos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted">
                  No ship-to locations found for this customer.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </section>
    </section>
  );
}

function QuotationTab({ customer }: { customer: CustomerDetailDTO }) {
  return (
    <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(20rem,0.8fr)]">
      <section className="border border-panel-border bg-white shadow-sm">
        <div className="border-b border-panel-border p-4">
          <h2 className="text-sm font-semibold">Quotation defaults</h2>
        </div>
        <dl className="divide-y divide-panel-border text-sm">
          <DetailRow label="Payment terms" value={customer.paymentTerms ?? "-"} icon={CreditCard} />
          <DetailRow label="Payment method" value={customer.paymentMethod ?? "-"} icon={CreditCard} />
          <DetailRow
            label="Credit limit"
            value={formatCurrency(customer.creditLimit)}
            icon={CreditCard}
          />
          <DetailRow label="Price level" value={customer.priceLevel ?? "-"} icon={BadgeInfo} />
          <DetailRow label="Currency" value={customer.currency} icon={BadgeInfo} />
          <DetailRow label="VAT mode" value={customer.vatMode} icon={BadgeInfo} />
          <DetailRow
            label="Withholding tax"
            value={customer.withholdingTax ? "Enabled" : "Disabled"}
            icon={BadgeInfo}
          />
          <DetailRow
            label="Validity days"
            value={customer.defaultValidityDays.toString()}
            icon={CalendarDays}
          />
        </dl>
      </section>

      <section className="border border-panel-border bg-white shadow-sm">
        <div className="border-b border-panel-border p-4">
          <h2 className="text-sm font-semibold">Delivery defaults</h2>
        </div>
        <dl className="divide-y divide-panel-border text-sm">
          <DetailRow
            label="Default ship-to"
            value={customer.defaultShipTo?.name ?? "-"}
            icon={Truck}
          />
          <DetailRow
            label="Primary contact"
            value={customer.primaryContact?.name ?? "-"}
            icon={UserRound}
          />
        </dl>
      </section>
    </section>
  );
}

function MetricPill({
  label,
  value,
}: {
  label: string;
  value: string | number | null;
}) {
  return (
    <div className="rounded-sm border border-panel-border bg-white px-3 py-2 shadow-sm">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-foreground">{value ?? "-"}</p>
    </div>
  );
}

function InfoStat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-sm border border-panel-border bg-workspace px-3 py-2">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}

function DetailRow({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <div className="grid gap-1 p-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
      <dt className="flex items-center gap-2 font-semibold text-muted">
        <Icon className="h-4 w-4 text-admin-orange" />
        {label}
      </dt>
      <dd className="min-w-0 break-words text-foreground sm:pl-1">{value}</dd>
    </div>
  );
}

function formatBillingAddress(customer: CustomerDetailDTO) {
  return [
    customer.billingAddress,
    customer.billingCity,
    customer.billingProvince,
    customer.billingPostalCode,
  ]
    .filter(Boolean)
    .join(", ");
}

function formatBranch(customer: CustomerDetailDTO) {
  return [
    customer.branchType,
    customer.branchName,
    customer.branchCode,
  ]
    .filter(Boolean)
    .join(" | ") || "No branch details";
}

function formatShipToAddress(shipTo: CustomerDetailDTO["shipTos"][number]) {
  return [
    shipTo.address,
    shipTo.city,
    shipTo.province,
    shipTo.postalCode,
  ]
    .filter(Boolean)
    .join(", ");
}

function formatCurrency(value: number | null) {
  if (value === null) {
    return "-";
  }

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

function statusBadgeClass(status: CustomerDetailDTO["status"]) {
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

function contactBadgeClass(isPrimary: boolean) {
  return isPrimary
    ? "bg-status-active/10 text-status-active"
    : "bg-status-pending/10 text-status-pending";
}

function shipToBadgeClass(isDefault: boolean) {
  return isDefault
    ? "bg-admin-orange/10 text-admin-orange"
    : "bg-tile-blue/10 text-tile-blue";
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatEnumLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}
