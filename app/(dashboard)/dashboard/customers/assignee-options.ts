import type { CurrentUser } from "@/lib/auth";
import type { CustomerListDTO } from "@/lib/customers";
import type { CustomerAssigneeOption } from "./customer-dialogs";

export function buildAssigneeOptions(
  customers: CustomerListDTO[],
  session: CurrentUser,
) {
  const options = new Map<string, CustomerAssigneeOption>();

  options.set(session.id, {
    id: session.id,
    name: session.name,
    email: session.email,
  });

  for (const customer of customers) {
    if (!customer.assignee) continue;

    options.set(customer.assignee.id, customer.assignee);
  }

  return Array.from(options.values()).sort((left, right) =>
    left.name.localeCompare(right.name),
  );
}
