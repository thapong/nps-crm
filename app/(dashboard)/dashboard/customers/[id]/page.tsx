import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  MapPinned,
  Sparkles,
  UserRound,
  Truck,
  BadgeInfo,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireSession } from "@/lib/auth";
import { getCustomerById, type CustomerDetailDTO } from "@/lib/customers";
import { CustomerContactForm } from "./contact-form";
import { CustomerShipToForm } from "./ship-to-form";

type PageParams = Promise<{ id: string }>;

export default async function CustomerDetailPage({
  params,
}: {
  params: PageParams;
}) {
  const session = await requireSession();
  const { id } = await params;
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
              {customer.id} · Created by {customer.createdBy.name}
              {customer.assignee ? ` · Assigned to ${customer.assignee.name}` : ""}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-muted sm:justify-end">
          <MetricPill label="Contacts" value={customer.contacts.length} />
          <MetricPill label="Ship-to" value={customer.shipTos.length} />
          <MetricPill label="Updated" value={formatDate(customer.updatedAt)} />
        </div>
      </div>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.65fr)]">
        <div className="space-y-4">
          <section className="border border-panel-border bg-white shadow-sm">
            <div className="border-b border-panel-border p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Summary
                  </p>
                  <h2 className="mt-1 text-base font-semibold">
                    {customer.companyName}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    Customer record {customer.id}
                  </p>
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
              <InfoStat label="Quotation days" value={customer.defaultValidityDays.toString()} />
            </div>
          </section>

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
              <h2 className="text-sm font-semibold">Billing information</h2>
            </div>
            <dl className="divide-y divide-panel-border text-sm">
              <DetailRow label="Tax ID" value={customer.taxId ?? "-"} icon={BadgeInfo} />
              <DetailRow
                label="Branch"
                value={formatBranch(customer)}
                icon={MapPinned}
              />
              <DetailRow
                label="Billing address"
                value={formatBillingAddress(customer)}
                icon={MapPinned}
              />
              <DetailRow label="Source" value={customer.source ?? "-"} icon={Sparkles} />
            </dl>
          </section>
        </div>

        <div className="space-y-4">
          <section className="border border-panel-border bg-white shadow-sm">
            <div className="border-b border-panel-border p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold">Contacts</h2>
                  <p className="mt-1 text-xs text-muted">
                    Primary contacts appear first.
                  </p>
                </div>
                <UserRound className="h-4 w-4 text-admin-orange" />
              </div>
            </div>
            <div className="p-4">
              {customer.contacts.length > 0 ? (
                <div className="space-y-3">
                  {customer.contacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="rounded-sm border border-panel-border bg-workspace p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold">{contact.name}</p>
                            <Badge className={contactBadgeClass(contact.isPrimary)}>
                              {contact.isPrimary ? "Primary" : contact.type}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted">
                            {contact.position ?? "-"}
                            {contact.department ? ` · ${contact.department}` : ""}
                          </p>
                        </div>
                        <div className="text-right text-xs text-muted">
                          {contact.phone ? <p>{contact.phone}</p> : null}
                          {contact.email ? <p>{contact.email}</p> : null}
                          {contact.lineId ? <p>{contact.lineId}</p> : null}
                        </div>
                      </div>
                      {contact.notes ? (
                        <p className="mt-2 text-xs text-muted">{contact.notes}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={UserRound}
                  title="No contacts yet"
                  description="Add the people who approve, order, and receive quotations."
                />
              )}
            </div>
            <div className="border-t border-panel-border p-4">
              <CustomerContactForm customerId={customer.id} />
            </div>
          </section>

          <section className="border border-panel-border bg-white shadow-sm">
            <div className="border-b border-panel-border p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold">Ship-to locations</h2>
                  <p className="mt-1 text-xs text-muted">
                    Keep every delivery location on file.
                  </p>
                </div>
                <Truck className="h-4 w-4 text-admin-orange" />
              </div>
            </div>
            <div className="p-4">
              {customer.shipTos.length > 0 ? (
                <div className="space-y-3">
                  {customer.shipTos.map((shipTo) => (
                    <div
                      key={shipTo.id}
                      className="rounded-sm border border-panel-border bg-workspace p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold">{shipTo.name}</p>
                            <Badge className={shipToBadgeClass(shipTo.isDefault)}>
                              {shipTo.isDefault ? "Default" : "Ship-to"}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted">
                            {shipTo.contactName ?? "-"}
                            {shipTo.phone ? ` · ${shipTo.phone}` : ""}
                          </p>
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-muted">{formatShipToAddress(shipTo)}</p>
                      {shipTo.deliveryInstruction ? (
                        <p className="mt-1 text-xs text-muted">
                          {shipTo.deliveryInstruction}
                        </p>
                      ) : null}
                      {shipTo.notes ? (
                        <p className="mt-1 text-xs text-muted">{shipTo.notes}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Truck}
                  title="No ship-to locations yet"
                  description="Add every branch, warehouse, or receiving point."
                />
              )}
            </div>
            <div className="border-t border-panel-border p-4">
              <CustomerShipToForm customerId={customer.id} />
            </div>
          </section>

          <section className="border border-panel-border bg-white shadow-sm">
            <div className="border-b border-panel-border p-4">
              <h2 className="text-sm font-semibold">Ownership</h2>
            </div>
            <dl className="divide-y divide-panel-border text-sm">
              <DetailRow
                label="Created by"
                value={`${customer.createdBy.name} · ${customer.createdBy.email}`}
                icon={UserRound}
              />
              <DetailRow
                label="Assignee"
                value={
                  customer.assignee
                    ? `${customer.assignee.name} · ${customer.assignee.email}`
                    : "Unassigned"
                }
                icon={UserRound}
              />
            </dl>
          </section>
        </div>
      </section>
    </div>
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

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-sm border border-dashed border-panel-border bg-workspace px-4 py-5">
      <Icon className="h-4 w-4 text-muted" />
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="text-xs text-muted">{description}</p>
      </div>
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
    .join(" · ") || "No branch details";
}

function formatShipToAddress(
  shipTo: CustomerDetailDTO["shipTos"][number],
) {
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
