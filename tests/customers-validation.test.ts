import { describe, expect, it } from "vitest";
import {
  customerBranchTypeSchema,
  customerContactSchema,
  customerContactTypeSchema,
  customerFormSchema,
  customerListFiltersSchema,
  customerPaymentMethodSchema,
  customerShipToSchema,
  customerStatusSchema,
  customerTypeSchema,
  customerVatModeSchema,
} from "@/lib/validation/customers";
import {
  canDeleteCustomer,
  canEditCustomer,
  canViewCustomer,
} from "@/lib/customers-policy";

describe("customerFormSchema", () => {
  it("defines customer enum values from the customer spec", () => {
    expect(customerTypeSchema.options).toEqual([
      "COMPANY",
      "INDIVIDUAL",
      "GOVERNMENT",
    ]);
    expect(customerStatusSchema.options).toEqual([
      "ACTIVE",
      "INACTIVE",
      "HOLD",
      "BLACKLIST",
    ]);
    expect(customerBranchTypeSchema.options).toEqual([
      "HEAD_OFFICE",
      "BRANCH",
    ]);
    expect(customerPaymentMethodSchema.options).toEqual([
      "CASH",
      "TRANSFER",
      "CHEQUE",
      "CREDIT_CARD",
    ]);
    expect(customerVatModeSchema.options).toEqual([
      "EXCLUDED",
      "INCLUDED",
      "NO_VAT",
    ]);
    expect(customerContactTypeSchema.options).toEqual([
      "PURCHASING",
      "ACCOUNTING",
      "DELIVERY",
      "DECISION_MAKER",
      "OTHER",
    ]);
  });

  it("normalizes customer fields for quotation-ready records", () => {
    const result = customerFormSchema.parse({
      customerType: "company",
      companyName: "  Acme Trading  ",
      taxId: "  0105559999999  ",
      branchType: "head_office",
      branchCode: "",
      branchName: "  Main  ",
      billingAddress: "  99 Rama 9 Road  ",
      billingProvince: "  Bangkok  ",
      billingCity: "  Huai Khwang  ",
      billingPostalCode: "  10310  ",
      source: "  Referral  ",
      status: "active",
      paymentTerms: "  Credit 30  ",
      paymentMethod: "transfer",
      creditLimit: " 50000 ",
      priceLevel: "  Standard  ",
      currency: " thb ",
      vatMode: "excluded",
      withholdingTax: "on",
      defaultValidityDays: "15",
      notes: "  Key account  ",
      assigneeId: "  user-1  ",
    });

    expect(result).toMatchObject({
      customerType: "COMPANY",
      companyName: "Acme Trading",
      taxId: "0105559999999",
      branchType: "HEAD_OFFICE",
      branchCode: undefined,
      branchName: "Main",
      billingAddress: "99 Rama 9 Road",
      status: "ACTIVE",
      paymentTerms: "Credit 30",
      paymentMethod: "TRANSFER",
      creditLimit: 50000,
      priceLevel: "Standard",
      currency: "THB",
      vatMode: "EXCLUDED",
      withholdingTax: true,
      defaultValidityDays: 15,
      notes: "Key account",
      assigneeId: "user-1",
    });
  });

  it("requires billing address and positive validity days", () => {
    const result = customerFormSchema.safeParse({
      customerType: "COMPANY",
      companyName: "Acme Trading",
      billingAddress: "",
      status: "ACTIVE",
      creditLimit: "0",
      defaultValidityDays: "0",
      currency: "THB",
      vatMode: "EXCLUDED",
      withholdingTax: "",
    });

    expect(result.success).toBe(false);
  });

  it("defaults branch type, currency, and validity days", () => {
    const result = customerFormSchema.parse({
      customerType: "COMPANY",
      companyName: "Acme Trading",
      billingAddress: "99 Rama 9 Road",
      status: "ACTIVE",
      vatMode: "EXCLUDED",
      withholdingTax: "",
    });

    expect(result).toMatchObject({
      branchType: "HEAD_OFFICE",
      currency: "THB",
      defaultValidityDays: 15,
    });
  });

  it("rejects negative credit limits", () => {
    expect(
      customerFormSchema.safeParse({
        customerType: "COMPANY",
        companyName: "Acme Trading",
        billingAddress: "99 Rama 9 Road",
        status: "ACTIVE",
        creditLimit: "-1",
        vatMode: "EXCLUDED",
        withholdingTax: "",
      }).success,
    ).toBe(false);
  });

  it("treats null checkbox values as false", () => {
    const formResult = customerFormSchema.parse({
      customerType: "COMPANY",
      companyName: "Acme Trading",
      billingAddress: "99 Rama 9 Road",
      status: "ACTIVE",
      vatMode: "EXCLUDED",
      withholdingTax: null,
    });

    const contactResult = customerContactSchema.parse({
      name: "Jane",
      phone: "0812345678",
      email: "",
      type: "OTHER",
      isPrimary: null,
    });

    const shipToResult = customerShipToSchema.parse({
      name: "Warehouse",
      address: "99 Rama 9 Road",
      isDefault: null,
    });

    expect(formResult.withholdingTax).toBe(false);
    expect(contactResult.isPrimary).toBe(false);
    expect(shipToResult.isDefault).toBe(false);
  });
});

