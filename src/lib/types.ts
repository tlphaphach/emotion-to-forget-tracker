export type Locale = "vi" | "en";

export type UserRole = "admin" | "user";

export type EmotionType =
  | "mad"
  | "angry"
  | "sad"
  | "crying"
  | "little_upset"
  | "just_saying";

export type ReviewStatus = "unreviewed" | "forgotten" | "still_remembers";

export type PraiseBadgeStyle = "hearts" | "superstar" | "bouquet" | "crown";

export type StatsPeriod = "week" | "month" | "year" | "decade";

export type PraiseLifecycleStatus = "waiting" | "opened" | "closed";

export interface AllowedUser {
  id: string;
  email: string;
  role: UserRole;
  displayName: string;
  isActive: boolean;
  addedByEmail: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpsetEvent {
  id: string;
  userId: string;
  userEmail: string;
  occurredAt: string;
  whoUpset: string;
  description: string | null;
  emotion: EmotionType;
  reviewStatus: ReviewStatus;
  adminNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface Praise {
  id: string;
  targetEmail: string;
  createdByEmail: string;
  message: string;
  badgeStyle: PraiseBadgeStyle;
  firstOpenedAt: string | null;
  consumedAt: string | null;
  createdAt: string;
}

export interface ActivePraise {
  id: string;
  message: string;
  badgeStyle: PraiseBadgeStyle;
  firstOpenedAt: string | null;
  createdAt: string;
}

export interface ActivePraiseQueue {
  nextPraise: ActivePraise | null;
  waitingCount: number;
}

export type AppSession =
  | { status: "unauthenticated" }
  | { status: "unauthorized"; userId: string; email: string }
  | {
      status: "allowed";
      userId: string;
      email: string;
      role: UserRole;
      displayName: string;
      isDevPreview: boolean;
    };

export type ActionResult<T = undefined> =
  | (T extends undefined ? { ok: true } : { ok: true; data: T })
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export function getPraiseLifecycleStatus(praise: Praise): PraiseLifecycleStatus {
  if (praise.consumedAt) {
    return "closed";
  }
  if (praise.firstOpenedAt) {
    return "opened";
  }
  return "waiting";
}

export function compareActivePraiseDeliveryOrder(
  a: Pick<ActivePraise, "id" | "firstOpenedAt" | "createdAt">,
  b: Pick<ActivePraise, "id" | "firstOpenedAt" | "createdAt">
): number {
  const aOpened = a.firstOpenedAt !== null;
  const bOpened = b.firstOpenedAt !== null;
  if (aOpened !== bOpened) {
    return aOpened ? -1 : 1;
  }
  if (aOpened && bOpened && a.firstOpenedAt && b.firstOpenedAt) {
    const openedDiff = Date.parse(a.firstOpenedAt) - Date.parse(b.firstOpenedAt);
    if (openedDiff !== 0) {
      return openedDiff;
    }
  }
  const createdDiff = Date.parse(a.createdAt) - Date.parse(b.createdAt);
  if (createdDiff !== 0) {
    return createdDiff;
  }
  return a.id.localeCompare(b.id);
}
