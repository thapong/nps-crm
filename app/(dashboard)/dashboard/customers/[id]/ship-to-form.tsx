"use client";

import { useActionState } from "react";
import type { ReactNode } from "react";
import { addCustomerShipToAction } from "../actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CustomerActionState } from "@/lib/customers";

const initialState: CustomerActionState = {};

export function CustomerShipToForm({
  customerId,
}: {
  customerId: string;
}) {
  const fieldId = (field: string) => `${customerId}-${field}`;
  const [state, action, pending] = useActionState(
    addCustomerShipToAction,
    initialState,
  );

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="customerId" value={customerId} />
      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>
          {state.message}
        </Alert>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Name" id={fieldId("name")} error={state.fieldErrors?.name} required>
          <Input id={fieldId("name")} name="name" />
        </Field>
        <Field label="Contact name" id={fieldId("contactName")} error={state.fieldErrors?.contactName}>
          <Input id={fieldId("contactName")} name="contactName" />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Phone" id={fieldId("phone")} error={state.fieldErrors?.phone}>
          <Input id={fieldId("phone")} name="phone" />
        </Field>
        <Field label="Postal code" id={fieldId("postalCode")} error={state.fieldErrors?.postalCode}>
          <Input id={fieldId("postalCode")} name="postalCode" />
        </Field>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={fieldId("ship-address")}>Address</Label>
        <textarea
          id={fieldId("ship-address")}
          name="address"
          rows={3}
          required
          className="flex w-full rounded-md border border-panel-border bg-white px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <FieldError errors={state.fieldErrors?.address} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Province" id={fieldId("province")} error={state.fieldErrors?.province}>
          <Input id={fieldId("province")} name="province" />
        </Field>
        <Field label="City" id={fieldId("city")} error={state.fieldErrors?.city}>
          <Input id={fieldId("city")} name="city" />
        </Field>
        <div className="space-y-1.5 pt-6">
          <Label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              name="isDefault"
              className="h-4 w-4 rounded border-panel-border text-admin-orange focus:ring-admin-orange"
            />
            Default ship-to
          </Label>
          <FieldError errors={state.fieldErrors?.isDefault} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={fieldId("deliveryInstruction")}>
          Delivery instruction
        </Label>
        <textarea
          id={fieldId("deliveryInstruction")}
          name="deliveryInstruction"
          rows={3}
          className="flex w-full rounded-md border border-panel-border bg-white px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <FieldError errors={state.fieldErrors?.deliveryInstruction} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={fieldId("ship-notes")}>Notes</Label>
        <textarea
          id={fieldId("ship-notes")}
          name="notes"
          rows={3}
          className="flex w-full rounded-md border border-panel-border bg-white px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <FieldError errors={state.fieldErrors?.notes} />
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Add ship-to"}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  id,
  error,
  required,
  children,
}: {
  label: string;
  id: string;
  error?: string[];
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {required ? " *" : ""}
      </Label>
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
