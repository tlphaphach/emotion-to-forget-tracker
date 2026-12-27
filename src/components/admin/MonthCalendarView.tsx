"use client";

import { useMemo, useState } from "react";
import styles from "@/components/admin/AdminDashboard.module.css";
import { EmotionSticker } from "@/components/stickers/EmotionSticker";
import { EMOTION_MAP } from "@/lib/emotions";
import { useLocale } from "@/lib/i18n/context";
import { formatTemplate } from "@/lib/i18n/dictionaries";
import { buildMonthCalendarGrid, formatLocalDateKey } from "@/lib/stats";
import type { UpsetEvent } from "@/lib/types";

interface MonthCalendarViewProps {
  events: UpsetEvent[];
  onSelectEvent: (event: UpsetEvent) => void;
}

export function MonthCalendarView({
  events,
  onSelectEvent,
}: MonthCalendarViewProps) {
  const { locale, dict } = useLocale();
  const today = useMemo(() => new Date(), []);
  const [cursorYear, setCursorYear] = useState(today.getFullYear());
  const [cursorMonth, setCursorMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState<string>(() =>
    formatLocalDateKey(today)
  );

  const cells = useMemo(
    () => buildMonthCalendarGrid(cursorYear, cursorMonth, events, today),
    [cursorYear, cursorMonth, events, today]
  );

  const selectedCell =
    cells.find((c) => c.dateKey === selectedKey) ??
    cells.find((c) => c.isToday) ??
    cells.find((c) => c.inCurrentMonth);

  const monthHeading = new Intl.DateTimeFormat(
    locale === "vi" ? "vi-VN" : "en-US",
    { month: "long", year: "numeric" }
  ).format(new Date(cursorYear, cursorMonth, 1));

  function goPrevMonth() {
    if (cursorMonth === 0) {
      setCursorYear((y) => y - 1);
      setCursorMonth(11);
    } else {
      setCursorMonth((m) => m - 1);
    }
  }

  function goNextMonth() {
    if (cursorMonth === 11) {
      setCursorYear((y) => y + 1);
      setCursorMonth(0);
    } else {
      setCursorMonth((m) => m + 1);
    }
  }

  function goToday() {
    const now = new Date();
    setCursorYear(now.getFullYear());
    setCursorMonth(now.getMonth());
    setSelectedKey(formatLocalDateKey(now));
  }

  const formattedSelectedDate = selectedCell
    ? new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(`${selectedCell.dateKey}T12:00:00`))
    : "";

  return (
    <section className={`comic-panel ${styles.panel}`}>
      <div className={styles.calendarLayout}>
        <div>
          <div className={styles.calendarHeader}>
            <h2 className={styles.calendarTitle}>{monthHeading}</h2>
            <div className={styles.navControls}>
              <button
                type="button"
                id="cal-prev-month"
                onClick={goPrevMonth}
                className="comic-btn comic-btn-sm"
              >
                ← {dict.common.prev}
              </button>
              <button
                type="button"
                id="cal-today"
                onClick={goToday}
                className="comic-btn comic-btn-cyan comic-btn-sm"
              >
                {dict.common.today}
              </button>
              <button
                type="button"
                id="cal-next-month"
                onClick={goNextMonth}
                className="comic-btn comic-btn-sm"
              >
                {dict.common.next} →
              </button>
            </div>
          </div>

          <div className={styles.weekdayRow}>
            {dict.admin.calendar.weekdays.map((dayLabel) => (
              <div key={dayLabel} className={styles.weekdayCell}>
                {dayLabel}
              </div>
            ))}
          </div>

          <div className={styles.calendarGrid} role="grid" aria-label={monthHeading}>
            {cells.map((cell) => {
              const isSelected = cell.dateKey === selectedCell?.dateKey;
              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  data-date={cell.dateKey}
                  onClick={() => setSelectedKey(cell.dateKey)}
                  className={[
                    styles.dayCell,
                    !cell.inCurrentMonth ? styles.dayOutside : "",
                    cell.isToday ? styles.dayToday : "",
                    isSelected ? styles.daySelected : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <div
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "0.2rem",
                    }}
                  >
                    <span className={styles.dayNum}>{cell.dayOfMonth}</span>
                    {cell.count > 0 ? (
                      <span
                        className={styles.dayCountBadge}
                        title={
                          cell.count === 1
                            ? dict.admin.calendar.eventCountOne
                            : formatTemplate(dict.admin.calendar.eventCountMany, {
                                count: cell.count,
                              })
                        }
                      >
                        {cell.count}
                      </span>
                    ) : null}
                  </div>
                  {cell.emotionDots.length > 0 ? (
                    <div className={styles.dotRow} aria-hidden="true">
                      {cell.emotionDots.map((emo) => (
                        <span
                          key={emo}
                          className={styles.emotionDot}
                          style={{ backgroundColor: EMOTION_MAP[emo].fill }}
                        />
                      ))}
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <aside className={styles.dayPanel}>
          <h3 className={styles.dayPanelTitle}>
            {formatTemplate(dict.admin.calendar.selectedDayTitle, {
              date: formattedSelectedDate,
            })}
          </h3>

          {!selectedCell || selectedCell.events.length === 0 ? (
            <div className={styles.emptyState}>
              <p>{dict.admin.calendar.noEventsDay}</p>
            </div>
          ) : (
            <div className={styles.dayEventStack}>
              {selectedCell.events.map((ev) => {
                const timeText = new Intl.DateTimeFormat(
                  locale === "vi" ? "vi-VN" : "en-US",
                  { hour: "2-digit", minute: "2-digit" }
                ).format(new Date(ev.occurredAt));

                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => onSelectEvent(ev)}
                    className={styles.eventRowBtn}
                  >
                    <EmotionSticker emotion={ev.emotion} size={46} />
                    <div className={styles.eventRowBody}>
                      <div className={styles.eventRowTop}>
                        <span className={styles.eventWho}>{ev.whoUpset}</span>
                        <span
                          className={`${styles.statusPill} ${styles[`status_${ev.reviewStatus}`]}`}
                        >
                          {dict.admin.review.statuses[ev.reviewStatus]}
                        </span>
                      </div>
                      <p className={styles.eventMeta}>
                        {timeText} · {dict.emotions[ev.emotion].label}
                      </p>
                      {ev.description ? (
                        <p className={styles.eventDescPreview}>{ev.description}</p>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