describe("customerContactSchema", () => {
  it("normalizes contact fields", () => {
    const result = customerContactSchema.parse({
      name: "  Jane  ",
      phone: "",
      email: " Jane@Example.COM ",
      type: "purchasing",
      isPrimary: "on",
    });

    expect(result).toMatchObject({
      name: "Jane",
      phone: undefined,
      email: "jane@example.com",
      type: "PURCHASING",
      isPrimary: true,
    });
  });

  it("rejects a blank contact name", () => {
    expect(
      customerContactSchema.safeParse({
        name: "",
        phone: "021111111",
        email: "",
        type: "PURCHASING",
      }).success,
    ).toBe(false);
  });

  it("requires at least one contact channel", () => {
    expect(
      customerContactSchema.safeParse({
        name: "Jane",
        phone: "",
        email: "",
        type: "PURCHASING",
      }).success,
    ).toBe(false);
  });
});

describe("customerShipToSchema", () => {
  it("normalizes ship-to fields", () => {
    const result = customerShipToSchema.parse({
      name: "  Warehouse Bangna  ",
      contactName: "  Delivery Team  ",
      phone: "  021111111  ",
      address: "  Bangna-Trad Road  ",
      province: "  Bangkok  ",
      city: "  Bang Na  ",
      postalCode: "  10260  ",
      isDefault: "on",
      deliveryInstruction: "  Call before delivery  ",
      notes: "",
    });

    expect(result).toMatchObject({
      name: "Warehouse Bangna",
      address: "Bangna-Trad Road",
      isDefault: true,
      deliveryInstruction: "Call before delivery",
    });
  });

  it("rejects a blank ship-to name", () => {
    expect(
      customerShipToSchema.safeParse({
        name: "",
        address: "Bangna-Trad Road",
        isDefault: "",
      }).success,
    ).toBe(false);
  });

  it("rejects a blank ship-to address", () => {
    expect(
      customerShipToSchema.safeParse({
        name: "Warehouse Bangna",
        address: "",
        isDefault: "",
      }).success,
    ).toBe(false);
  });
});

describe("customerListFiltersSchema", () => {
  it("normalizes customer list filters", () => {
    const result = customerListFiltersSchema.parse({
      search: "  acme  ",
      status: " active ",
      customerType: " company ",
      source: " referral ",
      assigneeId: " user-1 ",
    });

    expect(result).toMatchObject({
      search: "acme",
      status: "ACTIVE",
      customerType: "COMPANY",
      source: "referral",
      assigneeId: "user-1",
    });
  });
});

describe("customer access policy", () => {
  it("lets admins access every customer", () => {
    expect(
      canViewCustomer({
        role: "ADMIN",
        userId: "admin-1",
        createdById: "user-1",
      }),
    ).toBe(true);
    expect(
      canEditCustomer({
        role: "ADMIN",
        userId: "admin-1",
        createdById: "user-1",
      }),
    ).toBe(true);
    expect(
      canDeleteCustomer({
        role: "ADMIN",
        userId: "admin-1",
        createdById: "user-1",
      }),
    ).toBe(true);
  });

  it("limits users to their own customers", () => {
    expect(
      canViewCustomer({
        role: "USER",
        userId: "user-1",
        createdById: "user-1",
      }),
    ).toBe(true);
    expect(
      canEditCustomer({
        role: "USER",
        userId: "user-1",
        createdById: "user-2",
      }),
    ).toBe(false);
    expect(
      canDeleteCustomer({
        role: "USER",
        userId: "user-1",
        createdById: "user-2",
      }),
    ).toBe(false);
  });
});
