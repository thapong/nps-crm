import "server-only";

import { PrismaClient } from "@prisma/client";
import { createMariaDbAdapter } from "@/lib/prisma-adapter";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export function getPrisma() {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient({
      adapter: createMariaDbAdapter(),
    });
  }

  return globalForPrisma.prisma;
}
