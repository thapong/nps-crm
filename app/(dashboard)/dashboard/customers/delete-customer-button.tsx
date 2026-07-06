"use client";

import { useActionState, useState } from "react";
import { Trash2 } from "lucide-react";
import { deleteCustomerAction } from "./actions";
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
import type { CustomerActionState } from "@/lib/customers";

const initialState: CustomerActionState = {};

export function DeleteCustomerButton({
  customerId,
  customerLabel,
}: {
  customerId: string;
  customerLabel: string;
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
    <DeleteCustomerDialog
      key={formKey}
      requestedOpen={requestedOpen}
      onOpenChange={handleOpenChange}
      customerId={customerId}
      customerLabel={customerLabel}
    />
  );
}

function DeleteCustomerDialog({
  requestedOpen,
  onOpenChange,
  customerId,
  customerLabel,
}: {
  requestedOpen: boolean;
  onOpenChange: (open: boolean) => void;
  customerId: string;
  customerLabel: string;
}) {
  const [state, action, pending] = useActionState(
    deleteCustomerAction,
    initialState,
  );

  return (
    <Dialog open={requestedOpen && !state.ok} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button type="button" variant="destructive" size="sm">
          <Trash2 className="h-4 w-4" />
          Delete
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Delete customer</DialogTitle>
          <DialogDescription>
            This will permanently remove {customerLabel} from the CRM.
          </DialogDescription>
        </DialogHeader>
        <form action={action} className="space-y-4">
          <input type="hidden" name="customerId" value={customerId} />
          {state.message ? (
            <Alert variant={state.ok ? "default" : "destructive"}>
              {state.message}
            </Alert>
          ) : null}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? "Deleting..." : "Delete customer"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
