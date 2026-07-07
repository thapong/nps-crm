import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  buildLeadCreateData,
  buildLeadVisibilityWhere,
  generateLeadNumber,
} from "@/lib/leads";

describe("generateLeadNumber", () => {
  it("uses UTC date parts and a zero-padded sequence", () => {
    const result = generateLeadNumber(new Date(Date.UTC(2026, 6, 6, 15, 30, 0)), 7);

    expect(result).toBe("LD-260706007");
  });

  it("defaults to the first sequence for the given day", () => {
    const result = generateLeadNumber(new Date(Date.UTC(2024, 11, 31, 23, 59, 59)));

    expect(result).toBe("LD-241231001");
  });
});

describe("buildLeadVisibilityWhere", () => {
  it("returns an empty filter for admins", () => {
    expect(
      buildLeadVisibilityWhere({ id: "admin-1", role: "ADMIN" }),
    ).toEqual({});
  });

  it("restricts users to their own created leads", () => {
    expect(
      buildLeadVisibilityWhere({ id: "user-1", role: "USER" }),
    ).toEqual({ createdById: "user-1" });
  });
});

describe("buildLeadCreateData", () => {
  it("defaults assigneeId to the creator when missing", () => {
    const result = buildLeadCreateData(
      { id: "user-1", role: "USER" },
      {
        companyName: "Acme Holdings",
        contactName: "Jane Smith",
        contactPhone: "+66 81 234 5678",
        contactEmail: "jane@example.com",
        lineId: undefined,
        province: undefined,
        city: undefined,
        address: undefined,
        source: "Referral",
        notes: undefined,
        estimatedValue: 120000.5,
        status: "NEW",
        assigneeId: undefined,
        createdById: undefined,
      },
      {
        date: new Date(Date.UTC(2026, 6, 6, 0, 0, 0)),
        sequence: 3,
      },
    );

    expect(result).toMatchObject({
      id: "LD-260706003",
      createdById: "user-1",
      assigneeId: "user-1",
      companyName: "Acme Holdings",
      contactEmail: "jane@example.com",
      status: "NEW",
      source: "Referral",
    });
  });
});
