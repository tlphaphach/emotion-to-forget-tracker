"use server";

import { revalidatePath } from "next/cache";
import { getAppSession } from "@/lib/auth";
import { getRepository } from "@/lib/data/factory";
import type {
  ActionResult,
  AllowedUser,
  Praise,
  UpsetEvent,
} from "@/lib/types";
import {
  allowedUserSchema,
  reviewEventSchema,
  toggleAllowedUserSchema,
  updateAllowedUserNameSchema,
  upsertPraiseSchema,
} from "@/lib/validation";

async function requireAdminSession() {
  const session = await getAppSession();
  if (session.status !== "allowed" || session.role !== "admin") {
    return null;
  }
  return session;
}

export async function updateEventReviewAction(
  rawInput: unknown
): Promise<ActionResult<UpsetEvent>> {
  const session = await requireAdminSession();
  if (!session) {
    return { ok: false, error: "forbidden" };
  }

  const parsed = reviewEventSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: "validation_error" };
  }

  try {
    const repo = getRepository();
    const updated = await repo.updateEventReview(parsed.data);
    if (!updated) {
      return { ok: false, error: "not_found" };
    }
    revalidatePath("/admin");
    return { ok: true, data: updated };
  } catch {
    return { ok: false, error: "update_failed" };
  }
}

export async function sendOrReplacePraiseAction(
  rawInput: unknown
): Promise<ActionResult<Praise>> {
  const session = await requireAdminSession();
  if (!session) {
    return { ok: false, error: "forbidden" };
  }

  const parsed = upsertPraiseSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: "validation_error" };
  }

  try {
    const repo = getRepository();
    const praise = await repo.sendOrReplacePraise({
      targetEmail: parsed.data.targetEmail,
      createdByEmail: session.email,
      message: parsed.data.message,
      badgeStyle: parsed.data.badgeStyle,
    });
    revalidatePath("/admin");
    revalidatePath("/");
    return { ok: true, data: praise };
  } catch {
    return { ok: false, error: "praise_failed" };
  }
}

export async function addAllowedUserAction(
  rawInput: unknown
): Promise<ActionResult<AllowedUser>> {
  const session = await requireAdminSession();
  if (!session) {
    return { ok: false, error: "forbidden" };
  }

  const parsed = allowedUserSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: "validation_error" };
  }

  try {
    const repo = getRepository();
    const created = await repo.addAllowedUser({
      email: parsed.data.email,
      displayName: parsed.data.displayName,
      addedByEmail: session.email,
    });
    revalidatePath("/admin");
    return { ok: true, data: created };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("duplicate") || msg.includes("unique")) {
      return { ok: false, error: "duplicate_email" };
    }
    return { ok: false, error: "add_user_failed" };
  }
}

export async function toggleAllowedUserAction(
  rawInput: unknown
): Promise<ActionResult<AllowedUser>> {
  const session = await requireAdminSession();
  if (!session) {
    return { ok: false, error: "forbidden" };
  }

  const parsed = toggleAllowedUserSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: "validation_error" };
  }

  try {
    const repo = getRepository();
    const updated = await repo.toggleAllowedUserActive(
      parsed.data.userId,
      parsed.data.isActive,
      session.email
    );
    if (!updated) {
      return { ok: false, error: "not_found" };
    }
    revalidatePath("/admin");
    return { ok: true, data: updated };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "cannot_disable_self") {
      return { ok: false, error: "cannot_disable_self" };
    }
    return { ok: false, error: "toggle_failed" };
  }
}

export async function updateAllowedUserNameAction(
  rawInput: unknown
): Promise<ActionResult<AllowedUser>> {
  const session = await requireAdminSession();
  if (!session) {
    return { ok: false, error: "forbidden" };
  }

  const parsed = updateAllowedUserNameSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: "validation_error" };
  }

  try {
    const repo = getRepository();
    const updated = await repo.updateAllowedUserDisplayName(
      parsed.data.userId,
      parsed.data.displayName
    );
    if (!updated) {
      return { ok: false, error: "not_found" };
    }
    revalidatePath("/admin");
    revalidatePath("/");
    return { ok: true, data: updated };
  } catch {
    return { ok: false, error: "update_name_failed" };
  }
}
