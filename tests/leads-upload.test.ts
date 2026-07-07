import path from "node:path";
import { describe, expect, it } from "vitest";
import { leadUploadDirectory, leadUploadUrl } from "@/lib/uploads";

describe("leadUploadDirectory", () => {
  it("resolves under the public uploads leads directory", () => {
    expect(leadUploadDirectory("LD-260706001")).toBe(
      path.join(
        process.cwd(),
        "public",
        "uploads",
        "leads",
        "LD-260706001",
      ),
    );
  });
});

describe("leadUploadUrl", () => {
  it("builds the public URL for a lead file", () => {
    expect(leadUploadUrl("LD-260706001", "lead-photo.jpg")).toBe(
      "/uploads/leads/LD-260706001/lead-photo.jpg",
    );
  });
});
