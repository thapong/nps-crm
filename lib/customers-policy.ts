type CustomerAccessInput = {
  role: "ADMIN" | "USER";
  userId: string;
  createdById: string;
};

function canAccessCustomer(input: CustomerAccessInput) {
  return input.role === "ADMIN" || input.userId === input.createdById;
}

export function canViewCustomer(input: CustomerAccessInput) {
  return canAccessCustomer(input);
}

export function canEditCustomer(input: CustomerAccessInput) {
  return canAccessCustomer(input);
}

export function canDeleteCustomer(input: CustomerAccessInput) {
  return canAccessCustomer(input);
}
