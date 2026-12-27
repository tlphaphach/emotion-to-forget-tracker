import { describe, expect, it } from "vitest";
import {
  allowedUserSchema,
  createUpsetEventSchema,
  reviewEventSchema,
  sanitizeRedirectPath,
  updateAllowedUserNameSchema,
  upsertPraiseSchema,
} from "@/lib/validation";

describe("validation schemas", () => {
  it("accepts a valid 2-tap upset event with empty/omitted description", () => {
    const parsed = createUpsetEventSchema.parse({
      occurredAt: new Date(Date.now() - 60_000).toISOString(),
      whoUpset: "  Chồng yêu  ",
      description: "   ",
      emotion: "little_upset",
    });

    expect(parsed.whoUpset).toBe("Chồng yêu");
    expect(parsed.description).toBeNull();
    expect(parsed.emotion).toBe("little_upset");
  });

  it("rejects invalid emotions, blank whoUpset, and far-future dates", () => {
    expect(
      createUpsetEventSchema.safeParse({
        occurredAt: new Date().toISOString(),
        whoUpset: "Sếp",
        emotion: "furious_not_valid",
      }).success
    ).toBe(false);

    expect(
      createUpsetEventSchema.safeParse({
        occurredAt: new Date().toISOString(),
        whoUpset: "   ",
        emotion: "mad",
      }).success
    ).toBe(false);

    expect(
      createUpsetEventSchema.safeParse({
        occurredAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        whoUpset: "Sếp",
        emotion: "mad",
      }).success
    ).toBe(false);
  });

  it("rejects descriptions over 2000 characters", () => {
    expect(
      createUpsetEventSchema.safeParse({
        occurredAt: new Date().toISOString(),
        whoUpset: "Traffic",
        description: "a".repeat(2001),
        emotion: "angry",
      }).success
    ).toBe(false);
  });

  it("normalizes emails for praise and allowlist schemas", () => {
    const praise = upsertPraiseSchema.parse({
      targetEmail: "  Wife@Example.COM ",
      message: "  You are amazing! ",
      badgeStyle: "crown",
    });
    expect(praise.targetEmail).toBe("wife@example.com");
    expect(praise.message).toBe("You are amazing!");

    const user = allowedUserSchema.parse({
      email: " NEW.USER@GMAIL.COM ",
      displayName: "  Bé Yêu ",
    });
    expect(user.email).toBe("new.user@gmail.com");
    expect(user.displayName).toBe("Bé Yêu");
  });

  it("normalizes blank admin notes to null", () => {
    const review = reviewEventSchema.parse({
      eventId: "ev-1",
      reviewStatus: "forgotten",
      adminNote: "   ",
    });
    expect(review.adminNote).toBeNull();
  });

  it("sanitizes OAuth redirect paths against open redirects", () => {
    expect(sanitizeRedirectPath("/admin")).toBe("/admin");
    expect(sanitizeRedirectPath("https://evil.example/phish")).toBe("/");
    expect(sanitizeRedirectPath("//evil.example")).toBe("/");
    expect(sanitizeRedirectPath("/\\evil")).toBe("/");
    expect(sanitizeRedirectPath(null)).toBe("/");
  });

  it("validates display name / nickname updates", () => {
    expect(
      updateAllowedUserNameSchema.parse({
        userId: "user-1",
        displayName: "  Công chúa nhỏ  ",
      })
    ).toEqual({ userId: "user-1", displayName: "Công chúa nhỏ" });

    expect(
      updateAllowedUserNameSchema.parse({
        userId: "user-1",
        displayName: "   ",
      })
    ).toEqual({ userId: "user-1", displayName: "" });

    expect(
      updateAllowedUserNameSchema.safeParse({
        userId: "user-1",
        displayName: "a".repeat(81),
      }).success
    ).toBe(false);
  });
});
