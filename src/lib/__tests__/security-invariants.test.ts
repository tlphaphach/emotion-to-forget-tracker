import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DevFileRepository } from "@/lib/data/dev-store";
import {
  getSupabasePublicEnv,
  isDevPreviewEnabled,
} from "@/lib/supabase/env";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

const mockGetAppSession = vi.fn();
const mockGetRepository = vi.fn();

vi.mock("@/lib/auth", () => ({
  getAppSession: () => mockGetAppSession(),
}));

vi.mock("@/lib/data/factory", () => ({
  getRepository: () => mockGetRepository(),
}));

import {
  addAllowedUserAction,
  sendPraiseAction,
  toggleAllowedUserAction,
  updateAllowedUserNameAction,
  updateEventReviewAction,
} from "@/app/actions/admin-actions";
import {
  consumePraiseAction,
  openPraiseAction,
  submitUpsetEventAction,
} from "@/app/actions/user-actions";

const tempFiles: string[] = [];

function createTempRepo() {
  const file = path.join(
    os.tmpdir(),
    `utf-test-${Date.now()}-${Math.random().toString(36).slice(2)}.json`
  );
  tempFiles.push(file);
  return new DevFileRepository(file);
}

afterEach(() => {
  vi.clearAllMocks();
  while (tempFiles.length > 0) {
    const f = tempFiles.pop();
    if (f && fs.existsSync(f)) {
      fs.unlinkSync(f);
    }
  }
});

