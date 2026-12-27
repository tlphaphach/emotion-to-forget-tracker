import { EMOTION_LIST } from "@/lib/emotions";
import type { EmotionType, StatsPeriod, UpsetEvent } from "@/lib/types";

export interface CalendarDayCell {
  dateKey: string; // YYYY-MM-DD
  dayOfMonth: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  events: UpsetEvent[];
  count: number;
  emotionDots: EmotionType[];
}

export interface PeriodRange {
  start: Date; // inclusive
  end: Date; // exclusive
  label: string;
}

export interface TrendBucket {
  key: string;
  label: string;
  total: number;
  byEmotion: Record<EmotionType, number>;
  events: UpsetEvent[];
}

export interface EmotionBreakdownItem {
  emotion: EmotionType;
  count: number;
  percentage: number;
}

export interface ForgetRateSummary {
  total: number;
  forgotten: number;
  stillRemembers: number;
  unreviewed: number;
  reviewedTotal: number;
  forgetRateOfReviewed: number | null;
  forgottenPercentOfTotal: number;
  stillRemembersPercentOfTotal: number;
  unreviewedPercentOfTotal: number;
}

export interface CulpritSummary {
  normalizedKey: string;
  displayName: string;
  count: number;
  percentage: number;
  topEmotion: EmotionType;
}

function emptyEmotionCounts(): Record<EmotionType, number> {
  return {
    mad: 0,
    angry: 0,
    sad: 0,
    crying: 0,
    little_upset: 0,
    just_saying: 0,
  };
}

export function formatLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function buildMonthCalendarGrid(
  year: number,
  monthIndex: number, // 0-indexed (0 = Jan, 11 = Dec)
  events: UpsetEvent[],
  today: Date = new Date()
): CalendarDayCell[] {
  const byDay = new Map<string, UpsetEvent[]>();
  for (const event of events) {
    const dt = new Date(event.occurredAt);
    if (Number.isNaN(dt.getTime())) continue;
    const key = formatLocalDateKey(dt);
    const list = byDay.get(key) ?? [];
    list.push(event);
    byDay.set(key, list);
  }

  for (const list of byDay.values()) {
    list.sort((a, b) => Date.parse(a.occurredAt) - Date.parse(b.occurredAt));
  }

  const firstOfMonth = new Date(year, monthIndex, 1);
  // Monday-first offset: JS getDay() returns Sun=0..Sat=6 -> Mon=0..Sun=6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const gridStart = new Date(year, monthIndex, 1 - startOffset);
  const todayKey = formatLocalDateKey(today);

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < 42; i++) {
    const current = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i
    );
    const dateKey = formatLocalDateKey(current);
    const dayEvents = byDay.get(dateKey) ?? [];
    const seen = new Set<EmotionType>();
    const emotionDots: EmotionType[] = [];
    for (const ev of dayEvents) {
      if (!seen.has(ev.emotion)) {
        seen.add(ev.emotion);
        emotionDots.push(ev.emotion);
      }
      if (emotionDots.length >= 4) break;
    }

    cells.push({
      dateKey,
      dayOfMonth: current.getDate(),
      inCurrentMonth: current.getMonth() === monthIndex && current.getFullYear() === year,
      isToday: dateKey === todayKey,
      events: dayEvents,
      count: dayEvents.length,
      emotionDots,
    });
  }

  return cells;
}

