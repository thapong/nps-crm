import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { buildCustomerFromLeadData } from "@/lib/customers";

describe("buildCustomerFromLeadData", () => {
  it("creates customer, primary contact, and default ship-to inputs from a lead", () => {
    const result = buildCustomerFromLeadData(
      { id: "user-1", role: "USER" },
      {
        id: "LD-260706001",
        companyName: "Lead Co",
        contactName: "Lead Person",
        contactPhone: "0812345678",
        contactEmail: "lead@example.com",
        lineId: "lead-line",
        province: "Bangkok",
        city: "Bang Rak",
        address: "1 Silom Road",
        source: "Referral",
        notes: "Warm lead",
        assignee: { id: "user-2", name: "Sales", email: "sales@example.com" },
      },
      {
        date: new Date(Date.UTC(2026, 6, 6)),
        sequence: 4,
      },
    );

    expect(result.customer).toMatchObject({
      id: "CU-260706004",
      companyName: "Lead Co",
      source: "Referral",
      convertedFromLeadId: "LD-260706001",
      assigneeId: "user-2",
    });
    expect(result.contact).toMatchObject({
      name: "Lead Person",
      phone: "0812345678",
      email: "lead@example.com",
      lineId: "lead-line",
      isPrimary: true,
    });
    expect(result.shipTo).toMatchObject({
      name: "Lead Co",
      address: "1 Silom Road",
      isDefault: true,
    });
  });
});
