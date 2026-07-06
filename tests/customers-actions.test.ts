import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  buildCustomerCreateData,
  buildCustomerVisibilityWhere,
  generateCustomerCode,
} from "@/lib/customers";

describe("generateCustomerCode", () => {
  it("uses UTC date parts and a zero-padded sequence", () => {
    const result = generateCustomerCode(
      new Date(Date.UTC(2026, 6, 6, 15, 30, 0)),
      8,
    );

    expect(result).toBe("CU-260706008");
  });
});

describe("buildCustomerVisibilityWhere", () => {
  it("returns an empty filter for admins", () => {
    expect(
      buildCustomerVisibilityWhere({ id: "admin-1", role: "ADMIN" }),
    ).toEqual({});
  });

  it("restricts users to their own created customers", () => {
    expect(
      buildCustomerVisibilityWhere({ id: "user-1", role: "USER" }),
    ).toEqual({ createdById: "user-1" });
  });
});

describe("buildCustomerCreateData", () => {
  it("defaults assignee to the creator and creates one primary contact and default ship-to", () => {
    const result = buildCustomerCreateData(
      { id: "user-1", role: "USER" },
      {
        customerType: "COMPANY",
        companyName: "Acme Trading",
        taxId: "0105559999999",
        branchType: "HEAD_OFFICE",
        branchCode: undefined,
        branchName: undefined,
        billingAddress: "99 Rama 9 Road",
        billingProvince: "Bangkok",
        billingCity: "Huai Khwang",
        billingPostalCode: "10310",
        source: "Referral",
        status: "ACTIVE",
        paymentTerms: "Credit 30",
        paymentMethod: "TRANSFER",
        creditLimit: 50000,
        priceLevel: "Standard",
        currency: "THB",
        vatMode: "EXCLUDED",
        withholdingTax: true,
        defaultValidityDays: 15,
        notes: undefined,
        assigneeId: undefined,
      },
      {
        contact: {
          name: "Jane Smith",
          position: undefined,
          department: "Purchasing",
          phone: "0812345678",
          email: "jane@example.com",
          lineId: undefined,
          type: "PURCHASING",
          isPrimary: true,
          notes: undefined,
        },
        shipTo: {
          name: "Default",
          contactName: "Jane Smith",
          phone: "0812345678",
          address: "99 Rama 9 Road",
          province: "Bangkok",
          city: "Huai Khwang",
          postalCode: "10310",
          isDefault: true,
          deliveryInstruction: undefined,
          notes: undefined,
        },
      },
      {
        date: new Date(Date.UTC(2026, 6, 6, 0, 0, 0)),
        sequence: 2,
      },
    );

    expect(result.customer).toMatchObject({
      id: "CU-260706002",
      companyName: "Acme Trading",
      createdById: "user-1",
      assigneeId: "user-1",
      currency: "THB",
    });
    expect(result.contact).toMatchObject({
      name: "Jane Smith",
      isPrimary: true,
    });
    expect(result.shipTo).toMatchObject({
      name: "Default",
      isDefault: true,
    });
  });
});
