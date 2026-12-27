import { describe, expect, it } from "vitest";
import { en } from "@/lib/i18n/en";
import { vi } from "@/lib/i18n/vi";

function collectShapeAndCheckNonEmpty(
  obj: unknown,
  prefix = ""
): string[] {
  const keys: string[] = [];
  if (Array.isArray(obj)) {
    expect(obj.length, `${prefix} array should be non-empty`).toBeGreaterThan(0);
    obj.forEach((item, idx) => {
      expect(typeof item, `${prefix}[${idx}] should be string`).toBe("string");
      expect((item as string).trim().length, `${prefix}[${idx}] empty`).toBeGreaterThan(0);
    });
    keys.push(`${prefix}[array:${obj.length}]`);
    return keys;
  }
  if (obj && typeof obj === "object") {
    for (const [key, val] of Object.entries(obj)) {
      const path = prefix ? `${prefix}.${key}` : key;
      if (typeof val === "string") {
        expect(val.trim().length, `${path} should be non-empty`).toBeGreaterThan(0);
        keys.push(path);
      } else {
        keys.push(...collectShapeAndCheckNonEmpty(val, path));
      }
    }
  }
  return keys.sort();
}

describe("bilingual vi/en dictionary parity", () => {
  it("has identical keys, array lengths, and non-empty strings in both vi and en", () => {
    const viKeys = collectShapeAndCheckNonEmpty(vi);
    const enKeys = collectShapeAndCheckNonEmpty(en);
    expect(enKeys).toEqual(viKeys);
  });

  it("keeps 'Upset then Forget' as brand title and 'Giận Rồi Quên' as Vietnamese subtitle", () => {
    expect(vi.brand.title).toBe("Upset then Forget");
    expect(en.brand.title).toBe("Upset then Forget");
    expect(vi.brand.subtitle).toBe("Giận Rồi Quên");
    expect(en.brand.subtitle).toBe("Giận Rồi Quên");
  });
});
