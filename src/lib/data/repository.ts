import type {
  ActivePraise,
  AllowedUser,
  EmotionType,
  Praise,
  PraiseBadgeStyle,
  ReviewStatus,
  UpsetEvent,
} from "@/lib/types";

export interface CreateUpsetEventRecord {
  userId: string;
  userEmail: string;
  occurredAt: string;
  whoUpset: string;
  description: string | null;
  emotion: EmotionType;
}

export interface UpdateEventReviewRecord {
  eventId: string;
  reviewStatus: ReviewStatus;
  adminNote: string | null;
}

export interface SendOrReplacePraiseRecord {
  targetEmail: string;
  createdByEmail: string;
  message: string;
  badgeStyle: PraiseBadgeStyle;
}

export interface AddAllowedUserRecord {
  email: string;
  displayName: string;
  addedByEmail: string;
}

export interface DataRepository {
  // Normal user (strict blind-drop: zero event reads)
  createUpsetEvent(record: CreateUpsetEventRecord): Promise<void>;
  getActivePraiseForUser(userEmail: string): Promise<ActivePraise | null>;
  markPraiseOpened(userEmail: string, praiseId: string): Promise<boolean>;
  consumePraise(userEmail: string, praiseId: string): Promise<boolean>;

  // Admin only
  listEvents(): Promise<UpsetEvent[]>;
  updateEventReview(record: UpdateEventReviewRecord): Promise<UpsetEvent | null>;
  listPraises(): Promise<Praise[]>;
  sendOrReplacePraise(record: SendOrReplacePraiseRecord): Promise<Praise>;
  listAllowedUsers(): Promise<AllowedUser[]>;
  addAllowedUser(record: AddAllowedUserRecord): Promise<AllowedUser>;
  updateAllowedUserDisplayName(
    userId: string,
    displayName: string
  ): Promise<AllowedUser | null>;
  toggleAllowedUserActive(
    userId: string,
    isActive: boolean,
    actingAdminEmail: string
  ): Promise<AllowedUser | null>;
}
