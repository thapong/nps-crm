import type { UserRole, UserStatus } from "@/lib/validation/users";

type AdminAccessChangeInput = {
  isSelf: boolean;
  activeAdminCount: number;
  nextRole: UserRole;
  nextStatus: UserStatus;
};

export function canChangeOwnAdminAccess(input: AdminAccessChangeInput) {
  const keepsActiveAdminAccess =
    input.nextRole === "ADMIN" && input.nextStatus === "ACTIVE";

  if (input.isSelf && input.activeAdminCount <= 1 && !keepsActiveAdminAccess) {
    return {
      allowed: false,
      reason: "You cannot remove the only active Admin account.",
    };
  }

  return { allowed: true, reason: undefined };
}
