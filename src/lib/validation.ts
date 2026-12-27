import { z } from "zod";

export const emotionSchema = z.enum([
  "mad",
  "angry",
  "sad",
  "crying",
  "little_upset",
  "just_saying",
]);

export const reviewStatusSchema = z.enum([
  "unreviewed",
  "forgotten",
  "still_remembers",
]);

export const praiseBadgeStyleSchema = z.enum([
  "hearts",
  "superstar",
  "bouquet",
  "crown",
]);

const normalizedEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email()
  .max(254);

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export const createUpsetEventSchema = z.object({
  occurredAt: z
    .string()
    .trim()
    .min(1)
    .refine((value) => {
      const ms = Date.parse(value);
      if (Number.isNaN(ms)) return false;
      return ms <= Date.now() + ONE_DAY_MS && ms >= Date.UTC(2000, 0, 1);
    }, "invalid_datetime"),
  whoUpset: z.string().trim().min(1, "who_required").max(120, "who_too_long"),
  description: z
    .string()
    .max(2000, "desc_too_long")
    .optional()
    .nullable()
    .transform((value) => {
      if (typeof value !== "string") return null;
      const trimmed = value.trim();
      return trimmed.length === 0 ? null : trimmed;
    }),
  emotion: emotionSchema,
});

export const reviewEventSchema = z.object({
  eventId: z.string().trim().min(1),
  reviewStatus: reviewStatusSchema,
  adminNote: z
    .string()
    .max(1000, "note_too_long")
    .optional()
    .nullable()
    .transform((value) => {
      if (typeof value !== "string") return null;
      const trimmed = value.trim();
      return trimmed.length === 0 ? null : trimmed;
    }),
});

export const upsertPraiseSchema = z.object({
  targetEmail: normalizedEmailSchema,
  message: z
    .string()
    .trim()
    .min(1, "message_required")
    .max(1000, "message_too_long"),
  badgeStyle: praiseBadgeStyleSchema,
});

export const allowedUserSchema = z.object({
  email: normalizedEmailSchema,
  displayName: z
    .string()
    .trim()
    .max(80, "name_too_long")
    .optional()
    .default(""),
});

export const toggleAllowedUserSchema = z.object({
  userId: z.string().trim().min(1),
  isActive: z.boolean(),
});

export const updateAllowedUserNameSchema = z.object({
  userId: z.string().trim().min(1),
  displayName: z.string().trim().max(80, "name_too_long"),
});

export const praiseIdSchema = z.object({
  praiseId: z.string().trim().min(1),
});

export function sanitizeRedirectPath(raw: string | null | undefined): string {
  if (!raw || typeof raw !== "string") return "/";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return "/";
  }
  return trimmed;
}

export type CreateUpsetEventInput = z.infer<typeof createUpsetEventSchema>;
export type ReviewEventInput = z.infer<typeof reviewEventSchema>;
export type UpsertPraiseInput = z.infer<typeof upsertPraiseSchema>;
export type AllowedUserInput = z.infer<typeof allowedUserSchema>;
