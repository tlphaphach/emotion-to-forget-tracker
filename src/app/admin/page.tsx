import { AdminDashboardShell } from "@/components/admin/AdminDashboardShell";
import { requireAdmin } from "@/lib/auth";
import { getRepository } from "@/lib/data/factory";

export default async function AdminPage() {
  const session = await requireAdmin();
  const repo = getRepository();

  // Fetch independent admin datasets in parallel to eliminate waterfalls.
  const [events, praises, allowedUsers] = await Promise.all([
    repo.listEvents(),
    repo.listPraises(),
    repo.listAllowedUsers(),
  ]);

  return (
    <AdminDashboardShell
      adminEmail={session.email}
      adminName={session.displayName}
      initialEvents={events}
      initialPraises={praises}
      initialUsers={allowedUsers}
    />
  );
}
