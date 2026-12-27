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
  sendOrReplacePraiseAction,
  toggleAllowedUserAction,
  updateAllowedUserNameAction,
  updateEventReviewAction,
} from "@/app/actions/admin-actions";
import {
  consumePraiseAction,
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
      await sendOrReplacePraiseAction({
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

  it("enforces single-active praise replacement, reload safety, and permanent burn-on-close", async () => {
    const repo = createTempRepo();
    mockGetRepository.mockReturnValue(repo);

    // Replace active praise as admin
    const replaced = await repo.sendOrReplacePraise({
      targetEmail: "wife@example.com",
      createdByEmail: "husband@example.com",
      message: "Updated praise!",
      badgeStyle: "crown",
    });
    expect(replaced.badgeStyle).toBe("crown");

    const allBefore = await repo.listPraises();
    expect(
      allBefore.filter(
        (p) => p.targetEmail === "wife@example.com" && p.consumedAt === null
      )
    ).toHaveLength(1);

    // Opening records first_opened_at without consuming (survives refresh!)
    await repo.markPraiseOpened("wife@example.com", replaced.id);
    const stillActive = await repo.getActivePraiseForUser("wife@example.com");
    expect(stillActive?.id).toBe(replaced.id);
    expect(stillActive?.firstOpenedAt).not.toBeNull();

    // Closing consumes permanently
    mockGetAppSession.mockResolvedValue({
      status: "allowed",
      userId: "dev-user-id",
      email: "wife@example.com",
      role: "user",
      displayName: "Vợ Yêu",
      isDevPreview: true,
    });
    expect(await consumePraiseAction(replaced.id)).toEqual({ ok: true });
    expect(await repo.getActivePraiseForUser("wife@example.com")).toBeNull();

    // Second consume attempt fails cleanly
    expect(await consumePraiseAction(replaced.id)).toEqual({
      ok: false,
      error: "already_closed",
    });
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
