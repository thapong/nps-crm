"use client";

import type { ReactNode } from "react";
import { useActionState, useState } from "react";
import { Check, Edit3, Plus } from "lucide-react";
import {
  addCustomerContactAction,
  setPrimaryCustomerContactAction,
  updateCustomerContactAction,
} from "../actions";
import { getActionDialogOpen } from "@/lib/dialog-state";
import type {
  CustomerActionState,
  CustomerContactDTO,
} from "@/lib/customers";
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

const initialState: CustomerActionState = {};

const customerContactTypeValues = [
  "PURCHASING",
  "ACCOUNTING",
  "DELIVERY",
  "DECISION_MAKER",
  "OTHER",
] as const;

export function CreateContactDialog({ customerId }: { customerId: string }) {
  const [requestedOpen, setRequestedOpen] = useState(false);
  const [state, action, pending] = useActionState(
    addCustomerContactAction,
    initialState,
  );

  return (
    <Dialog
      open={getActionDialogOpen(requestedOpen, state)}
      onOpenChange={setRequestedOpen}
    >
      <DialogTrigger asChild>
        <Button type="button">
          <Plus className="h-4 w-4" />
          Add Contact
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add contact</DialogTitle>
          <DialogDescription>
            Save the people who place orders, receive quotations, or approve
            deliveries.
          </DialogDescription>
        </DialogHeader>
        <ContactForm
          action={action}
          state={state}
          pending={pending}
          customerId={customerId}
          submitLabel="Create contact"
        />
      </DialogContent>
    </Dialog>
  );
}

export function EditContactDialog({
  customerId,
  contact,
}: {
  customerId: string;
  contact: CustomerContactDTO;
}) {
  const [requestedOpen, setRequestedOpen] = useState(false);
  const [state, action, pending] = useActionState(
    updateCustomerContactAction,
    initialState,
  );

  return (
    <Dialog
      open={getActionDialogOpen(requestedOpen, state)}
      onOpenChange={setRequestedOpen}
    >
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          <Edit3 className="h-4 w-4" />
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit contact</DialogTitle>
          <DialogDescription>
            Update the contact details for this customer.
          </DialogDescription>
        </DialogHeader>
        <ContactForm
          action={action}
          state={state}
          pending={pending}
          customerId={customerId}
          contact={contact}
          submitLabel="Save changes"
          showCancel
          onCancel={() => setRequestedOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

export function SetPrimaryContactButton({
  customerId,
  contactId,
}: {
  customerId: string;
  contactId: string;
}) {
  const [state, action, pending] = useActionState(
    setPrimaryCustomerContactAction,
    initialState,
  );

  return (
    <form action={action} className="inline-flex">
      <input type="hidden" name="customerId" value={customerId} />
      <input type="hidden" name="contactId" value={contactId} />
      <Button type="submit" variant="outline" size="sm" disabled={pending}>
        <Check className="h-4 w-4" />
        {pending ? "Saving..." : "Set Primary"}
      </Button>
      {state.message && !state.ok ? (
        <span className="sr-only">{state.message}</span>
      ) : null}
    </form>
  );
}

function ContactForm({
  action,
  state,
  pending,
  customerId,
  contact,
  submitLabel,
  showCancel,
  onCancel,
}: {
  action: (formData: FormData) => void;
  state: CustomerActionState;
  pending: boolean;
  customerId: string;
  contact?: CustomerContactDTO;
  submitLabel: string;
  showCancel?: boolean;
  onCancel?: () => void;
}) {
  const formId = contact ? `contact-${contact.id}` : `contact-${customerId}-new`;

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="customerId" value={customerId} />
      {contact ? (
        <input type="hidden" name="contactId" value={contact.id} />
      ) : null}
      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>
          {state.message}
        </Alert>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Name" id={`${formId}-name`} error={state.fieldErrors?.name}>
          <Input
            id={`${formId}-name`}
            name="name"
            defaultValue={contact?.name ?? ""}
            required
          />
        </Field>
        <Field
          label="Position"
          id={`${formId}-position`}
          error={state.fieldErrors?.position}
        >
          <Input
            id={`${formId}-position`}
            name="position"
            defaultValue={contact?.position ?? ""}
          />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field
          label="Department"
          id={`${formId}-department`}
          error={state.fieldErrors?.department}
        >
          <Input
            id={`${formId}-department`}
            name="department"
            defaultValue={contact?.department ?? ""}
          />
        </Field>
        <Field label="Phone" id={`${formId}-phone`} error={state.fieldErrors?.phone}>
          <Input
            id={`${formId}-phone`}
            name="phone"
            defaultValue={contact?.phone ?? ""}
          />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Email" id={`${formId}-email`} error={state.fieldErrors?.email}>
          <Input
            id={`${formId}-email`}
            name="email"
            type="email"
            defaultValue={contact?.email ?? ""}
          />
        </Field>
        <Field
          label="Line ID"
          id={`${formId}-lineId`}
          error={state.fieldErrors?.lineId}
        >
          <Input
            id={`${formId}-lineId`}
            name="lineId"
            defaultValue={contact?.lineId ?? ""}
          />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Type" id={`${formId}-type`} error={state.fieldErrors?.type}>
          <select
            id={`${formId}-type`}
            name="type"
            defaultValue={contact?.type ?? "OTHER"}
            className="h-9 w-full rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {customerContactTypeValues.map((type) => (
              <option key={type} value={type}>
                {formatLabel(type)}
              </option>
            ))}
          </select>
        </Field>
        <div className="space-y-1.5 pt-6">
          <Label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              name="isPrimary"
              defaultChecked={contact?.isPrimary ?? false}
              className="h-4 w-4 rounded border-panel-border text-admin-orange focus:ring-admin-orange"
            />
            Primary contact
          </Label>
          <FieldError errors={state.fieldErrors?.isPrimary} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${formId}-notes`}>Notes</Label>
        <textarea
          id={`${formId}-notes`}
          name="notes"
          defaultValue={contact?.notes ?? ""}
          rows={3}
          className="flex w-full rounded-md border border-panel-border bg-white px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <FieldError errors={state.fieldErrors?.notes} />
      </div>

      <div className="flex justify-end gap-2">
        {showCancel ? (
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

function Field({
  label,
  id,
  error,
  children,
}: {
  label: string;
  id: string;
  error?: string[];
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      <FieldError errors={error} />
    </div>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  return errors?.[0] ? (
    <p className="text-xs text-destructive">{errors[0]}</p>
  ) : null;
}

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}
