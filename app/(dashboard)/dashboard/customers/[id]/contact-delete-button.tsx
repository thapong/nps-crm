"use client";

import { useActionState, useState } from "react";
import { Trash2 } from "lucide-react";
import { deleteCustomerContactAction } from "../actions";
import { getActionDialogOpen } from "@/lib/dialog-state";
import type { CustomerActionState } from "@/lib/customers";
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

const initialState: CustomerActionState = {};

export function DeleteCustomerContactButton({
  customerId,
  contactId,
  contactLabel,
}: {
  customerId: string;
  contactId: string;
  contactLabel: string;
}) {
  const [requestedOpen, setRequestedOpen] = useState(false);
  const [state, action, pending] = useActionState(
    deleteCustomerContactAction,
    initialState,
  );

  return (
    <Dialog
      open={getActionDialogOpen(requestedOpen, state)}
      onOpenChange={setRequestedOpen}
    >
      <DialogTrigger asChild>
        <Button type="button" variant="destructive" size="sm">
          <Trash2 className="h-4 w-4" />
          Delete
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Delete contact</DialogTitle>
          <DialogDescription>
            This will permanently remove {contactLabel} from this customer.
          </DialogDescription>
        </DialogHeader>
        <form action={action} className="space-y-4">
          <input type="hidden" name="customerId" value={customerId} />
          <input type="hidden" name="contactId" value={contactId} />
          {state.message ? (
            <Alert variant={state.ok ? "default" : "destructive"}>
              {state.message}
            </Alert>
          ) : null}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRequestedOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? "Deleting..." : "Delete contact"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
