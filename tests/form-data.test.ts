import { describe, expect, it } from "vitest";
import { readOptionalFormString } from "@/lib/form-data";

describe("readOptionalFormString", () => {
  it("trims strings and returns undefined for empty values", () => {
    const formData = new FormData();
    formData.set("name", "  Acme  ");
    formData.set("blank", "   ");

    expect(readOptionalFormString(formData, "name")).toBe("Acme");
    expect(readOptionalFormString(formData, "blank")).toBeUndefined();
    expect(readOptionalFormString(formData, "missing")).toBeUndefined();
  });
});
