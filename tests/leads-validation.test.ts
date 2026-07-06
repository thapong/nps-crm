import { describe, expect, it } from "vitest";
import {
  leadActivitySchema,
  leadFormSchema,
  leadListFiltersSchema,
} from "@/lib/validation/leads";
import {
  canDeleteLead,
  canEditLead,
  canViewLead,
} from "@/lib/leads-policy";

describe("leadFormSchema", () => {
  it("trims and normalizes lead form fields", () => {
    const result = leadFormSchema.parse({
      companyName: "  Acme Holdings  ",
      contactName: "  Jane Smith  ",
      contactPhone: "  +66 81 234 5678  ",
      contactEmail: "  JANE.SMITH@Example.COM  ",
      lineId: "  line-001  ",
      province: "  Bangkok  ",
      city: "  Bang Rak  ",
      address: "  1 Silom Road  ",
      source: "  Referral  ",
      notes: "  Interested in a demo  ",
      estimatedValue: " 120000.50 ",
      status: "new",
      assigneeId: "  user-assignee  ",
      createdById: "  user-creator  ",
    });

    expect(result).toMatchObject({
      companyName: "Acme Holdings",
      contactName: "Jane Smith",
      contactPhone: "+66 81 234 5678",
      contactEmail: "jane.smith@example.com",
      lineId: "line-001",
      province: "Bangkok",
      city: "Bang Rak",
      address: "1 Silom Road",
      source: "Referral",
      notes: "Interested in a demo",
      estimatedValue: 120000.5,
      status: "NEW",
      assigneeId: "user-assignee",
      createdById: "user-creator",
    });
  });

  it("rejects unsupported statuses", () => {
    const result = leadFormSchema.safeParse({
      companyName: "Acme Holdings",
      contactName: "Jane Smith",
      contactPhone: "+66 81 234 5678",
      contactEmail: "jane@example.com",
      estimatedValue: 1000,
      status: "owner",
    });

    expect(result.success).toBe(false);
  });
});

describe("leadActivitySchema", () => {
  it("normalizes activity descriptions and parses follow up dates", () => {
    const result = leadActivitySchema.parse({
      type: "call",
      description: "  Called the customer back  ",
      followUpDate: "2026-07-08",
    });

    expect(result.type).toBe("CALL");
    expect(result.description).toBe("Called the customer back");
    expect(result.followUpDate).toBeInstanceOf(Date);
    expect(result.followUpDate?.toISOString().startsWith("2026-07-08")).toBe(
      true,
    );
  });

  it("requires a supported activity type", () => {
    const result = leadActivitySchema.safeParse({
      type: "text",
      description: "Followed up",
    });

    expect(result.success).toBe(false);
  });
});

describe("leadListFiltersSchema", () => {
  it("trims and normalizes query filters", () => {
    const result = leadListFiltersSchema.parse({
      search: "  acme  ",
      status: " contacted ",
      source: "  referral  ",
      assigneeId: "  user-assignee  ",
      createdById: "  user-creator  ",
      from: "2026-07-01",
      to: "2026-07-31",
    });

    expect(result).toMatchObject({
      search: "acme",
      status: "CONTACTED",
      source: "referral",
      assigneeId: "user-assignee",
      createdById: "user-creator",
    });
    expect(result.from).toBeInstanceOf(Date);
    expect(result.to).toBeInstanceOf(Date);
  });

  it("drops blank query inputs", () => {
    const result = leadListFiltersSchema.parse({
      search: "   ",
      source: "",
    });

    expect(result.search).toBeUndefined();
    expect(result.source).toBeUndefined();
  });
});

describe("lead access policy", () => {
  it("lets admins access every lead", () => {
    expect(
      canViewLead({ role: "ADMIN", userId: "admin-1", createdById: "user-1" }),
    ).toBe(true);
    expect(
      canEditLead({ role: "ADMIN", userId: "admin-1", createdById: "user-1" }),
    ).toBe(true);
    expect(
      canDeleteLead({
        role: "ADMIN",
        userId: "admin-1",
        createdById: "user-1",
      }),
    ).toBe(true);
  });

  it("limits users to their own leads", () => {
    expect(
      canViewLead({ role: "USER", userId: "user-1", createdById: "user-1" }),
    ).toBe(true);
    expect(
      canEditLead({ role: "USER", userId: "user-1", createdById: "user-1" }),
    ).toBe(true);
    expect(
      canDeleteLead({ role: "USER", userId: "user-1", createdById: "user-1" }),
    ).toBe(true);
  });

  it("blocks users from leads they did not create", () => {
    expect(
      canViewLead({ role: "USER", userId: "user-2", createdById: "user-1" }),
    ).toBe(false);
    expect(
      canEditLead({ role: "USER", userId: "user-2", createdById: "user-1" }),
    ).toBe(false);
    expect(
      canDeleteLead({ role: "USER", userId: "user-2", createdById: "user-1" }),
    ).toBe(false);
  });
});
