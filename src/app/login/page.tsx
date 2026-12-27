import { redirect } from "next/navigation";
import { LoginCard } from "@/components/auth/LoginCard";
import { getAppSession } from "@/lib/auth";
import { isDevPreviewEnabled } from "@/lib/supabase/env";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const devPreview = isDevPreviewEnabled();
  const params = await searchParams;

  // In live mode, send already signed-in users straight to their home screen.
  if (!devPreview) {
    const session = await getAppSession();
    if (session.status === "allowed") {
      redirect(session.role === "admin" ? "/admin" : "/");
    }
    if (session.status === "unauthorized") {
      redirect("/unauthorized");
    }
  }

  return <LoginCard devPreview={devPreview} initialError={params.error} />;
}
