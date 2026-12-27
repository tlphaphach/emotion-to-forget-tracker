import { redirect } from "next/navigation";
import { UnauthorizedCard } from "@/components/auth/UnauthorizedCard";
import { getAppSession } from "@/lib/auth";

export default async function UnauthorizedPage() {
  const session = await getAppSession();

  if (session.status === "unauthenticated") {
    redirect("/login");
  }
  if (session.status === "allowed") {
    redirect(session.role === "admin" ? "/admin" : "/");
  }

  return <UnauthorizedCard email={session.email} />;
}