describe("security & privacy invariants", () => {
  it("disables dev preview mode strictly in production or on Vercel", () => {
    expect(
      isDevPreviewEnabled({
        NODE_ENV: "development",
        DEV_PREVIEW_MODE: "true",
      } as NodeJS.ProcessEnv)
    ).toBe(true);

    expect(
      isDevPreviewEnabled({
        NODE_ENV: "production",
        DEV_PREVIEW_MODE: "true",
      } as NodeJS.ProcessEnv)
    ).toBe(false);

    expect(
      isDevPreviewEnabled({
        NODE_ENV: "development",
        DEV_PREVIEW_MODE: "true",
        VERCEL: "1",
      } as NodeJS.ProcessEnv)
    ).toBe(false);

    expect(
      isDevPreviewEnabled({
        NODE_ENV: "development",
        DEV_PREVIEW_MODE: "false",
      } as NodeJS.ProcessEnv)
    ).toBe(false);
  });

  it("enforces blind-drop response shape ({ ok: true } ONLY) on user submit", async () => {
    const repo = createTempRepo();
    mockGetRepository.mockReturnValue(repo);
    mockGetAppSession.mockResolvedValue({
      status: "allowed",
      userId: "dev-user-id",
      email: "wife@example.com",
      role: "user",
      displayName: "Vợ Yêu",
      isDevPreview: true,
    });

    const result = await submitUpsetEventAction({
      occurredAt: new Date(Date.now() - 10_000).toISOString(),
      whoUpset: "Chồng yêu",
      description: null,
      emotion: "mad",
    });

    expect(result).toEqual({ ok: true });
    expect(Object.keys(result)).toEqual(["ok"]);
  });

  it("rejects normal users from every admin Server Action", async () => {
    const repo = createTempRepo();
    mockGetRepository.mockReturnValue(repo);
    mockGetAppSession.mockResolvedValue({
      status: "allowed",
      userId: "dev-user-id",
      email: "wife@example.com",
      role: "user",
      displayName: "Vợ Yêu",
      isDevPreview: true,
    });

    expect(
      await updateEventReviewAction({
        eventId: "ev-01",
        reviewStatus: "forgotten",
        adminNote: "hack",
      })
    ).toEqual({ ok: false, error: "forbidden" });

    expect(
      await sendPraiseAction({
        targetEmail: "wife@example.com",
        message: "hi",
        badgeStyle: "hearts",
      })
    ).toEqual({ ok: false, error: "forbidden" });

    expect(
      await addAllowedUserAction({
        email: "x@example.com",
        displayName: "X",
      })
    ).toEqual({ ok: false, error: "forbidden" });

    expect(
      await toggleAllowedUserAction({
        userId: "dev-allowed-admin",
        isActive: false,
      })
    ).toEqual({ ok: false, error: "forbidden" });
  });

  it("queues multiple immutable praises per user with opened-first then FIFO delivery and permanent burn-on-close", async () => {
    const repo = createTempRepo();
    mockGetRepository.mockReturnValue(repo);

    // Admin sends a new praise — must NOT overwrite the 2 seeded waiting praises.
    mockGetAppSession.mockResolvedValue({
      status: "allowed",
      userId: "dev-admin-id",
      email: "husband@example.com",
      role: "admin",
      displayName: "Chồng Yêu",
      isDevPreview: true,
    });

    const sentThird = await sendPraiseAction({
      targetEmail: "wife@example.com",
      message: "Third praise in queue!",
      badgeStyle: "crown",
    });
    expect(sentThird.ok).toBe(true);
    if (!sentThird.ok) return;

    const sentFourth = await sendPraiseAction({
      targetEmail: "wife@example.com",
      message: "Fourth praise in queue!",
      badgeStyle: "superstar",
    });
    expect(sentFourth.ok).toBe(true);
    if (!sentFourth.ok) return;

    const allPraises = await repo.listPraises();
    const wifeActive = allPraises.filter(
      (p) => p.targetEmail === "wife@example.com" && p.consumedAt === null
    );
    expect(wifeActive).toHaveLength(4);
    expect(wifeActive.map((p) => p.id)).toContain("pr-active-01");
    expect(wifeActive.map((p) => p.id)).toContain("pr-active-02");
    expect(wifeActive.map((p) => p.id)).toContain(sentThird.data.id);
    expect(wifeActive.map((p) => p.id)).toContain(sentFourth.data.id);

    // Queue head is oldest unopened (FIFO): pr-active-01.
    const initialQueue = await repo.getActivePraiseQueueForUser("wife@example.com");
    expect(initialQueue.waitingCount).toBe(4);
    expect(initialQueue.nextPraise?.id).toBe("pr-active-01");

    // Cross-user isolation: another user cannot open or consume wife's praise.
    mockGetAppSession.mockResolvedValue({
      status: "allowed",
      userId: "other-user-id",
      email: "other@example.com",
      role: "user",
      displayName: "Other",
      isDevPreview: true,
    });
    expect(await repo.markPraiseOpened("other@example.com", sentThird.data.id)).toBe(false);
    expect(await consumePraiseAction(sentThird.data.id)).toEqual({
      ok: false,
      error: "already_closed",
    });

    // Opening a newer praise gives it already-opened priority over older unopened praises (refresh safety).
    mockGetAppSession.mockResolvedValue({
      status: "allowed",
      userId: "dev-user-id",
      email: "wife@example.com",
      role: "user",
      displayName: "Vợ Yêu",
      isDevPreview: true,
    });
    expect(await openPraiseAction(sentThird.data.id)).toEqual({ ok: true });

    const queueAfterOpen = await repo.getActivePraiseQueueForUser("wife@example.com");
    expect(queueAfterOpen.waitingCount).toBe(4);
    expect(queueAfterOpen.nextPraise?.id).toBe(sentThird.data.id);
    expect(queueAfterOpen.nextPraise?.firstOpenedAt).not.toBeNull();

    // Closing consumes permanently and returns the updated queue (back to FIFO head: pr-active-01).
    const closeThird = await consumePraiseAction(sentThird.data.id);
    expect(closeThird.ok).toBe(true);
    if (!closeThird.ok) return;
    expect(closeThird.data.waitingCount).toBe(3);
    expect(closeThird.data.nextPraise?.id).toBe("pr-active-01");

    // Second consume attempt on the same praise fails cleanly.
    expect(await consumePraiseAction(sentThird.data.id)).toEqual({
      ok: false,
      error: "already_closed",
    });

    // Drain remaining praises in FIFO order until queue is empty.
    const closeFirst = await consumePraiseAction("pr-active-01");
    expect(closeFirst.ok).toBe(true);
    if (closeFirst.ok) {
      expect(closeFirst.data.waitingCount).toBe(2);
      expect(closeFirst.data.nextPraise?.id).toBe("pr-active-02");
    }

    const closeSecond = await consumePraiseAction("pr-active-02");
    expect(closeSecond.ok).toBe(true);
    if (closeSecond.ok) {
      expect(closeSecond.data.waitingCount).toBe(1);
      expect(closeSecond.data.nextPraise?.id).toBe(sentFourth.data.id);
    }

    const closeFourth = await consumePraiseAction(sentFourth.data.id);
    expect(closeFourth).toEqual({
      ok: true,
      data: { nextPraise: null, waitingCount: 0 },
    });
  });

  it("enforces multi-praise queue and immutable admin RLS in 0002 SQL migration", () => {
    const sqlPath = path.join(
      process.cwd(),
      "supabase/migrations/0002_multiple_active_praises.sql"
    );
    const sql = fs.readFileSync(sqlPath, "utf8").toLowerCase();

    expect(sql).toContain("drop index if exists public.idx_praises_one_active_per_user;");
    expect(sql).toContain("create index if not exists idx_praises_active_queue_per_user");
    expect(sql).toContain("drop policy if exists praises_admin_all on public.praises;");
    expect(sql).toContain("create policy praises_admin_select");
    expect(sql).toContain("create policy praises_admin_insert");
    expect(sql).not.toContain("for update");
    expect(sql).not.toContain("for delete");
    expect(sql).not.toContain("for all");
  });

  it("prevents admin from disabling their own account", async () => {
    const repo = createTempRepo();
    await expect(
      repo.toggleAllowedUserActive(
        "dev-allowed-admin",
        false,
        "husband@example.com"
      )
    ).rejects.toThrow("cannot_disable_self");
  });

  it("reads public Supabase env vars from literal process.env and explicit override", () => {
    expect(
      getSupabasePublicEnv({
        NODE_ENV: "test",
        NEXT_PUBLIC_SUPABASE_URL: " https://override.supabase.co ",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: " sb_publishable_override ",
      })
    ).toEqual({
      url: "https://override.supabase.co",
      key: "sb_publishable_override",
    });

    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    try {
      process.env.NEXT_PUBLIC_SUPABASE_URL = "https://default.supabase.co";
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_default";
      expect(getSupabasePublicEnv()).toEqual({
        url: "https://default.supabase.co",
        key: "sb_publishable_default",
      });
    } finally {
      if (prevUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      else process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
      if (prevKey === undefined)
        delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      else process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = prevKey;
    }
  });

  it("restricts display name edits to admins and persists updated nickname", async () => {
    const repo = createTempRepo();
    mockGetRepository.mockReturnValue(repo);

    mockGetAppSession.mockResolvedValue({
      status: "allowed",
      userId: "dev-user-id",
      email: "wife@example.com",
      role: "user",
      displayName: "Vợ Yêu",
      isDevPreview: true,
    });

    expect(
      await updateAllowedUserNameAction({
        userId: "dev-allowed-wife",
        displayName: "Hacked Name",
      })
    ).toEqual({ ok: false, error: "forbidden" });

    mockGetAppSession.mockResolvedValue({
      status: "allowed",
      userId: "dev-admin-id",
      email: "husband@example.com",
      role: "admin",
      displayName: "Chồng Yêu",
      isDevPreview: true,
    });

    const result = await updateAllowedUserNameAction({
      userId: "dev-allowed-wife",
      displayName: "  Bé Mập  ",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.displayName).toBe("Bé Mập");
    }
    const users = await repo.listAllowedUsers();
    expect(users.find((u) => u.id === "dev-allowed-wife")?.displayName).toBe(
      "Bé Mập"
    );
  });
});
