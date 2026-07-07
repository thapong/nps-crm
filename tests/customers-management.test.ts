import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { prisma } = vi.hoisted(() => ({
  prisma: {
    customer: {
      findFirst: vi.fn(),
    },
    customerContact: {
      findFirst: vi.fn(),
      updateMany: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    customerShipTo: {
      findFirst: vi.fn(),
      updateMany: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

vi.mock("@/lib/prisma", () => ({
  getPrisma: () => prisma,
}));

import {
  deleteCustomerContact,
  deleteCustomerShipTo,
  setDefaultCustomerShipTo,
  setPrimaryCustomerContact,
  updateCustomerContact,
  updateCustomerShipTo,
} from "@/lib/customers";

describe("customer child-record management", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    prisma.customer.findFirst.mockResolvedValue({
      id: "CU-260707001",
      createdById: "user-1",
      assigneeId: "user-1",
      convertedFromLeadId: null,
    });
  });

  it("clears the previous primary contact before promoting the selected contact", async () => {
    prisma.customerContact.findFirst.mockResolvedValue({
      id: "CC-1",
      customerId: "CU-260707001",
      isPrimary: false,
    });
    prisma.customerContact.update.mockResolvedValue({
      id: "CC-1",
      customerId: "CU-260707001",
      isPrimary: true,
    });

    await setPrimaryCustomerContact(
      { id: "user-1", role: "USER" },
      "CU-260707001",
      "CC-1",
    );

    expect(prisma.customerContact.updateMany).toHaveBeenCalledWith({
      where: { customerId: "CU-260707001" },
      data: { isPrimary: false },
    });
    expect(prisma.customerContact.update).toHaveBeenCalledWith({
      where: { id: "CC-1" },
      data: { isPrimary: true },
    });
  });

  it("updates a contact and resets existing primary flags when needed", async () => {
    prisma.customerContact.findFirst.mockResolvedValue({
      id: "CC-1",
      customerId: "CU-260707001",
      isPrimary: false,
    });
    prisma.customerContact.update.mockResolvedValue({
      id: "CC-1",
      customerId: "CU-260707001",
      name: "Jane Smith",
    });

    await updateCustomerContact(
      { id: "user-1", role: "USER" },
      "CU-260707001",
      "CC-1",
      {
        name: "Jane Smith",
        position: "Buyer",
        department: "Purchasing",
        phone: "0812345678",
        email: "jane@example.com",
        lineId: undefined,
        type: "PURCHASING",
        isPrimary: true,
        notes: undefined,
      },
    );

    expect(prisma.customerContact.updateMany).toHaveBeenCalledWith({
      where: { customerId: "CU-260707001" },
      data: { isPrimary: false },
    });
    expect(prisma.customerContact.update).toHaveBeenCalledWith({
      where: { id: "CC-1" },
      data: {
        name: "Jane Smith",
        position: "Buyer",
        department: "Purchasing",
        phone: "0812345678",
        email: "jane@example.com",
        lineId: undefined,
        type: "PURCHASING",
        isPrimary: true,
        notes: undefined,
      },
    });
  });

  it("deletes a contact only after confirming it belongs to the customer", async () => {
    prisma.customerContact.findFirst.mockResolvedValue({
      id: "CC-1",
      customerId: "CU-260707001",
    });

    await deleteCustomerContact(
      { id: "user-1", role: "USER" },
      "CU-260707001",
      "CC-1",
    );

    expect(prisma.customerContact.delete).toHaveBeenCalledWith({
      where: { id: "CC-1" },
    });
  });

  it("clears the previous default ship-to before promoting the selected location", async () => {
    prisma.customerShipTo.findFirst.mockResolvedValue({
      id: "CS-1",
      customerId: "CU-260707001",
      isDefault: false,
    });
    prisma.customerShipTo.update.mockResolvedValue({
      id: "CS-1",
      customerId: "CU-260707001",
      isDefault: true,
    });

    await setDefaultCustomerShipTo(
      { id: "user-1", role: "USER" },
      "CU-260707001",
      "CS-1",
    );

    expect(prisma.customerShipTo.updateMany).toHaveBeenCalledWith({
      where: { customerId: "CU-260707001" },
      data: { isDefault: false },
    });
    expect(prisma.customerShipTo.update).toHaveBeenCalledWith({
      where: { id: "CS-1" },
      data: { isDefault: true },
    });
  });

  it("updates a ship-to location and resets existing default flags when needed", async () => {
    prisma.customerShipTo.findFirst.mockResolvedValue({
      id: "CS-1",
      customerId: "CU-260707001",
      isDefault: false,
    });
    prisma.customerShipTo.update.mockResolvedValue({
      id: "CS-1",
      customerId: "CU-260707001",
      name: "Warehouse",
    });

    await updateCustomerShipTo(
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

    expect(prisma.customerShipTo.updateMany).toHaveBeenCalledWith({
      where: { customerId: "CU-260707001" },
      data: { isDefault: false },
    });
    expect(prisma.customerShipTo.update).toHaveBeenCalledWith({
      where: { id: "CS-1" },
      data: {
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
    });
  });

  it("deletes a ship-to location only after confirming it belongs to the customer", async () => {
    prisma.customerShipTo.findFirst.mockResolvedValue({
      id: "CS-1",
      customerId: "CU-260707001",
    });

    await deleteCustomerShipTo(
      { id: "user-1", role: "USER" },
      "CU-260707001",
      "CS-1",
    );

    expect(prisma.customerShipTo.delete).toHaveBeenCalledWith({
      where: { id: "CS-1" },
    });
  });
});
