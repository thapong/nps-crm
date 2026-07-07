"use client";

import { ArrowRightLeft } from "lucide-react";
import { convertLeadToCustomerAction } from "../actions";
import { Button } from "@/components/ui/button";

export function ConvertLeadButton({ leadId }: { leadId: string }) {
  return (
    <form action={convertLeadToCustomerAction}>
      <input type="hidden" name="leadId" value={leadId} />
      <Button type="submit">
        <ArrowRightLeft className="h-4 w-4" />
        Convert to customer
      </Button>
    </form>
  );
}
