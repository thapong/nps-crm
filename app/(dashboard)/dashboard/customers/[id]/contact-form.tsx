"use client";

import { useActionState } from "react";
import type { ReactNode } from "react";
import { addCustomerContactAction } from "../actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CustomerActionState } from "@/lib/customers";

const initialState: CustomerActionState = {};

const customerContactTypeValues = [
  "PURCHASING",
  "ACCOUNTING",
  "DELIVERY",
  "DECISION_MAKER",
  "OTHER",
] as const;

export function CustomerContactForm({
  customerId,
}: {
  customerId: string;
}) {
  const fieldId = (field: string) => `${customerId}-${field}`;
  const [state, action, pending] = useActionState(
    addCustomerContactAction,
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
        <Field label="Position" id={fieldId("position")} error={state.fieldErrors?.position}>
          <Input id={fieldId("position")} name="position" />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Department" id={fieldId("department")} error={state.fieldErrors?.department}>
          <Input id={fieldId("department")} name="department" />
        </Field>
        <Field label="Phone" id={fieldId("phone")} error={state.fieldErrors?.phone}>
          <Input id={fieldId("phone")} name="phone" />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Email" id={fieldId("email")} error={state.fieldErrors?.email}>
          <Input id={fieldId("email")} name="email" type="email" />
        </Field>
        <Field label="Line ID" id={fieldId("lineId")} error={state.fieldErrors?.lineId}>
          <Input id={fieldId("lineId")} name="lineId" />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Type" id={fieldId("type")} error={state.fieldErrors?.type}>
          <select
            id={fieldId("type")}
            name="type"
            defaultValue="OTHER"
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
              className="h-4 w-4 rounded border-panel-border text-admin-orange focus:ring-admin-orange"
            />
            Primary contact
          </Label>
          <FieldError errors={state.fieldErrors?.isPrimary} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${customerId}-contact-notes`}>Notes</Label>
        <textarea
          id={`${customerId}-contact-notes`}
          name="notes"
          rows={3}
          className="flex w-full rounded-md border border-panel-border bg-white px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <FieldError errors={state.fieldErrors?.notes} />
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Add contact"}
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

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}