export function getPeriodRange(
  period: StatsPeriod,
  anchorDate: Date,
  locale: "vi" | "en" = "vi"
): PeriodRange {
  const loc = locale === "vi" ? "vi-VN" : "en-US";
  const y = anchorDate.getFullYear();
  const m = anchorDate.getMonth();
  const d = anchorDate.getDate();

  if (period === "week") {
    const offset = (anchorDate.getDay() + 6) % 7;
    const start = new Date(y, m, d - offset, 0, 0, 0, 0);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7, 0, 0, 0, 0);
    const lastDay = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1);
    const fmt = new Intl.DateTimeFormat(loc, { day: "2-digit", month: "2-digit" });
    return {
      start,
      end,
      label: `${fmt.format(start)} – ${fmt.format(lastDay)}/${lastDay.getFullYear()}`,
    };
  }

  if (period === "month") {
    const start = new Date(y, m, 1, 0, 0, 0, 0);
    const end = new Date(y, m + 1, 1, 0, 0, 0, 0);
    const fmt = new Intl.DateTimeFormat(loc, { month: "long", year: "numeric" });
    return { start, end, label: fmt.format(start) };
  }

  if (period === "year") {
    const start = new Date(y, 0, 1, 0, 0, 0, 0);
    const end = new Date(y + 1, 0, 1, 0, 0, 0, 0);
    return { start, end, label: String(y) };
  }

  // decade: e.g., 2020–2029
  const decadeStartYear = Math.floor(y / 10) * 10;
  const start = new Date(decadeStartYear, 0, 1, 0, 0, 0, 0);
  const end = new Date(decadeStartYear + 10, 0, 1, 0, 0, 0, 0);
  return {
    start,
    end,
    label: `${decadeStartYear}–${decadeStartYear + 9}`,
  };
}

export function shiftAnchorDate(
  anchorDate: Date,
  period: StatsPeriod,
  direction: -1 | 1
): Date {
  const y = anchorDate.getFullYear();
  const m = anchorDate.getMonth();
  const d = anchorDate.getDate();

  if (period === "week") return new Date(y, m, d + direction * 7);
  if (period === "month") return new Date(y, m + direction, 1);
  if (period === "year") return new Date(y + direction, 0, 1);
  return new Date(y + direction * 10, 0, 1);
}

export function filterEventsByPeriod(
  events: UpsetEvent[],
  period: StatsPeriod,
  anchorDate: Date
): UpsetEvent[] {
  const range = getPeriodRange(period, anchorDate);
  const startMs = range.start.getTime();
  const endMs = range.end.getTime();
  return events.filter((event) => {
    const ms = Date.parse(event.occurredAt);
    return !Number.isNaN(ms) && ms >= startMs && ms < endMs;
  });
}

export function buildTrendBuckets(
  events: UpsetEvent[],
  period: StatsPeriod,
  anchorDate: Date,
  locale: "vi" | "en" = "vi"
): TrendBucket[] {
  const range = getPeriodRange(period, anchorDate, locale);
  const buckets: TrendBucket[] = [];
  const indexMap = new Map<string, TrendBucket>();

  if (period === "week") {
    const weekLabels =
      locale === "vi"
        ? ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]
        : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    for (let i = 0; i < 7; i++) {
      const dt = new Date(
        range.start.getFullYear(),
        range.start.getMonth(),
        range.start.getDate() + i
      );
      const key = formatLocalDateKey(dt);
      const bucket: TrendBucket = {
        key,
        label: `${weekLabels[i]} ${dt.getDate()}`,
        total: 0,
        byEmotion: emptyEmotionCounts(),
        events: [],
      };
      buckets.push(bucket);
      indexMap.set(key, bucket);
    }
  } else if (period === "month") {
    const daysInMonth = new Date(
      range.start.getFullYear(),
      range.start.getMonth() + 1,
      0
    ).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const dt = new Date(range.start.getFullYear(), range.start.getMonth(), day);
      const key = formatLocalDateKey(dt);
      const bucket: TrendBucket = {
        key,
        label: String(day),
        total: 0,
        byEmotion: emptyEmotionCounts(),
        events: [],
      };
      buckets.push(bucket);
      indexMap.set(key, bucket);
    }
  } else if (period === "year") {
    const year = range.start.getFullYear();
    for (let m = 0; m < 12; m++) {
      const key = `${year}-${String(m + 1).padStart(2, "0")}`;
      const label = locale === "vi" ? `T${m + 1}` : new Intl.DateTimeFormat("en-US", { month: "short" }).format(new Date(year, m, 1));
      const bucket: TrendBucket = {
        key,
        label,
        total: 0,
        byEmotion: emptyEmotionCounts(),
        events: [],
      };
      buckets.push(bucket);
      indexMap.set(key, bucket);
    }
  } else {
    const startYear = range.start.getFullYear();
    for (let offset = 0; offset < 10; offset++) {
      const y = startYear + offset;
      const key = String(y);
      const bucket: TrendBucket = {
        key,
        label: String(y),
        total: 0,
        byEmotion: emptyEmotionCounts(),
        events: [],
      };
      buckets.push(bucket);
      indexMap.set(key, bucket);
    }
  }

  for (const event of events) {
    const dt = new Date(event.occurredAt);
    if (Number.isNaN(dt.getTime())) continue;
    let key: string;
    if (period === "week" || period === "month") {
      key = formatLocalDateKey(dt);
    } else if (period === "year") {
      key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    } else {
      key = String(dt.getFullYear());
    }
    const bucket = indexMap.get(key);
    if (!bucket) continue;
    bucket.total += 1;
    bucket.byEmotion[event.emotion] += 1;
    bucket.events.push(event);
  }

  return buckets;
}

