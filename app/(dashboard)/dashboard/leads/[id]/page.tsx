import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Building2,
  AtSign,
  ImageIcon,
  MapPinned,
  Mail,
  Phone,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireSession } from "@/lib/auth";
import { getLeadById, type LeadDetailDTO } from "@/lib/leads";
import { leadUploadUrl } from "@/lib/uploads";
import { ActivityForm } from "../activity-form";
import { ImageUploader } from "../image-uploader";
import { ConvertLeadButton } from "./convert-lead-button";

type PageParams = Promise<{ id: string }>;

export default async function LeadDetailPage({
  params,
}: {
  params: PageParams;
}) {
  const session = await requireSession();
  const { id } = await params;
  const lead = await getLeadById(session, id);

  if (!lead) {
    notFound();
  }

  return (
    <div className="space-y-4 pb-8">
      <div className="flex flex-col gap-3 border-b border-panel-border pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
            <Link href="/dashboard/leads">
              <ArrowLeft className="h-4 w-4" />
              Back to leads
            </Link>
          </Button>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold">{lead.companyName}</h1>
              <Badge className={statusBadgeClass(lead.status)}>
                {formatStatusLabel(lead.status)}
              </Badge>
            </div>
            <p className="text-sm text-muted">
              {lead.id} - Created by {lead.createdBy.name}
              {lead.assignee ? ` - Assigned to ${lead.assignee.name}` : ""}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-muted sm:justify-end">
          <div className="flex flex-wrap gap-2">
            <MetricPill label="Value" value={formatLeadValue(lead.estimatedValue)} />
            <MetricPill label="Activities" value={lead.activities.length} />
            <MetricPill label="Images" value={lead.images.length} />
          </div>
          <div className="flex justify-end">
            {lead.customerId ? (
              <Button asChild variant="outline" size="sm">
                <Link href={`/dashboard/customers/${lead.customerId}`}>
                  View customer
                </Link>
              </Button>
            ) : (
              <ConvertLeadButton leadId={lead.id} />
            )}
          </div>
        </div>
      </div>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.65fr)]">
        <div className="space-y-4">
          <section className="border border-panel-border bg-white shadow-sm">
            <div className="border-b border-panel-border p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Identity
                  </p>
                  <h2 className="mt-1 text-base font-semibold">
                    {lead.companyName}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    Lead record {lead.id}
                  </p>
                </div>
                <Sparkles className="mt-0.5 h-4 w-4 text-admin-orange" />
              </div>
              {lead.notes ? (
                <p className="mt-3 max-w-3xl text-sm text-foreground">
                  {lead.notes}
                </p>
              ) : null}
            </div>
            <div className="grid gap-3 p-4 sm:grid-cols-3">
              <InfoStat label="Estimated value" value={formatLeadValue(lead.estimatedValue)} />
              <InfoStat label="Updated" value={formatDate(lead.updatedAt)} />
              <InfoStat label="Created" value={formatDate(lead.createdAt)} />
            </div>
          </section>

          <section className="border border-panel-border bg-white shadow-sm">
            <div className="border-b border-panel-border p-4">
              <h2 className="text-sm font-semibold">Activity timeline</h2>
              <p className="mt-1 text-xs text-muted">
                Newest entries appear first.
              </p>
            </div>
            <div className="border-b border-panel-border p-4">
              <ActivityForm leadId={lead.id} />
            </div>
            <div className="p-4">
              {lead.activities.length > 0 ? (
                <ol className="space-y-4">
                  {lead.activities.map((activity) => (
                    <li key={activity.id} className="relative pl-4">
                      <span className="absolute left-0 top-2 h-2.5 w-2.5 rounded-full bg-admin-orange" />
                      <div className="space-y-2 border-l border-panel-border pl-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge className={activityBadgeClass(activity.type)}>
                            {formatActivityType(activity.type)}
                          </Badge>
                          <span className="text-xs text-muted">
                            {formatDate(activity.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm leading-6 text-foreground">
                          {activity.description}
                        </p>
                        {activity.followUpDate ? (
                          <p className="flex items-center gap-1.5 text-xs text-muted">
                            <CalendarDays className="h-3.5 w-3.5" />
                            Follow-up {formatDay(activity.followUpDate)}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <EmptyState
                  icon={Clock3}
                  title="No activity yet"
                  description="Log the first note, call, email, or meeting for this lead."
                />
              )}
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="border border-panel-border bg-white shadow-sm">
            <div className="border-b border-panel-border p-4">
              <h2 className="text-sm font-semibold">Company and contact</h2>
            </div>
            <dl className="divide-y divide-panel-border text-sm">
              <DetailRow label="Company" value={lead.companyName} icon={Building2} />
              <DetailRow label="Contact" value={lead.contactName ?? "-"} icon={UserRound} />
              <DetailRow label="Phone" value={lead.contactPhone ?? "-"} icon={Phone} />
              <DetailRow label="Email" value={lead.contactEmail ?? "-"} icon={Mail} />
            </dl>
          </section>

          <section className="border border-panel-border bg-white shadow-sm">
            <div className="border-b border-panel-border p-4">
              <h2 className="text-sm font-semibold">Location and Line ID</h2>
            </div>
            <dl className="divide-y divide-panel-border text-sm">
              <DetailRow
                label="Province"
                value={lead.province ?? "-"}
                icon={MapPinned}
              />
              <DetailRow label="City" value={lead.city ?? "-"} icon={MapPinned} />
              <DetailRow label="Address" value={lead.address ?? "-"} icon={MapPinned} />
              <DetailRow label="Line ID" value={lead.lineId ?? "-"} icon={AtSign} />
              <DetailRow label="Source" value={lead.source ?? "-"} icon={Sparkles} />
            </dl>
          </section>

          <section className="border border-panel-border bg-white shadow-sm">
            <div className="border-b border-panel-border p-4">
              <h2 className="text-sm font-semibold">Creator and assignee</h2>
            </div>
            <dl className="divide-y divide-panel-border text-sm">
              <DetailRow
                label="Created by"
                value={`${lead.createdBy.name} - ${lead.createdBy.email}`}
                icon={UserRound}
              />
              <DetailRow
                label="Assignee"
                value={lead.assignee ? `${lead.assignee.name} - ${lead.assignee.email}` : "Unassigned"}
                icon={UserRound}
              />
              <DetailRow
                label="Record updated"
                value={formatDate(lead.updatedAt)}
                icon={CalendarDays}
              />
            </dl>
          </section>

          <section className="border border-panel-border bg-white shadow-sm">
            <div className="border-b border-panel-border p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold">Images</h2>
                  <p className="mt-1 text-xs text-muted">
                    Newest uploads appear first.
                  </p>
                </div>
                <ImageIcon className="h-4 w-4 text-admin-orange" />
              </div>
            </div>
            <div className="border-b border-panel-border p-4">
              <ImageUploader leadId={lead.id} />
            </div>
            <div className="p-4">
              {lead.images.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {lead.images.map((image) => (
                    <figure
                      key={image.id}
                      className="overflow-hidden rounded-sm border border-panel-border bg-workspace"
                    >
                      <a href={image.filePath} target="_blank" rel="noreferrer">
                        <Image
                          src={image.filePath}
                          alt={`${lead.companyName} upload ${image.fileName}`}
                          width={900}
                          height={675}
                          className="h-44 w-full object-cover"
                        />
                      </a>
                      <figcaption className="space-y-1 border-t border-panel-border p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-semibold text-foreground">
                            {image.fileName}
                          </p>
                          <span className="text-xs text-muted">
                            {formatDate(image.createdAt)}
                          </span>
                        </div>
                        <p className="truncate text-xs text-muted">
                          {leadUploadUrl(image.leadId, image.fileName)}
                        </p>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={ImageIcon}
                  title="No images yet"
                  description="Upload a site photo, reference image, or signed document."
                />
              )}
            </div>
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

function formatLeadValue(value: number | null) {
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

function formatDay(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(value);
}

function formatStatusLabel(status: LeadDetailDTO["status"]) {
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

function statusBadgeClass(status: LeadDetailDTO["status"]) {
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

function activityBadgeClass(type: LeadDetailDTO["activities"][number]["type"]) {
  switch (type) {
    case "NOTE":
      return "bg-status-pending/10 text-status-pending";
    case "CALL":
      return "bg-tile-blue/10 text-tile-blue";
    case "EMAIL":
      return "bg-status-active/10 text-status-active";
    case "MEETING":
      return "bg-admin-orange/10 text-admin-orange";
  }
}

function formatActivityType(type: LeadDetailDTO["activities"][number]["type"]) {
  switch (type) {
    case "NOTE":
      return "Note";
    case "CALL":
      return "Call";
    case "EMAIL":
      return "Email";
    case "MEETING":
      return "Meeting";
  }
}
