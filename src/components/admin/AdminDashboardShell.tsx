"use client";

import { useMemo, useState } from "react";
import styles from "@/components/admin/AdminDashboard.module.css";
import { AllowlistManagerView } from "@/components/admin/AllowlistManagerView";
import { EventDetailModal } from "@/components/admin/EventDetailModal";
import { MonthCalendarView } from "@/components/admin/MonthCalendarView";
import { PraiseManagerView } from "@/components/admin/PraiseManagerView";
import { StatisticsView } from "@/components/admin/StatisticsView";
import { ComicHeader } from "@/components/shared/ComicHeader";
import { UpsetLoggerForm } from "@/components/user/UpsetLoggerForm";
import { useLocale } from "@/lib/i18n/context";
import type { AllowedUser, Praise, UpsetEvent } from "@/lib/types";

type AdminTab = "calendar" | "statistics" | "praises" | "users";

interface AdminDashboardShellProps {
  adminEmail: string;
  adminName: string;
  initialEvents: UpsetEvent[];
  initialPraises: Praise[];
  initialUsers: AllowedUser[];
}

export function AdminDashboardShell({
  adminEmail,
  adminName,
  initialEvents,
  initialPraises,
  initialUsers,
}: AdminDashboardShellProps) {
  const { dict } = useLocale();
  const [activeTab, setActiveTab] = useState<AdminTab>("calendar");
  const [previewUserForm, setPreviewUserForm] = useState(false);
  const [events, setEvents] = useState<UpsetEvent[]>(initialEvents);
  const [praises, setPraises] = useState<Praise[]>(initialPraises);
  const [users, setUsers] = useState<AllowedUser[]>(initialUsers);
  const [userFilter, setUserFilter] = useState<string>("all");
  const [selectedEvent, setSelectedEvent] = useState<UpsetEvent | null>(null);

  const normalUsers = useMemo(
    () => users.filter((u) => u.role === "user"),
    [users]
  );

  const currentAdminDisplayName = useMemo(() => {
    const match = users.find(
      (u) => u.email.toLowerCase() === adminEmail.toLowerCase()
    );
    return match?.displayName?.trim() || adminName;
  }, [users, adminEmail, adminName]);

  const filteredEvents = useMemo(
    () =>
      userFilter === "all"
        ? events
        : events.filter(
            (ev) => ev.userEmail.toLowerCase() === userFilter.toLowerCase()
          ),
    [events, userFilter]
  );

  function handleEventUpdated(updated: UpsetEvent) {
    setEvents((prev) =>
      prev.map((ev) => (ev.id === updated.id ? updated : ev))
    );
    setSelectedEvent(updated);
  }

  function handlePraiseSaved(saved: Praise) {
    setPraises((prev) => {
      const rest = prev.filter((p) => p.id !== saved.id);
      return [saved, ...rest].sort(
        (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
      );
    });
  }

  return (
    <main className="page-shell">
      <ComicHeader
        displayName={currentAdminDisplayName}
        userEmail={adminEmail}
        rightSlot={
          <button
            type="button"
            id="btn-toggle-preview"
            onClick={() => setPreviewUserForm((p) => !p)}
            className={`comic-btn comic-btn-sm ${previewUserForm ? "comic-btn-ink" : "comic-btn-pink"}`}
          >
            {previewUserForm
              ? dict.admin.exitPreview
              : dict.admin.previewToggle}
          </button>
        }
      />

      {previewUserForm ? (
        <div className="page-shell-narrow" style={{ margin: "0 auto" }}>
          <UpsetLoggerForm
            initialPraiseQueue={{ nextPraise: null, waitingCount: 0 }}
            sandboxMode
            onExitSandbox={() => setPreviewUserForm(false)}
          />
        </div>
      ) : (
        <>
          <div className={styles.shellTopBar}>
            <div className={styles.headingBlock}>
              <h1 className={`comic-font-display ${styles.heading}`}>
                {dict.admin.heading}
              </h1>
              <p className={styles.subheading}>{dict.admin.subheading}</p>
            </div>

            {normalUsers.length > 1 ? (
              <div className={styles.filterRow}>
                <label htmlFor="admin-user-filter" className="sr-only">
                  {dict.common.allUsers}
                </label>
                <select
                  id="admin-user-filter"
                  value={userFilter}
                  onChange={(e) => setUserFilter(e.target.value)}
                  className={`comic-select ${styles.userFilterSelect}`}
                >
                  <option value="all">{dict.common.allUsers}</option>
                  {normalUsers.map((u) => (
                    <option key={u.id} value={u.email}>
                      {u.displayName || u.email}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>

          <nav className={styles.tabs} aria-label="Admin sections">
            <button
              type="button"
              id="admin-tab-calendar"
              onClick={() => setActiveTab("calendar")}
              className={`${styles.tabBtn} ${activeTab === "calendar" ? styles.tabActive : ""}`}
            >
              {dict.admin.tabs.calendar}
              <span className={styles.tabCount}>{filteredEvents.length}</span>
            </button>
            <button
              type="button"
              id="admin-tab-statistics"
              onClick={() => setActiveTab("statistics")}
              className={`${styles.tabBtn} ${activeTab === "statistics" ? styles.tabActive : ""}`}
            >
              {dict.admin.tabs.statistics}
            </button>
            <button
              type="button"
              id="admin-tab-praises"
              onClick={() => setActiveTab("praises")}
              className={`${styles.tabBtn} ${activeTab === "praises" ? styles.tabActive : ""}`}
            >
              {dict.admin.tabs.praises}
              <span className={styles.tabCount}>
                {praises.filter((p) => p.consumedAt === null).length}
              </span>
            </button>
            <button
              type="button"
              id="admin-tab-users"
              onClick={() => setActiveTab("users")}
              className={`${styles.tabBtn} ${activeTab === "users" ? styles.tabActive : ""}`}
            >
              {dict.admin.tabs.users}
              <span className={styles.tabCount}>{users.length}</span>
            </button>
          </nav>

          {activeTab === "calendar" ? (
            <MonthCalendarView
              events={filteredEvents}
              onSelectEvent={setSelectedEvent}
            />
          ) : null}

          {activeTab === "statistics" ? (
            <StatisticsView
              events={filteredEvents}
              onSelectEvent={setSelectedEvent}
            />
          ) : null}

          {activeTab === "praises" ? (
            <PraiseManagerView
              allowedUsers={users}
              praises={praises}
              onPraiseSaved={handlePraiseSaved}
            />
          ) : null}

          {activeTab === "users" ? (
            <AllowlistManagerView
              users={users}
              currentAdminEmail={adminEmail}
              onUserAdded={(created) => setUsers((prev) => [...prev, created])}
              onUserUpdated={(updated) =>
                setUsers((prev) =>
                  prev.map((u) => (u.id === updated.id ? updated : u))
                )
              }
            />
          ) : null}

          {selectedEvent ? (
            <EventDetailModal
              event={selectedEvent}
              onClose={() => setSelectedEvent(null)}
              onUpdated={handleEventUpdated}
            />
          ) : null}
        </>
      )}
    </main>
  );
}