export function buildEmotionBreakdown(events: UpsetEvent[]): EmotionBreakdownItem[] {
  const counts = emptyEmotionCounts();
  for (const event of events) {
    counts[event.emotion] += 1;
  }
  const total = events.length;
  return EMOTION_LIST.map((item) => ({
    emotion: item.id,
    count: counts[item.id],
    percentage: total === 0 ? 0 : Math.round((counts[item.id] / total) * 100),
  })).sort((a, b) => b.count - a.count);
}

export function buildForgetRateSummary(events: UpsetEvent[]): ForgetRateSummary {
  let forgotten = 0;
  let stillRemembers = 0;
  let unreviewed = 0;

  for (const event of events) {
    if (event.reviewStatus === "forgotten") forgotten += 1;
    else if (event.reviewStatus === "still_remembers") stillRemembers += 1;
    else unreviewed += 1;
  }

  const total = events.length;
  const reviewedTotal = forgotten + stillRemembers;
  return {
    total,
    forgotten,
    stillRemembers,
    unreviewed,
    reviewedTotal,
    forgetRateOfReviewed:
      reviewedTotal === 0 ? null : Math.round((forgotten / reviewedTotal) * 100),
    forgottenPercentOfTotal: total === 0 ? 0 : Math.round((forgotten / total) * 100),
    stillRemembersPercentOfTotal:
      total === 0 ? 0 : Math.round((stillRemembers / total) * 100),
    unreviewedPercentOfTotal: total === 0 ? 0 : Math.round((unreviewed / total) * 100),
  };
}

export function buildTopCulprits(events: UpsetEvent[]): CulpritSummary[] {
  const groups = new Map<
    string,
    {
      count: number;
      casingCounts: Map<string, number>;
      emotionCounts: Record<EmotionType, number>;
    }
  >();

  for (const event of events) {
    const trimmed = event.whoUpset.trim();
    if (!trimmed) continue;
    const key = trimmed.toLocaleLowerCase("vi");
    let group = groups.get(key);
    if (!group) {
      group = {
        count: 0,
        casingCounts: new Map(),
        emotionCounts: emptyEmotionCounts(),
      };
      groups.set(key, group);
    }
    group.count += 1;
    group.casingCounts.set(trimmed, (group.casingCounts.get(trimmed) ?? 0) + 1);
    group.emotionCounts[event.emotion] += 1;
  }

  const total = events.length;
  const result: CulpritSummary[] = [];

  for (const [normalizedKey, group] of groups.entries()) {
    let displayName = normalizedKey;
    let bestCasingCount = -1;
    for (const [label, count] of group.casingCounts.entries()) {
      if (count > bestCasingCount) {
        bestCasingCount = count;
        displayName = label;
      }
    }

    let topEmotion: EmotionType = "mad";
    let bestEmotionCount = -1;
    for (const item of EMOTION_LIST) {
      const c = group.emotionCounts[item.id];
      if (c > bestEmotionCount) {
        bestEmotionCount = c;
        topEmotion = item.id;
      }
    }

    result.push({
      normalizedKey,
      displayName,
      count: group.count,
      percentage: total === 0 ? 0 : Math.round((group.count / total) * 100),
      topEmotion,
    });
  }

  return result.sort((a, b) => b.count - a.count || a.displayName.localeCompare(b.displayName, "vi"));
}
