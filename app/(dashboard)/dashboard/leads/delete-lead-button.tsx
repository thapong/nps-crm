"use client";

import { useActionState, useState } from "react";
import { Trash2 } from "lucide-react";
import { deleteLeadAction } from "./actions";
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
import type { LeadActionState } from "@/lib/leads";

const initialState: LeadActionState = {};

export function DeleteLeadButton({
  leadId,
  leadLabel,
}: {
  leadId: string;
  leadLabel: string;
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
    <DeleteLeadDialog
      key={formKey}
      requestedOpen={requestedOpen}
      onOpenChange={handleOpenChange}
      leadId={leadId}
      leadLabel={leadLabel}
    />
  );
}

function DeleteLeadDialog({
  requestedOpen,
  onOpenChange,
  leadId,
  leadLabel,
}: {
  requestedOpen: boolean;
  onOpenChange: (open: boolean) => void;
  leadId: string;
  leadLabel: string;
}) {
  const [state, action, pending] = useActionState(
    deleteLeadAction,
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
          <DialogTitle>Delete lead</DialogTitle>
          <DialogDescription>
            This will permanently remove {leadLabel} from the pipeline.
          </DialogDescription>
        </DialogHeader>
        <form action={action} className="space-y-4">
          <input type="hidden" name="leadId" value={leadId} />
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
              {pending ? "Deleting..." : "Delete lead"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
