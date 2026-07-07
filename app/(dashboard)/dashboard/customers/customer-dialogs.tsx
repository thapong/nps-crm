"use client";

import type { ReactNode } from "react";
import { useActionState, useState } from "react";
import { Edit3 } from "lucide-react";
import {
  createCustomerAction,
  updateCustomerAction,
} from "./actions";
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
import type { CustomerActionState, CustomerListDTO } from "@/lib/customers";

const initialState: CustomerActionState = {};

const customerStatusValues = [
  "ACTIVE",
  "INACTIVE",
  "HOLD",
  "BLACKLIST",
] as const;

const customerTypeValues = [
  "COMPANY",
  "INDIVIDUAL",
  "GOVERNMENT",
] as const;

const branchTypeValues = ["HEAD_OFFICE", "BRANCH"] as const;
const paymentMethodValues = ["CASH", "TRANSFER", "CHEQUE", "CREDIT_CARD"] as const;
const vatModeValues = ["EXCLUDED", "INCLUDED", "NO_VAT"] as const;

export type CustomerAssigneeOption = {
  id: string;
  name: string;
  email: string;
};

export function CreateCustomerDialog({
  assigneeOptions,
  defaultAssigneeId,
  children,
}: {
  assigneeOptions: CustomerAssigneeOption[];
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
    <CreateCustomerDialogState
      key={formKey}
      requestedOpen={requestedOpen}
      onOpenChange={handleOpenChange}
      assigneeOptions={assigneeOptions}
      defaultAssigneeId={defaultAssigneeId}
    >
      {children}
    </CreateCustomerDialogState>
  );
}

function CreateCustomerDialogState({
  requestedOpen,
  onOpenChange,
  assigneeOptions,
  defaultAssigneeId,
  children,
}: {
  requestedOpen: boolean;
  onOpenChange: (open: boolean) => void;
  assigneeOptions: CustomerAssigneeOption[];
  defaultAssigneeId: string;
  children: ReactNode;
}) {
  const [state, action, pending] = useActionState(
    createCustomerAction,
    initialState,
  );

  return (
    <Dialog open={requestedOpen && !state.ok} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create customer</DialogTitle>
          <DialogDescription>
            Capture the customer profile, quotation defaults, and billing data.
          </DialogDescription>
        </DialogHeader>
        <CustomerForm
          action={action}
          state={state}
          pending={pending}
          submitLabel="Create customer"
          assigneeOptions={assigneeOptions}
          defaultAssigneeId={defaultAssigneeId}
        />
      </DialogContent>
    </Dialog>
  );
}

export function EditCustomerDialog({
  customer,
  assigneeOptions,
}: {
  customer: CustomerListDTO;
  assigneeOptions: CustomerAssigneeOption[];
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
    <EditCustomerDialogState
      key={formKey}
      requestedOpen={requestedOpen}
      onOpenChange={handleOpenChange}
      customer={customer}
      assigneeOptions={assigneeOptions}
    >
      <Button type="button" variant="outline" size="sm">
        <Edit3 className="h-4 w-4" />
        Edit
      </Button>
    </EditCustomerDialogState>
  );
}

