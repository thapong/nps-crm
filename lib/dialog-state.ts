import type { UserActionState } from "@/lib/validation/users";

export function getUserDialogOpen(
  requestedOpen: boolean,
  state: UserActionState,
) {
  return requestedOpen && !state.ok;
}
