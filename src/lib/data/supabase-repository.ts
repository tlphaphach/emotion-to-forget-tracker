import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  AddAllowedUserRecord,
  CreateUpsetEventRecord,
  DataRepository,
  SendOrReplacePraiseRecord,
  UpdateEventReviewRecord,
} from "@/lib/data/repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  ActivePraise,
  AllowedUser,
  EmotionType,
  Praise,
  PraiseBadgeStyle,
  ReviewStatus,
  UpsetEvent,
} from "@/lib/types";

interface DbAllowedUserRow {
  id: string;
  email: string;
  role: "admin" | "user";
  display_name: string;
  is_active: boolean;
  added_by_email: string | null;
  created_at: string;
  updated_at: string;
}

interface DbUpsetEventRow {
  id: string;
  user_id: string;
  user_email: string;
  occurred_at: string;
  who_upset: string;
  description: string | null;
  emotion: EmotionType;
  review_status: ReviewStatus;
  admin_note: string | null;
  reviewed_at: string | null;
  created_at: string;
}

interface DbPraiseRow {
  id: string;
  target_email: string;
  created_by_email: string;
  message: string;
  badge_style: PraiseBadgeStyle;
  first_opened_at: string | null;
  consumed_at: string | null;
  created_at: string;
}

function mapAllowedUser(row: DbAllowedUserRow): AllowedUser {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    displayName: row.display_name,
    isActive: row.is_active,
    addedByEmail: row.added_by_email,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapEvent(row: DbUpsetEventRow): UpsetEvent {
  return {
    id: row.id,
    userId: row.user_id,
    userEmail: row.user_email,
    occurredAt: row.occurred_at,
    whoUpset: row.who_upset,
    description: row.description,
    emotion: row.emotion,
    reviewStatus: row.review_status,
    adminNote: row.admin_note,
    reviewedAt: row.reviewed_at,
    createdAt: row.created_at,
  };
}

function mapPraise(row: DbPraiseRow): Praise {
  return {
    id: row.id,
    targetEmail: row.target_email,
    createdByEmail: row.created_by_email,
    message: row.message,
    badgeStyle: row.badge_style,
    firstOpenedAt: row.first_opened_at,
    consumedAt: row.consumed_at,
    createdAt: row.created_at,
  };
}

export class SupabaseRepository implements DataRepository {
  private async client(): Promise<SupabaseClient> {
    return createSupabaseServerClient();
  }

  async createUpsetEvent(record: CreateUpsetEventRecord): Promise<void> {
    const supabase = await this.client();
    // CRITICAL: NEVER chain .select() after .insert() — normal users have INSERT-only RLS.
    const { error } = await supabase.from("upset_events").insert({
      user_id: record.userId,
      user_email: record.userEmail.trim().toLowerCase(),
      occurred_at: record.occurredAt,
      who_upset: record.whoUpset,
      description: record.description,
      emotion: record.emotion,
      review_status: "unreviewed",
      admin_note: null,
      reviewed_at: null,
    });
    if (error) {
      throw new Error(error.message);
    }
  }

  async getActivePraiseForUser(userEmail: string): Promise<ActivePraise | null> {
    const supabase = await this.client();
    const { data, error } = await supabase
      .from("praises")
      .select("id, message, badge_style, first_opened_at, created_at")
      .ilike("target_email", userEmail.trim().toLowerCase())
      .is("consumed_at", null)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }
    if (!data) return null;
    return {
      id: data.id,
      message: data.message,
      badgeStyle: data.badge_style as PraiseBadgeStyle,
      firstOpenedAt: data.first_opened_at,
      createdAt: data.created_at,
    };
  }

  async markPraiseOpened(_userEmail: string, praiseId: string): Promise<boolean> {
    const supabase = await this.client();
    const { data, error } = await supabase.rpc("mark_praise_opened", {
      p_praise_id: praiseId,
    });
    if (error) {
      throw new Error(error.message);
    }
    return Boolean(data);
  }

  async consumePraise(_userEmail: string, praiseId: string): Promise<boolean> {
    const supabase = await this.client();
    const { data, error } = await supabase.rpc("consume_praise", {
      p_praise_id: praiseId,
    });
    if (error) {
      throw new Error(error.message);
    }
    return Boolean(data);
  }

  async listEvents(): Promise<UpsetEvent[]> {
    const supabase = await this.client();
    const { data, error } = await supabase
      .from("upset_events")
      .select(
        "id, user_id, user_email, occurred_at, who_upset, description, emotion, review_status, admin_note, reviewed_at, created_at"
      )
      .order("occurred_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }
    return (data as DbUpsetEventRow[]).map(mapEvent);
  }

  async updateEventReview(
    record: UpdateEventReviewRecord
  ): Promise<UpsetEvent | null> {
    const supabase = await this.client();
    const { data, error } = await supabase
      .from("upset_events")
      .update({
        review_status: record.reviewStatus,
        admin_note: record.adminNote,
        reviewed_at:
          record.reviewStatus === "unreviewed" ? null : new Date().toISOString(),
      })
      .eq("id", record.eventId)
      .select(
        "id, user_id, user_email, occurred_at, who_upset, description, emotion, review_status, admin_note, reviewed_at, created_at"
      )
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }
    return data ? mapEvent(data as DbUpsetEventRow) : null;
  }

  async listPraises(): Promise<Praise[]> {
    const supabase = await this.client();
    const { data, error } = await supabase
      .from("praises")
      .select(
        "id, target_email, created_by_email, message, badge_style, first_opened_at, consumed_at, created_at"
      )
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }
    return (data as DbPraiseRow[]).map(mapPraise);
  }

  async sendOrReplacePraise(record: SendOrReplacePraiseRecord): Promise<Praise> {
    const supabase = await this.client();
    const normalizedTarget = record.targetEmail.trim().toLowerCase();

    const { data: existing, error: lookupError } = await supabase
      .from("praises")
      .select("id")
      .ilike("target_email", normalizedTarget)
      .is("consumed_at", null)
      .maybeSingle();

    if (lookupError) {
      throw new Error(lookupError.message);
    }

    if (existing) {
      const { data, error } = await supabase
        .from("praises")
        .update({
          message: record.message,
          badge_style: record.badgeStyle,
          created_by_email: record.createdByEmail.trim().toLowerCase(),
          first_opened_at: null,
          created_at: new Date().toISOString(),
        })
        .eq("id", existing.id)
        .select(
          "id, target_email, created_by_email, message, badge_style, first_opened_at, consumed_at, created_at"
        )
        .single();

      if (error) {
        throw new Error(error.message);
      }
      return mapPraise(data as DbPraiseRow);
    }

    const { data, error } = await supabase
      .from("praises")
      .insert({
        target_email: normalizedTarget,
        created_by_email: record.createdByEmail.trim().toLowerCase(),
        message: record.message,
        badge_style: record.badgeStyle,
      })
      .select(
        "id, target_email, created_by_email, message, badge_style, first_opened_at, consumed_at, created_at"
      )
      .single();

    if (error) {
      throw new Error(error.message);
    }
    return mapPraise(data as DbPraiseRow);
  }

  async listAllowedUsers(): Promise<AllowedUser[]> {
    const supabase = await this.client();
    const { data, error } = await supabase
      .from("allowed_users")
      .select(
        "id, email, role, display_name, is_active, added_by_email, created_at, updated_at"
      )
      .order("created_at", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }
    return (data as DbAllowedUserRow[]).map(mapAllowedUser);
  }

  async addAllowedUser(record: AddAllowedUserRecord): Promise<AllowedUser> {
    const supabase = await this.client();
    const { data, error } = await supabase
      .from("allowed_users")
      .insert({
        email: record.email.trim().toLowerCase(),
        role: "user",
        display_name: record.displayName.trim(),
        is_active: true,
        added_by_email: record.addedByEmail.trim().toLowerCase(),
      })
      .select(
        "id, email, role, display_name, is_active, added_by_email, created_at, updated_at"
      )
      .single();

    if (error) {
      throw new Error(error.message);
    }
    return mapAllowedUser(data as DbAllowedUserRow);
  }

  async updateAllowedUserDisplayName(
    userId: string,
    displayName: string
  ): Promise<AllowedUser | null> {
    const supabase = await this.client();
    const { data, error } = await supabase
      .from("allowed_users")
      .update({ display_name: displayName.trim() })
      .eq("id", userId)
      .select(
        "id, email, role, display_name, is_active, added_by_email, created_at, updated_at"
      )
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }
    return data ? mapAllowedUser(data as DbAllowedUserRow) : null;
  }

  async toggleAllowedUserActive(
    userId: string,
    isActive: boolean,
    actingAdminEmail: string
  ): Promise<AllowedUser | null> {
    const supabase = await this.client();
    const { data: target, error: lookupError } = await supabase
      .from("allowed_users")
      .select("id, email, role")
      .eq("id", userId)
      .maybeSingle();

    if (lookupError) {
      throw new Error(lookupError.message);
    }
    if (!target) return null;

    if (
      target.email.toLowerCase() === actingAdminEmail.trim().toLowerCase() &&
      !isActive
    ) {
      throw new Error("cannot_disable_self");
    }

    const { data, error } = await supabase
      .from("allowed_users")
      .update({ is_active: isActive })
      .eq("id", userId)
      .select(
        "id, email, role, display_name, is_active, added_by_email, created_at, updated_at"
      )
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }
    return data ? mapAllowedUser(data as DbAllowedUserRow) : null;
  }
}
