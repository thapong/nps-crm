"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { updateCustomerAction } from "../../actions";
import { CustomerForm } from "../../customer-dialogs";
import type { CustomerAssigneeOption } from "../../customer-dialogs";
import type { CustomerActionState, CustomerListDTO } from "@/lib/customers";

const initialState: CustomerActionState = {};

export function CustomerEditForm({
  customer,
  assigneeOptions,
}: {
  customer: CustomerListDTO;
  assigneeOptions: CustomerAssigneeOption[];
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(
    updateCustomerAction,
    initialState,
  );

  return (
    <CustomerForm
      action={action}
      state={state}
      pending={pending}
      submitLabel="Save changes"
      customer={customer}
      assigneeOptions={assigneeOptions}
      showCancel
      onCancel={() => router.push(`/dashboard/customers/${customer.id}`)}
    />
  );
}
