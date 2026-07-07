export const customerWorkspaceTabs = [
  "summary",
  "contacts",
  "ship-to",
  "quotation",
] as const;

export type CustomerWorkspaceTab = (typeof customerWorkspaceTabs)[number];

export function readCustomerWorkspaceTab(
  value: string | undefined,
): CustomerWorkspaceTab {
  return customerWorkspaceTabs.includes(value as CustomerWorkspaceTab)
    ? (value as CustomerWorkspaceTab)
    : "summary";
}
