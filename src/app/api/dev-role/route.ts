import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  DEV_ROLE_COOKIE_NAME,
  isDevPreviewEnabled,
} from "@/lib/supabase/env";

const devRoleSchema = z.object({
  role: z.enum(["user", "admin", "unauthorized"]),
});

export async function POST(request: NextRequest) {
  if (!isDevPreviewEnabled()) {
    return new NextResponse(null, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = devRoleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  const redirectTo =
    parsed.data.role === "admin"
      ? "/admin"
      : parsed.data.role === "unauthorized"
        ? "/unauthorized"
        : "/";

  const response = NextResponse.json({ ok: true, role: parsed.data.role, redirectTo });
  response.cookies.set(DEV_ROLE_COOKIE_NAME, parsed.data.role, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
