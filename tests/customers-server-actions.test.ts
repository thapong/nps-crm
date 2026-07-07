import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const {
  revalidatePath,
  requireSession,
  updateCustomerContact,
  deleteCustomerContact,
  setPrimaryCustomerContact,
  updateCustomerShipTo,
  deleteCustomerShipTo,
  setDefaultCustomerShipTo,
} = vi.hoisted(() => ({
  revalidatePath: vi.fn(),
  requireSession: vi.fn(),
  updateCustomerContact: vi.fn(),
  deleteCustomerContact: vi.fn(),
  setPrimaryCustomerContact: vi.fn(),
  updateCustomerShipTo: vi.fn(),
  deleteCustomerShipTo: vi.fn(),
  setDefaultCustomerShipTo: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/auth", () => ({ requireSession }));
vi.mock("@/lib/customers", async () => {
  const actual = await vi.importActual<typeof import("@/lib/customers")>(
    "@/lib/customers",
  );

  return {
    ...actual,
    updateCustomerContact,
    deleteCustomerContact,
    setPrimaryCustomerContact,
    updateCustomerShipTo,
    deleteCustomerShipTo,
    setDefaultCustomerShipTo,
  };
});

import {
  deleteCustomerContactAction,
  setDefaultCustomerShipToAction,
  setPrimaryCustomerContactAction,
  updateCustomerShipToAction,
} from "@/app/(dashboard)/dashboard/customers/actions";

describe("customer child-record server actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireSession.mockResolvedValue({ id: "user-1", role: "USER" });
  });

  it("revalidates customer pages after setting the primary contact", async () => {
    const formData = new FormData();
    formData.set("customerId", "CU-260707001");
    formData.set("contactId", "CC-1");

    const result = await setPrimaryCustomerContactAction({}, formData);

    expect(result).toEqual({ ok: true, message: "Primary contact updated." });
    expect(setPrimaryCustomerContact).toHaveBeenCalledWith(
      { id: "user-1", role: "USER" },
      "CU-260707001",
      "CC-1",
    );
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/customers");
    expect(revalidatePath).toHaveBeenCalledWith(
      "/dashboard/customers/CU-260707001",
    );
  });

  it("returns validation errors when deleting a contact without a contact id", async () => {
    const formData = new FormData();
    formData.set("customerId", "CU-260707001");

    const result = await deleteCustomerContactAction({}, formData);

    expect(result.message).toBe("Check the highlighted fields.");
    expect(result.fieldErrors?.contactId).toEqual(["Contact ID is required."]);
  });

  it("updates a ship-to location and revalidates both customer routes", async () => {
    const formData = new FormData();
    formData.set("customerId", "CU-260707001");
    formData.set("shipToId", "CS-1");
    formData.set("name", "Warehouse");
    formData.set("contactName", "Delivery Team");
    formData.set("phone", "021111111");
    formData.set("address", "99 Rama 9 Road");
    formData.set("province", "Bangkok");
    formData.set("city", "Huai Khwang");
    formData.set("postalCode", "10310");
    formData.set("isDefault", "on");
    formData.set("deliveryInstruction", "Call before delivery");

    const result = await updateCustomerShipToAction({}, formData);

    expect(result).toEqual({ ok: true, message: "Ship-to updated." });
    expect(updateCustomerShipTo).toHaveBeenCalledWith(
      { id: "user-1", role: "USER" },
      "CU-260707001",
      "CS-1",
      {
        name: "Warehouse",
        contactName: "Delivery Team",
        phone: "021111111",
        address: "99 Rama 9 Road",
        province: "Bangkok",
        city: "Huai Khwang",
        postalCode: "10310",
        isDefault: true,
        deliveryInstruction: "Call before delivery",
        notes: undefined,
      },
    );
  });

  it("revalidates customer pages after setting the default ship-to", async () => {
    const formData = new FormData();
    formData.set("customerId", "CU-260707001");
    formData.set("shipToId", "CS-1");

    const result = await setDefaultCustomerShipToAction({}, formData);

    expect(result).toEqual({ ok: true, message: "Default ship-to updated." });
    expect(setDefaultCustomerShipTo).toHaveBeenCalledWith(
      { id: "user-1", role: "USER" },
      "CU-260707001",
      "CS-1",
    );
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/customers");
    expect(revalidatePath).toHaveBeenCalledWith(
      "/dashboard/customers/CU-260707001",
    );
  });
});
