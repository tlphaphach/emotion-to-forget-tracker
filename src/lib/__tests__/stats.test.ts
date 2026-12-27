import { describe, expect, it } from "vitest";
import {
  buildEmotionBreakdown,
  buildForgetRateSummary,
  buildMonthCalendarGrid,
  buildTopCulprits,
  buildTrendBuckets,
  filterEventsByPeriod,
  getPeriodRange,
} from "@/lib/stats";
import type { UpsetEvent } from "@/lib/types";

function makeEvent(partial: Partial<UpsetEvent> & { id: string; occurredAt: string }): UpsetEvent {
  return {
    userId: "u1",
    userEmail: "wife@example.com",
    whoUpset: "Husband",
    description: null,
    emotion: "mad",
    reviewStatus: "unreviewed",
    adminNote: null,
    reviewedAt: null,
    createdAt: partial.occurredAt,
    ...partial,
  };
}

describe("stats & calendar utilities", () => {
  it("builds a Monday-first 42-cell month calendar grid with accurate day counts", () => {
    // December 2026 starts on Tuesday -> index 0 should be Monday Nov 30, 2026
    const events = [
      makeEvent({ id: "1", occurredAt: "2026-12-01T10:00:00", emotion: "mad" }),
      makeEvent({ id: "2", occurredAt: "2026-12-01T15:00:00", emotion: "sad" }),
      makeEvent({ id: "3", occurredAt: "2026-12-27T09:00:00", emotion: "crying" }),
    ];

    const grid = buildMonthCalendarGrid(2026, 11, events, new Date("2026-12-27T12:00:00"));
    expect(grid).toHaveLength(42);
    expect(grid[0]?.dateKey).toBe("2026-11-30");
    expect(grid[0]?.inCurrentMonth).toBe(false);

    const dec1 = grid.find((c) => c.dateKey === "2026-12-01");
    expect(dec1?.count).toBe(2);
    expect(dec1?.emotionDots).toEqual(["mad", "sad"]);

    const dec27 = grid.find((c) => c.dateKey === "2026-12-27");
    expect(dec27?.isToday).toBe(true);
    expect(dec27?.count).toBe(1);
  });

  it("computes exact week/month/year/decade ranges and filters events", () => {
    const anchor = new Date("2026-12-27T12:00:00"); // Sunday -> week is Mon Dec 21 - Sun Dec 27
    const week = getPeriodRange("week", anchor, "en");
    expect(week.start.getDate()).toBe(21);
    expect(week.end.getDate()).toBe(28);

    const decade = getPeriodRange("decade", anchor, "en");
    expect(decade.label).toBe("2020–2029");

    const events = [
      makeEvent({ id: "a", occurredAt: "2026-12-21T08:00:00" }),
      makeEvent({ id: "b", occurredAt: "2026-12-20T23:59:00" }),
      makeEvent({ id: "c", occurredAt: "2024-05-10T10:00:00" }),
      makeEvent({ id: "d", occurredAt: "2019-12-31T10:00:00" }),
    ];

    expect(filterEventsByPeriod(events, "week", anchor).map((e) => e.id)).toEqual(["a"]);
    expect(filterEventsByPeriod(events, "month", anchor).map((e) => e.id)).toEqual(["a", "b"]);
    expect(filterEventsByPeriod(events, "year", anchor).map((e) => e.id)).toEqual(["a", "b"]);
    expect(filterEventsByPeriod(events, "decade", anchor).map((e) => e.id)).toEqual(["a", "b", "c"]);
  });

  it("builds trend buckets for week (7), month (31), year (12), and decade (10)", () => {
    const anchor = new Date("2026-12-27T12:00:00");
    const events = [
      makeEvent({ id: "1", occurredAt: "2026-12-27T10:00:00", emotion: "angry" }),
      makeEvent({ id: "2", occurredAt: "2026-03-14T10:00:00", emotion: "sad" }),
      makeEvent({ id: "3", occurredAt: "2024-06-01T10:00:00", emotion: "mad" }),
    ];

    expect(buildTrendBuckets(events, "week", anchor, "vi")).toHaveLength(7);
    expect(buildTrendBuckets(events, "month", anchor, "vi")).toHaveLength(31);
    const yearBuckets = buildTrendBuckets(events, "year", anchor, "vi");
    expect(yearBuckets).toHaveLength(12);
    expect(yearBuckets[2]?.total).toBe(1);
    expect(yearBuckets[11]?.total).toBe(1);

    const decadeBuckets = buildTrendBuckets(events, "decade", anchor, "vi");
    expect(decadeBuckets).toHaveLength(10);
    expect(decadeBuckets[4]?.total).toBe(1);
    expect(decadeBuckets[6]?.total).toBe(2);
  });

  it("computes emotion breakdown, forget rate, and case-insensitive top culprits", () => {
    const events = [
      makeEvent({ id: "1", occurredAt: "2026-12-01T10:00:00", whoUpset: "Chồng yêu", emotion: "mad", reviewStatus: "forgotten" }),
      makeEvent({ id: "2", occurredAt: "2026-12-02T10:00:00", whoUpset: "chồng yêu", emotion: "mad", reviewStatus: "forgotten" }),
      makeEvent({ id: "3", occurredAt: "2026-12-03T10:00:00", whoUpset: "Chồng yêu", emotion: "sad", reviewStatus: "still_remembers" }),
      makeEvent({ id: "4", occurredAt: "2026-12-04T10:00:00", whoUpset: "Sếp", emotion: "angry", reviewStatus: "unreviewed" }),
    ];

    const breakdown = buildEmotionBreakdown(events);
    expect(breakdown[0]).toEqual({ emotion: "mad", count: 2, percentage: 50 });

    const forget = buildForgetRateSummary(events);
    expect(forget.forgotten).toBe(2);
    expect(forget.stillRemembers).toBe(1);
    expect(forget.unreviewed).toBe(1);
    expect(forget.reviewedTotal).toBe(3);
    expect(forget.forgetRateOfReviewed).toBe(67);

    const culprits = buildTopCulprits(events);
    expect(culprits[0]?.displayName).toBe("Chồng yêu");
    expect(culprits[0]?.count).toBe(3);
    expect(culprits[0]?.topEmotion).toBe("mad");
    expect(culprits[1]?.displayName).toBe("Sếp");
    expect(culprits[1]?.count).toBe(1);
  });
});
