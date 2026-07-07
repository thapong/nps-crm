"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import { addLeadActivityAction } from "./actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { LeadActionState } from "@/lib/leads";

const initialState: LeadActionState = {};

const activityTypes = [
  "NOTE",
  "CALL",
  "EMAIL",
  "MEETING",
] as const;

export function ActivityForm({ leadId }: { leadId: string }) {
  const [state, action, pending] = useActionState(
    addLeadActivityAction,
    initialState,
  );

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="leadId" value={leadId} />

      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>
          {state.message}
        </Alert>
      ) : null}

      <div className="grid gap-3 lg:grid-cols-[8rem_minmax(0,1fr)_10.5rem_auto] lg:items-start">
        <div className="space-y-1.5">
          <Label htmlFor={`activity-type-${leadId}`}>Type</Label>
          <select
            id={`activity-type-${leadId}`}
            name="type"
            defaultValue="NOTE"
            className="h-9 w-full rounded-md border border-panel-border bg-white px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {activityTypes.map((type) => (
              <option key={type} value={type}>
                {formatActivityType(type)}
              </option>
            ))}
          </select>
          <FieldError errors={state.fieldErrors?.type} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`activity-description-${leadId}`}>Description</Label>
          <textarea
            id={`activity-description-${leadId}`}
            name="description"
            rows={2}
            className="flex w-full rounded-md border border-panel-border bg-white px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="Summarize the update, call outcome, or next step."
            required
          />
          <FieldError errors={state.fieldErrors?.description} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`activity-follow-up-${leadId}`}>Follow-up</Label>
          <Input
            id={`activity-follow-up-${leadId}`}
            name="followUpDate"
            type="date"
          />
          <FieldError errors={state.fieldErrors?.followUpDate} />
        </div>

        <div className="lg:pt-6">
          <Button type="submit" disabled={pending} className="w-full lg:w-auto">
            <Plus className="h-4 w-4" />
            {pending ? "Saving..." : "Log activity"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  return errors?.[0] ? (
    <p className="text-xs text-destructive">{errors[0]}</p>
  ) : null;
}

function formatActivityType(type: (typeof activityTypes)[number]) {
  switch (type) {
    case "NOTE":
      return "Note";
    case "CALL":
      return "Call";
    case "EMAIL":
      return "Email";
    case "MEETING":
      return "Meeting";
  }
}
