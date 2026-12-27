import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  getSupabasePublicEnv,
  getSupabaseSecretKey,
} from "@/lib/supabase/env";

export async function createSupabaseServerClient() {
  const env = getSupabasePublicEnv();
  if (!env) {
    throw new Error(
      "Supabase public environment variables are missing. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where cookies are read-only.
          // src/proxy.ts handles refreshing session cookies on requests.
        }
      },
    },
  });
}

/**
 * Server-only client used strictly for one-time ADMIN_EMAIL allowlist bootstrap
 * when SUPABASE_SECRET_KEY is configured. Never expose to client bundles.
 */
export function createAdminBootstrapClient() {
  const env = getSupabasePublicEnv();
  const secretKey = getSupabaseSecretKey();
  if (!env || !secretKey) {
    return null;
  }
  return createClient(env.url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
