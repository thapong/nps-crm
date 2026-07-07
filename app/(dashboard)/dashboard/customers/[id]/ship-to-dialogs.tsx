"use client";

import type { ReactNode } from "react";
import { useActionState, useState } from "react";
import { Check, Edit3, Plus } from "lucide-react";
import {
  addCustomerShipToAction,
  setDefaultCustomerShipToAction,
  updateCustomerShipToAction,
} from "../actions";
import { getActionDialogOpen } from "@/lib/dialog-state";
import type {
  CustomerActionState,
  CustomerShipToDTO,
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

export function CreateShipToDialog({ customerId }: { customerId: string }) {
  const [requestedOpen, setRequestedOpen] = useState(false);
  const [state, action, pending] = useActionState(
    addCustomerShipToAction,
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
          Add Ship-to
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add ship-to</DialogTitle>
          <DialogDescription>
            Save delivery locations for branches, warehouses, and receiving
            points.
          </DialogDescription>
        </DialogHeader>
        <ShipToForm
          action={action}
          state={state}
          pending={pending}
          customerId={customerId}
          submitLabel="Create ship-to"
        />
      </DialogContent>
    </Dialog>
  );
}

export function EditShipToDialog({
  customerId,
  shipTo,
}: {
  customerId: string;
  shipTo: CustomerShipToDTO;
}) {
  const [requestedOpen, setRequestedOpen] = useState(false);
  const [state, action, pending] = useActionState(
    updateCustomerShipToAction,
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
          <DialogTitle>Edit ship-to</DialogTitle>
          <DialogDescription>
            Update this delivery location and its receiving details.
          </DialogDescription>
        </DialogHeader>
        <ShipToForm
          action={action}
          state={state}
          pending={pending}
          customerId={customerId}
          shipTo={shipTo}
          submitLabel="Save changes"
          showCancel
          onCancel={() => setRequestedOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

export function SetDefaultShipToButton({
  customerId,
  shipToId,
}: {
  customerId: string;
  shipToId: string;
}) {
  const [state, action, pending] = useActionState(
    setDefaultCustomerShipToAction,
    initialState,
  );

  return (
    <form action={action} className="inline-flex">
      <input type="hidden" name="customerId" value={customerId} />
      <input type="hidden" name="shipToId" value={shipToId} />
      <Button type="submit" variant="outline" size="sm" disabled={pending}>
        <Check className="h-4 w-4" />
        {pending ? "Saving..." : "Set Default"}
      </Button>
      {state.message && !state.ok ? (
        <span className="sr-only">{state.message}</span>
      ) : null}
    </form>
  );
}

function ShipToForm({
  action,
  state,
  pending,
  customerId,
  shipTo,
  submitLabel,
  showCancel,
  onCancel,
}: {
  action: (formData: FormData) => void;
  state: CustomerActionState;
  pending: boolean;
  customerId: string;
  shipTo?: CustomerShipToDTO;
  submitLabel: string;
  showCancel?: boolean;
  onCancel?: () => void;
}) {
  const formId = shipTo ? `ship-to-${shipTo.id}` : `ship-to-${customerId}-new`;

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="customerId" value={customerId} />
      {shipTo ? <input type="hidden" name="shipToId" value={shipTo.id} /> : null}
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
            defaultValue={shipTo?.name ?? ""}
            required
          />
        </Field>
        <Field
          label="Contact name"
          id={`${formId}-contactName`}
          error={state.fieldErrors?.contactName}
        >
          <Input
            id={`${formId}-contactName`}
            name="contactName"
            defaultValue={shipTo?.contactName ?? ""}
          />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Phone" id={`${formId}-phone`} error={state.fieldErrors?.phone}>
          <Input
            id={`${formId}-phone`}
            name="phone"
            defaultValue={shipTo?.phone ?? ""}
          />
        </Field>
        <Field
          label="Postal code"
          id={`${formId}-postalCode`}
          error={state.fieldErrors?.postalCode}
        >
          <Input
            id={`${formId}-postalCode`}
            name="postalCode"
            defaultValue={shipTo?.postalCode ?? ""}
          />
        </Field>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${formId}-address`}>Address</Label>
        <textarea
          id={`${formId}-address`}
          name="address"
          defaultValue={shipTo?.address ?? ""}
          rows={3}
          required
          className="flex w-full rounded-md border border-panel-border bg-white px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <FieldError errors={state.fieldErrors?.address} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Field
          label="Province"
          id={`${formId}-province`}
          error={state.fieldErrors?.province}
        >
          <Input
            id={`${formId}-province`}
            name="province"
            defaultValue={shipTo?.province ?? ""}
          />
        </Field>
        <Field label="City" id={`${formId}-city`} error={state.fieldErrors?.city}>
          <Input
            id={`${formId}-city`}
            name="city"
            defaultValue={shipTo?.city ?? ""}
          />
        </Field>
        <div className="space-y-1.5 pt-6">
          <Label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              name="isDefault"
              defaultChecked={shipTo?.isDefault ?? false}
              className="h-4 w-4 rounded border-panel-border text-admin-orange focus:ring-admin-orange"
            />
            Default ship-to
          </Label>
          <FieldError errors={state.fieldErrors?.isDefault} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${formId}-deliveryInstruction`}>
          Delivery instruction
        </Label>
        <textarea
          id={`${formId}-deliveryInstruction`}
          name="deliveryInstruction"
          defaultValue={shipTo?.deliveryInstruction ?? ""}
          rows={3}
          className="flex w-full rounded-md border border-panel-border bg-white px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <FieldError errors={state.fieldErrors?.deliveryInstruction} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${formId}-notes`}>Notes</Label>
        <textarea
          id={`${formId}-notes`}
          name="notes"
          defaultValue={shipTo?.notes ?? ""}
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
