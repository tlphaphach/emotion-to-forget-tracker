"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAppSession } from "@/lib/auth";
import { getRepository } from "@/lib/data/factory";
import {
  DEV_ROLE_COOKIE_NAME,
  isDevPreviewEnabled,
} from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ActionResult, ActivePraiseQueue } from "@/lib/types";
import { createUpsetEventSchema, praiseIdSchema } from "@/lib/validation";

/**
 * STRICT BLIND-DROP ACTION:
 * Returns strictly { ok: true } on success — NEVER leaks event IDs, counts, or history.
 */
export async function submitUpsetEventAction(
  rawInput: unknown
): Promise<ActionResult> {
  const session = await getAppSession();
  if (session.status !== "allowed") {
    return { ok: false, error: "forbidden" };
  }

  const parsed = createUpsetEventSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { ok: false, error: "validation_error", fieldErrors };
  }

  try {
    const repo = getRepository();
    await repo.createUpsetEvent({
      userId: session.userId,
      userEmail: session.email,
      occurredAt: new Date(parsed.data.occurredAt).toISOString(),
      whoUpset: parsed.data.whoUpset,
      description: parsed.data.description,
      emotion: parsed.data.emotion,
    });
    return { ok: true };
  } catch {
    return { ok: false, error: "save_failed" };
  }
}

export async function fetchActivePraiseQueueAction(): Promise<
  ActionResult<ActivePraiseQueue>
> {
  const session = await getAppSession();
  if (session.status !== "allowed") {
    return { ok: false, error: "forbidden" };
  }

  try {
    const repo = getRepository();
    const queue = await repo.getActivePraiseQueueForUser(session.email);
    return { ok: true, data: queue };
  } catch {
    return { ok: false, error: "load_failed" };
  }
}

export async function openPraiseAction(praiseId: string): Promise<ActionResult> {
  const session = await getAppSession();
  if (session.status !== "allowed") {
    return { ok: false, error: "forbidden" };
  }

  const parsed = praiseIdSchema.safeParse({ praiseId });
  if (!parsed.success) {
    return { ok: false, error: "invalid_id" };
  }

  try {
    const repo = getRepository();
    await repo.markPraiseOpened(session.email, parsed.data.praiseId);
    return { ok: true };
  } catch {
    return { ok: false, error: "open_failed" };
  }
}

export async function consumePraiseAction(
  praiseId: string
): Promise<ActionResult<ActivePraiseQueue>> {
  const session = await getAppSession();
  if (session.status !== "allowed") {
    return { ok: false, error: "forbidden" };
  }

  const parsed = praiseIdSchema.safeParse({ praiseId });
  if (!parsed.success) {
    return { ok: false, error: "invalid_id" };
  }

  try {
    const repo = getRepository();
    const consumed = await repo.consumePraise(
      session.email,
      parsed.data.praiseId
    );
    if (!consumed) {
      return { ok: false, error: "already_closed" };
    }
    const queue = await repo.getActivePraiseQueueForUser(session.email);
    return { ok: true, data: queue };
  } catch {
    return { ok: false, error: "close_failed" };
  }
}

export async function signOutAction(): Promise<void> {
  if (isDevPreviewEnabled()) {
    const cookieStore = await cookies();
    cookieStore.delete(DEV_ROLE_COOKIE_NAME);
    redirect("/login");
  }

  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
