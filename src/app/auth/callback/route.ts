import { NextResponse, type NextRequest } from "next/server";
import { getAppSession } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sanitizeRedirectPath } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = sanitizeRedirectPath(searchParams.get("next"));

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
  }

  const session = await getAppSession();
  if (session.status === "unauthorized") {
    return NextResponse.redirect(`${origin}/unauthorized`);
  }
  if (session.status === "allowed" && session.role === "admin") {
    return NextResponse.redirect(
      `${origin}${next.startsWith("/admin") ? next : "/admin"}`
    );
  }
  if (session.status === "allowed") {
    return NextResponse.redirect(`${origin}${next === "/login" ? "/" : next}`);
  }

  return NextResponse.redirect(`${origin}/login?error=session_missing`);
}
