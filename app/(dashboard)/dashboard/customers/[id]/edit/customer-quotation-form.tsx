"use client";

import { useActionState } from "react";
import { updateCustomerAction } from "../../actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CustomerActionState, CustomerListDTO } from "@/lib/customers";

const initialState: CustomerActionState = {};

const paymentMethodValues = ["CASH", "TRANSFER", "CHEQUE", "CREDIT_CARD"] as const;
const vatModeValues = ["EXCLUDED", "INCLUDED", "NO_VAT"] as const;

export function CustomerQuotationForm({
  customer,
}: {
  customer: CustomerListDTO;
}) {
  const [state, action, pending] = useActionState(
    updateCustomerAction,
    initialState,
  );

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="customerId" value={customer.id} />
      <input type="hidden" name="customerType" value={customer.customerType} />
      <input type="hidden" name="companyName" value={customer.companyName} />
      <input type="hidden" name="taxId" value={customer.taxId ?? ""} />
      <input type="hidden" name="branchType" value={customer.branchType} />
      <input type="hidden" name="branchCode" value={customer.branchCode ?? ""} />
      <input type="hidden" name="branchName" value={customer.branchName ?? ""} />
      <input type="hidden" name="billingAddress" value={customer.billingAddress} />
      <input type="hidden" name="billingProvince" value={customer.billingProvince ?? ""} />
      <input type="hidden" name="billingCity" value={customer.billingCity ?? ""} />
      <input type="hidden" name="billingPostalCode" value={customer.billingPostalCode ?? ""} />
      <input type="hidden" name="source" value={customer.source ?? ""} />
      <input type="hidden" name="status" value={customer.status} />
      <input type="hidden" name="priceLevel" value={customer.priceLevel ?? ""} />
      <input type="hidden" name="currency" value={customer.currency} />
      <input type="hidden" name="notes" value={customer.notes ?? ""} />
      <input type="hidden" name="assigneeId" value={customer.assignee?.id ?? ""} />

      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>{state.message}</Alert>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Payment terms" id={`customer-${customer.id}-paymentTerms`}>
          <Input
            id={`customer-${customer.id}-paymentTerms`}
            name="paymentTerms"
            defaultValue={customer.paymentTerms ?? ""}
          />
        </Field>
        <Field label="Payment method" id={`customer-${customer.id}-paymentMethod`}>
          <select
            id={`customer-${customer.id}-paymentMethod`}
            name="paymentMethod"
            defaultValue={customer.paymentMethod ?? ""}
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
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Credit limit" id={`customer-${customer.id}-creditLimit`}>
          <Input
            id={`customer-${customer.id}-creditLimit`}
            name="creditLimit"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            defaultValue={customer.creditLimit ?? ""}
          />
        </Field>
        <Field label="VAT mode" id={`customer-${customer.id}-vatMode`}>
          <select
            id={`customer-${customer.id}-vatMode`}
            name="vatMode"
            defaultValue={customer.vatMode}
            className="h-9 w-full rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {vatModeValues.map((value) => (
              <option key={value} value={value}>
                {formatLabel(value)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Validity days" id={`customer-${customer.id}-defaultValidityDays`}>
          <Input
            id={`customer-${customer.id}-defaultValidityDays`}
            name="defaultValidityDays"
            type="number"
            min="1"
            step="1"
            defaultValue={customer.defaultValidityDays}
            required
          />
        </Field>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-sm border border-panel-border bg-workspace px-3 py-2">
        <Label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            name="withholdingTax"
            defaultChecked={customer.withholdingTax}
            className="h-4 w-4 rounded border-panel-border text-admin-orange focus:ring-admin-orange"
          />
          Withholding tax
        </Label>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save quotation"}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}
