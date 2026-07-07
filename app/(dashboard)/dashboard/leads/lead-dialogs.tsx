"use client";

import type { ReactNode } from "react";
import { useActionState, useState } from "react";
import { Edit3 } from "lucide-react";
import { createLeadAction, updateLeadAction } from "./actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { LeadListDTO, LeadActionState } from "@/lib/leads";

const initialState: LeadActionState = {};
const leadStatusValues = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "LOST",
  "CONVERTED",
] as const;

export type LeadAssigneeOption = {
  id: string;
  name: string;
  email: string;
};

export function CreateLeadDialog({
  assigneeOptions,
  defaultAssigneeId,
  children,
}: {
  assigneeOptions: LeadAssigneeOption[];
  defaultAssigneeId: string;
  children: ReactNode;
}) {
  const [requestedOpen, setRequestedOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

  function handleOpenChange(nextOpen: boolean) {
    setRequestedOpen(nextOpen);

    if (nextOpen) {
      setFormKey((key) => key + 1);
    }
  }

  return (
    <CreateLeadDialogState
      key={formKey}
      requestedOpen={requestedOpen}
      onOpenChange={handleOpenChange}
      assigneeOptions={assigneeOptions}
      defaultAssigneeId={defaultAssigneeId}
    >
      {children}
    </CreateLeadDialogState>
  );
}

function CreateLeadDialogState({
  requestedOpen,
  onOpenChange,
  assigneeOptions,
  defaultAssigneeId,
  children,
}: {
  requestedOpen: boolean;
  onOpenChange: (open: boolean) => void;
  assigneeOptions: LeadAssigneeOption[];
  defaultAssigneeId: string;
  children: ReactNode;
}) {
  const [state, action, pending] = useActionState(
    createLeadAction,
    initialState,
  );

  return (
    <Dialog
      open={requestedOpen && !state.ok}
      onOpenChange={onOpenChange}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create lead</DialogTitle>
          <DialogDescription>
            Capture the company, contact, and pipeline details for a new lead.
          </DialogDescription>
        </DialogHeader>
        <LeadForm
          action={action}
          state={state}
          pending={pending}
          submitLabel="Create lead"
          assigneeOptions={assigneeOptions}
          assigneePlaceholder="Assign to current user"
          defaultAssigneeId={defaultAssigneeId}
          statusDefault="NEW"
        />
      </DialogContent>
    </Dialog>
  );
}

export function EditLeadDialog({
  lead,
  assigneeOptions,
}: {
  lead: LeadListDTO;
  assigneeOptions: LeadAssigneeOption[];
}) {
  const [requestedOpen, setRequestedOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

  function handleOpenChange(nextOpen: boolean) {
    setRequestedOpen(nextOpen);

    if (nextOpen) {
      setFormKey((key) => key + 1);
    }
  }

  return (
    <EditLeadDialogState
      key={formKey}
      requestedOpen={requestedOpen}
      onOpenChange={handleOpenChange}
      lead={lead}
      assigneeOptions={assigneeOptions}
    >
      <Button type="button" variant="outline" size="sm">
        <Edit3 className="h-4 w-4" />
        Edit
      </Button>
    </EditLeadDialogState>
  );
}

function EditLeadDialogState({
  requestedOpen,
  onOpenChange,
  lead,
  assigneeOptions,
  children,
}: {
  requestedOpen: boolean;
  onOpenChange: (open: boolean) => void;
  lead: LeadListDTO;
  assigneeOptions: LeadAssigneeOption[];
  children: ReactNode;
}) {
  const [state, action, pending] = useActionState(
    updateLeadAction,
    initialState,
  );

  return (
    <Dialog
      open={requestedOpen && !state.ok}
      onOpenChange={onOpenChange}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit lead</DialogTitle>
          <DialogDescription>
            Update the lead record without losing its pipeline history.
          </DialogDescription>
        </DialogHeader>
        <LeadForm
          action={action}
          state={state}
          pending={pending}
          submitLabel="Save changes"
          lead={lead}
          assigneeOptions={assigneeOptions}
          assigneePlaceholder="Keep current assignee"
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function LeadForm({
  action,
  state,
  pending,
  submitLabel,
  lead,
  assigneeOptions,
  assigneePlaceholder,
  defaultAssigneeId,
  statusDefault,
  onCancel,
}: {
  action: (formData: FormData) => void;
  state: LeadActionState;
  pending: boolean;
  submitLabel: string;
  lead?: LeadListDTO;
  assigneeOptions: LeadAssigneeOption[];
  assigneePlaceholder: string;
  defaultAssigneeId?: string;
  statusDefault?: LeadListDTO["status"];
  onCancel?: () => void;
}) {
  const formId = lead ? `lead-${lead.id}` : "lead-new";

  return (
    <form action={action} className="space-y-4">
      {lead ? <input type="hidden" name="leadId" value={lead.id} /> : null}
      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>
          {state.message}
        </Alert>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor={`${formId}-companyName`}>Company name</Label>
        <Input
          id={`${formId}-companyName`}
          name="companyName"
          defaultValue={lead?.companyName ?? ""}
          required
        />
        <FieldError errors={state.fieldErrors?.companyName} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${formId}-contactName`}>Contact name</Label>
          <Input
            id={`${formId}-contactName`}
            name="contactName"
            defaultValue={lead?.contactName ?? ""}
            required
          />
          <FieldError errors={state.fieldErrors?.contactName} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${formId}-contactPhone`}>Contact phone</Label>
          <Input
            id={`${formId}-contactPhone`}
            name="contactPhone"
            defaultValue={lead?.contactPhone ?? ""}
            required
          />
          <FieldError errors={state.fieldErrors?.contactPhone} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${formId}-contactEmail`}>Contact email</Label>
          <Input
            id={`${formId}-contactEmail`}
            name="contactEmail"
            type="email"
            defaultValue={lead?.contactEmail ?? ""}
            required
          />
          <FieldError errors={state.fieldErrors?.contactEmail} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${formId}-lineId`}>Line ID</Label>
          <Input
            id={`${formId}-lineId`}
            name="lineId"
            defaultValue={lead?.lineId ?? ""}
          />
          <FieldError errors={state.fieldErrors?.lineId} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${formId}-province`}>Province</Label>
          <Input
            id={`${formId}-province`}
            name="province"
            defaultValue={lead?.province ?? ""}
          />
          <FieldError errors={state.fieldErrors?.province} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${formId}-city`}>City</Label>
          <Input
            id={`${formId}-city`}
            name="city"
            defaultValue={lead?.city ?? ""}
          />
          <FieldError errors={state.fieldErrors?.city} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${formId}-address`}>Address</Label>
        <Input
          id={`${formId}-address`}
          name="address"
          defaultValue={lead?.address ?? ""}
        />
        <FieldError errors={state.fieldErrors?.address} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${formId}-source`}>Source</Label>
          <Input
            id={`${formId}-source`}
            name="source"
            defaultValue={lead?.source ?? ""}
          />
          <FieldError errors={state.fieldErrors?.source} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${formId}-estimatedValue`}>Estimated value</Label>
          <Input
            id={`${formId}-estimatedValue`}
            name="estimatedValue"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            defaultValue={lead?.estimatedValue ?? ""}
            required
          />
          <FieldError errors={state.fieldErrors?.estimatedValue} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${formId}-assigneeId`}>Assignee</Label>
          <select
            id={`${formId}-assigneeId`}
            name="assigneeId"
            defaultValue={lead?.assignee?.id ?? defaultAssigneeId ?? ""}
            className="h-9 w-full rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">{assigneePlaceholder}</option>
            {assigneeOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name} {option.email ? `(${option.email})` : ""}
              </option>
            ))}
          </select>
          <FieldError errors={state.fieldErrors?.assigneeId} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${formId}-status`}>Status</Label>
          <select
            id={`${formId}-status`}
            name="status"
            defaultValue={lead?.status ?? statusDefault}
            className="h-9 w-full rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {leadStatusValues.map((status) => (
              <option key={status} value={status}>
                {formatStatusLabel(status)}
              </option>
            ))}
          </select>
          <FieldError errors={state.fieldErrors?.status} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${formId}-notes`}>Notes</Label>
        <textarea
          id={`${formId}-notes`}
          name="notes"
          defaultValue={lead?.notes ?? ""}
          rows={4}
          className="flex w-full rounded-md border border-panel-border bg-white px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <FieldError errors={state.fieldErrors?.notes} />
      </div>

      <div className="flex justify-end gap-2">
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  return errors?.[0] ? (
    <p className="text-xs text-destructive">{errors[0]}</p>
  ) : null;
}

function formatStatusLabel(status: (typeof leadStatusValues)[number]) {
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
