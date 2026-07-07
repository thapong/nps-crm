import type { UserActionState } from "@/lib/validation/users";

type BasicActionState = {
  ok?: boolean;
};

export function getActionDialogOpen(
  requestedOpen: boolean,
  state: BasicActionState,
) {
  return requestedOpen && !state.ok;
}

export function getUserDialogOpen(
  requestedOpen: boolean,
  state: UserActionState,
) {
  return getActionDialogOpen(requestedOpen, state);
}
