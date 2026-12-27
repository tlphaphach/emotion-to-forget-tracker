export interface SupabasePublicEnv {
  url: string;
  key: string;
}

export function getSupabasePublicEnv(
  env?: NodeJS.ProcessEnv
): SupabasePublicEnv | null {
  // Literal process.env.NEXT_PUBLIC_* accesses are required so Next.js / Turbopack
  // statically inlines them into browser bundles.
  const url = (
    env ? env.NEXT_PUBLIC_SUPABASE_URL : process.env.NEXT_PUBLIC_SUPABASE_URL
  )?.trim();
  const key = (
    env
      ? (env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
      : (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  )?.trim();

  if (!url || !key) {
    return null;
  }

  return { url, key };
}

export function getSupabaseSecretKey(
  env: NodeJS.ProcessEnv = process.env
): string | null {
  const secret = env.SUPABASE_SECRET_KEY?.trim();
  return secret && secret.length > 0 ? secret : null;
}

export function getAdminBootstrapEmail(
  env: NodeJS.ProcessEnv = process.env
): string | null {
  const email = env.ADMIN_EMAIL?.trim().toLowerCase();
  return email && email.includes("@") ? email : null;
}

export function isDevPreviewEnabled(
  env: NodeJS.ProcessEnv = process.env
): boolean {
  return (
    env.NODE_ENV !== "production" &&
    env.DEV_PREVIEW_MODE === "true" &&
    !env.VERCEL
  );
}

export const DEV_ROLE_COOKIE_NAME = "dev_preview_role";

export type DevPreviewRole = "user" | "admin" | "unauthorized";

export function normalizeDevPreviewRole(
  raw: string | undefined | null
): DevPreviewRole {
  if (raw === "admin" || raw === "unauthorized") {
    return raw;
  }
  return "user";
}
