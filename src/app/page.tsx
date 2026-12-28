import { redirect } from "next/navigation";
import { ComicHeader } from "@/components/shared/ComicHeader";
import { UpsetLoggerForm } from "@/components/user/UpsetLoggerForm";
import { requireAllowedUser } from "@/lib/auth";
import { getRepository } from "@/lib/data/factory";

export default async function HomePage() {
  const session = await requireAllowedUser();

  if (session.role === "admin") {
    redirect("/admin");
  }

  // STRICT BLIND-DROP: Normal user page NEVER reads upset_events!
  const repo = getRepository();
  const praiseQueue = await repo.getActivePraiseQueueForUser(session.email);

  return (
    <main className="page-shell page-shell-narrow">
      <ComicHeader
        displayName={session.displayName}
        userEmail={session.email}
      />
      <UpsetLoggerForm initialPraiseQueue={praiseQueue} />
    </main>
  );
}
