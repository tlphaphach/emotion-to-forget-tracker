import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  DEV_ROLE_COOKIE_NAME,
  getAdminBootstrapEmail,
  getSupabasePublicEnv,
  isDevPreviewEnabled,
  normalizeDevPreviewRole,
} from "@/lib/supabase/env";
import {
  createAdminBootstrapClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";
import type { AppSession, UserRole } from "@/lib/types";

export const DEV_ADMIN_EMAIL = "husband@example.com";
export const DEV_USER_EMAIL = "wife@example.com";
export const DEV_UNAUTH_EMAIL = "stranger@example.com";

export async function getAppSession(): Promise<AppSession> {
  if (isDevPreviewEnabled()) {
    const cookieStore = await cookies();
    const role = normalizeDevPreviewRole(
      cookieStore.get(DEV_ROLE_COOKIE_NAME)?.value
    );

    if (role === "unauthorized") {
      return {
        status: "unauthorized",
        userId: "dev-unauth",
        email: DEV_UNAUTH_EMAIL,
      };
    }

    if (role === "admin") {
      return {
        status: "allowed",
        userId: "dev-admin-id",
        email: DEV_ADMIN_EMAIL,
        role: "admin",
        displayName: "Chồng Yêu (Admin)",
        isDevPreview: true,
      };
    }

    return {
      status: "allowed",
      userId: "dev-user-id",
      email: DEV_USER_EMAIL,
      role: "user",
      displayName: "Vợ Yêu",
      isDevPreview: true,
    };
  }

  if (!getSupabasePublicEnv()) {
    return { status: "unauthenticated" };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user || !user.email) {
    return { status: "unauthenticated" };
  }

  const normalizedEmail = user.email.trim().toLowerCase();

  const { data: existingRow, error: lookupError } = await supabase
    .from("allowed_users")
    .select("email, role, display_name, is_active")
    .ilike("email", normalizedEmail)
    .maybeSingle();

  let allowed = !lookupError ? existingRow : null;

  // One-time bootstrap: if ADMIN_EMAIL matches the authenticated user and isn't in allowed_users yet.
  if (!allowed && getAdminBootstrapEmail() === normalizedEmail) {
    const adminClient = createAdminBootstrapClient();
    if (adminClient) {
      const { data: inserted } = await adminClient
        .from("allowed_users")
        .upsert(
          {
            email: normalizedEmail,
            role: "admin",
            display_name:
              typeof user.user_metadata?.full_name === "string"
                ? user.user_metadata.full_name.slice(0, 80)
                : "Admin",
            is_active: true,
            added_by_email: "bootstrap",
          },
          { onConflict: "email" }
        )
        .select("email, role, display_name, is_active")
        .maybeSingle();

      if (inserted) {
        allowed = inserted;
      }
    }
  }

  if (!allowed || !allowed.is_active) {
    return {
      status: "unauthorized",
      userId: user.id,
      email: normalizedEmail,
    };
  }

  const role: UserRole = allowed.role === "admin" ? "admin" : "user";

  return {
    status: "allowed",
    userId: user.id,
    email: normalizedEmail,
    role,
    displayName:
      allowed.display_name?.trim() ||
      (typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : normalizedEmail),
    isDevPreview: false,
  };
}

export async function requireAllowedUser(): Promise<
  Extract<AppSession, { status: "allowed" }>
> {
  const session = await getAppSession();
  if (session.status === "unauthenticated") {
    redirect("/login");
  }
  if (session.status === "unauthorized") {
    redirect("/unauthorized");
  }
  return session;
}

export async function requireAdmin(): Promise<
  Extract<AppSession, { status: "allowed" }> & { role: "admin" }
> {
  const session = await requireAllowedUser();
  if (session.role !== "admin") {
    redirect("/");
  }
  return { ...session, role: "admin" };
}