function EditCustomerDialogState({
  requestedOpen,
  onOpenChange,
  customer,
  assigneeOptions,
  children,
}: {
  requestedOpen: boolean;
  onOpenChange: (open: boolean) => void;
  customer: CustomerListDTO;
  assigneeOptions: CustomerAssigneeOption[];
  children: ReactNode;
}) {
  const [state, action, pending] = useActionState(
    updateCustomerAction,
    initialState,
  );

  return (
    <Dialog open={requestedOpen && !state.ok} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit customer</DialogTitle>
          <DialogDescription>
            Update the customer record and quotation defaults.
          </DialogDescription>
        </DialogHeader>
        <CustomerForm
          action={action}
          state={state}
          pending={pending}
          submitLabel="Save changes"
          customer={customer}
          assigneeOptions={assigneeOptions}
          showCancel
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

export function CustomerForm({
  action,
  state,
  pending,
  submitLabel,
  customer,
  assigneeOptions,
  defaultAssigneeId,
  showCancel,
  onCancel,
}: {
  action: (formData: FormData) => void;
  state: CustomerActionState;
  pending: boolean;
  submitLabel: string;
  customer?: CustomerListDTO;
  assigneeOptions: CustomerAssigneeOption[];
  defaultAssigneeId?: string;
  showCancel?: boolean;
  onCancel?: () => void;
}) {
  const formId = customer ? `customer-${customer.id}` : "customer-new";

  return (
    <form action={action} className="space-y-4">
      {customer ? (
        <input type="hidden" name="customerId" value={customer.id} />
      ) : null}
      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>
          {state.message}
        </Alert>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Company name" id={`${formId}-companyName`} error={state.fieldErrors?.companyName}>
          <Input
            id={`${formId}-companyName`}
            name="companyName"
            defaultValue={customer?.companyName ?? ""}
            required
          />
        </Field>

        <Field label="Customer type" id={`${formId}-customerType`} error={state.fieldErrors?.customerType}>
          <select
            id={`${formId}-customerType`}
            name="customerType"
            defaultValue={customer?.customerType ?? "COMPANY"}
            className="h-9 w-full rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {customerTypeValues.map((type) => (
              <option key={type} value={type}>
                {formatLabel(type)}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Status" id={`${formId}-status`} error={state.fieldErrors?.status}>
          <select
            id={`${formId}-status`}
            name="status"
            defaultValue={customer?.status ?? "ACTIVE"}
            className="h-9 w-full rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {customerStatusValues.map((status) => (
              <option key={status} value={status}>
                {formatLabel(status)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Assignee" id={`${formId}-assigneeId`} error={state.fieldErrors?.assigneeId}>
          <select
            id={`${formId}-assigneeId`}
            name="assigneeId"
            defaultValue={customer?.assignee?.id ?? defaultAssigneeId ?? ""}
            className="h-9 w-full rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Assign to current user</option>
            {assigneeOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name} {option.email ? `(${option.email})` : ""}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Price level" id={`${formId}-priceLevel`} error={state.fieldErrors?.priceLevel}>
          <Input
            id={`${formId}-priceLevel`}
            name="priceLevel"
            defaultValue={customer?.priceLevel ?? ""}
          />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Tax ID" id={`${formId}-taxId`} error={state.fieldErrors?.taxId}>
          <Input id={`${formId}-taxId`} name="taxId" defaultValue={customer?.taxId ?? ""} />
        </Field>
        <Field label="Branch type" id={`${formId}-branchType`} error={state.fieldErrors?.branchType}>
          <select
            id={`${formId}-branchType`}
            name="branchType"
            defaultValue={customer?.branchType ?? "HEAD_OFFICE"}
            className="h-9 w-full rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {branchTypeValues.map((type) => (
              <option key={type} value={type}>
                {formatLabel(type)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Branch code" id={`${formId}-branchCode`} error={state.fieldErrors?.branchCode}>
          <Input
            id={`${formId}-branchCode`}
            name="branchCode"
            defaultValue={customer?.branchCode ?? ""}
          />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Branch name" id={`${formId}-branchName`} error={state.fieldErrors?.branchName}>
          <Input
            id={`${formId}-branchName`}
            name="branchName"
            defaultValue={customer?.branchName ?? ""}
          />
        </Field>
        <Field label="Source" id={`${formId}-source`} error={state.fieldErrors?.source}>
          <Input id={`${formId}-source`} name="source" defaultValue={customer?.source ?? ""} />
        </Field>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${formId}-billingAddress`}>Billing address</Label>
        <textarea
          id={`${formId}-billingAddress`}
          name="billingAddress"
          defaultValue={customer?.billingAddress ?? ""}
          rows={3}
          required
          className="flex w-full rounded-md border border-panel-border bg-white px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <FieldError errors={state.fieldErrors?.billingAddress} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Billing province" id={`${formId}-billingProvince`} error={state.fieldErrors?.billingProvince}>
          <Input
            id={`${formId}-billingProvince`}
            name="billingProvince"
            defaultValue={customer?.billingProvince ?? ""}
          />
        </Field>
        <Field label="Billing city" id={`${formId}-billingCity`} error={state.fieldErrors?.billingCity}>
          <Input
            id={`${formId}-billingCity`}
            name="billingCity"
            defaultValue={customer?.billingCity ?? ""}
          />
        </Field>
        <Field label="Billing postal code" id={`${formId}-billingPostalCode`} error={state.fieldErrors?.billingPostalCode}>
          <Input
            id={`${formId}-billingPostalCode`}
            name="billingPostalCode"
            defaultValue={customer?.billingPostalCode ?? ""}
          />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Payment terms" id={`${formId}-paymentTerms`} error={state.fieldErrors?.paymentTerms}>
          <Input
            id={`${formId}-paymentTerms`}
            name="paymentTerms"
            defaultValue={customer?.paymentTerms ?? ""}
          />
        </Field>
        <Field label="Payment method" id={`${formId}-paymentMethod`} error={state.fieldErrors?.paymentMethod}>
          <select
            id={`${formId}-paymentMethod`}
            name="paymentMethod"
            defaultValue={customer?.paymentMethod ?? ""}
            className="h-9 w-full rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Not specified</option>
            {paymentMethodValues.map((value) => (
              <option key={value} value={value}>
                {formatLabel(value)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Credit limit" id={`${formId}-creditLimit`} error={state.fieldErrors?.creditLimit}>
          <Input
            id={`${formId}-creditLimit`}
            name="creditLimit"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            defaultValue={customer?.creditLimit ?? ""}
          />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Currency" id={`${formId}-currency`} error={state.fieldErrors?.currency}>
          <Input
            id={`${formId}-currency`}
            name="currency"
            defaultValue={customer?.currency ?? "THB"}
            required
          />
        </Field>
        <Field label="VAT mode" id={`${formId}-vatMode`} error={state.fieldErrors?.vatMode}>
          <select
            id={`${formId}-vatMode`}
            name="vatMode"
            defaultValue={customer?.vatMode ?? "EXCLUDED"}
            className="h-9 w-full rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {vatModeValues.map((value) => (
              <option key={value} value={value}>
                {formatLabel(value)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Validity days" id={`${formId}-defaultValidityDays`} error={state.fieldErrors?.defaultValidityDays}>
          <Input
            id={`${formId}-defaultValidityDays`}
            name="defaultValidityDays"
            type="number"
            min="1"
            step="1"
            defaultValue={customer?.defaultValidityDays ?? 15}
            required
          />
        </Field>
      </div>

      <div className="space-y-1.5">
        <Label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            name="withholdingTax"
            defaultChecked={customer?.withholdingTax ?? false}
            className="h-4 w-4 rounded border-panel-border text-admin-orange focus:ring-admin-orange"
          />
          Withholding tax
        </Label>
        <FieldError errors={state.fieldErrors?.withholdingTax} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${formId}-notes`}>Notes</Label>
        <textarea
          id={`${formId}-notes`}
          name="notes"
          defaultValue={customer?.notes ?? ""}
          rows={4}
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
