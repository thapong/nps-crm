import type { UserRole } from "@/lib/validation/users";

type LeadAccessInput = {
  role: UserRole;
  userId: string;
  createdById: string;
};

function canAccessLead(input: LeadAccessInput) {
  return input.role === "ADMIN" || input.userId === input.createdById;
}

export function canViewLead(input: LeadAccessInput) {
  return canAccessLead(input);
}

export function canEditLead(input: LeadAccessInput) {
  return canAccessLead(input);
}

export function canDeleteLead(input: LeadAccessInput) {
  return canAccessLead(input);
}
