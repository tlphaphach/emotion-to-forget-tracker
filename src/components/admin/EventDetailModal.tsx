"use client";

import { useEffect, useState } from "react";
import { updateEventReviewAction } from "@/app/actions/admin-actions";
import styles from "@/components/admin/AdminDashboard.module.css";
import { EmotionSticker } from "@/components/stickers/EmotionSticker";
import { EMOTION_MAP, REVIEW_STATUSES } from "@/lib/emotions";
import { useLocale } from "@/lib/i18n/context";
import type { ReviewStatus, UpsetEvent } from "@/lib/types";

interface EventDetailModalProps {
  event: UpsetEvent;
  onClose: () => void;
  onUpdated: (updated: UpsetEvent) => void;
}

export function EventDetailModal({
  event,
  onClose,
  onUpdated,
}: EventDetailModalProps) {
  const { locale, dict } = useLocale();
  const [status, setStatus] = useState<ReviewStatus>(event.reviewStatus);
  const [note, setNote] = useState(event.adminNote ?? "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  async function handleSave() {
    setSaving(true);
    setFeedback(null);
    const result = await updateEventReviewAction({
      eventId: event.id,
      reviewStatus: status,
      adminNote: note.trim() || null,
    });
    setSaving(false);
    if (result.ok) {
      setFeedback({ type: "ok", text: dict.admin.review.savedToast });
      onUpdated(result.data);
      return;
    }
    setFeedback({ type: "err", text: dict.common.unknownError });
  }

  const meta = EMOTION_MAP[event.emotion];
  const formattedTime = new Intl.DateTimeFormat(
    locale === "vi" ? "vi-VN" : "en-US",
    { dateStyle: "medium", timeStyle: "short" }
  ).format(new Date(event.occurredAt));

  return (
    <div
      className="comic-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-detail-title"
      onClick={onClose}
    >
      <div
        className={styles.detailModal}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <h2 id="event-detail-title" className={`comic-font-display ${styles.modalTitle}`}>
            {dict.admin.review.modalTitle}
          </h2>
          <button
            type="button"
            id="btn-close-event-modal"
            onClick={onClose}
            className="comic-btn comic-btn-sm"
          >
            {dict.common.close}
          </button>
        </div>

        <div className={styles.detailHero} style={{ backgroundColor: meta.badgeBg }}>
          <EmotionSticker emotion={event.emotion} size={74} />
          <div>
            <p style={{ fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase" }}>
              {dict.admin.review.emotionLabel}
            </p>
            <p style={{ fontSize: "1.2rem", fontWeight: 900 }}>
              {dict.emotions[event.emotion].label}
            </p>
            <p className="comic-font-speech" style={{ fontSize: "0.95rem" }}>
              {dict.emotions[event.emotion].cheer}
            </p>
          </div>
        </div>

        <div className={styles.detailMetaGrid}>
          <div className={styles.metaCell}>
            <p className={styles.metaLbl}>{dict.admin.review.whoLabel}</p>
            <p className={styles.metaVal}>{event.whoUpset}</p>
          </div>
          <div className={styles.metaCell}>
            <p className={styles.metaLbl}>{dict.admin.review.timeLabel}</p>
            <p className={styles.metaVal}>{formattedTime}</p>
          </div>
          <div className={styles.metaCell} style={{ gridColumn: "1 / -1" }}>
            <p className={styles.metaLbl}>{dict.admin.review.userLabel}</p>
            <p className={styles.metaVal}>{event.userEmail}</p>
          </div>
        </div>

        <div>
          <p className={styles.metaLbl} style={{ marginBottom: "0.3rem" }}>
            {dict.admin.review.descLabel}
          </p>
          <div className={styles.descBox}>
            {event.description ? (
              event.description
            ) : (
              <span style={{ color: "var(--pop-muted)", fontStyle: "italic" }}>
                {dict.admin.review.noDesc}
              </span>
            )}
          </div>
        </div>

        <div style={{ marginBottom: "0.9rem" }}>
          <p className={styles.metaLbl} style={{ marginBottom: "0.45rem" }}>
            {dict.admin.review.statusLabel}
          </p>
          <div className={styles.statusBtnRow}>
            {REVIEW_STATUSES.map((st) => {
              const active = status === st;
              return (
                <button
                  key={st}
                  type="button"
                  id={`review-status-${st}`}
                  onClick={() => setStatus(st)}
                  className={`${styles.statusOptionBtn} ${styles[`status_${st}`]} ${active ? styles.statusOptionActive : ""}`}
                >
                  {active ? "✓ " : ""}
                  {dict.admin.review.statuses[st]}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label
            htmlFor="admin-review-note"
            className={styles.metaLbl}
            style={{ display: "block", marginBottom: "0.35rem" }}
          >
            {dict.admin.review.noteLabel}
          </label>
          <textarea
            id="admin-review-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={1000}
            placeholder={dict.admin.review.notePlaceholder}
            className="comic-textarea"
          />
        </div>

        {feedback ? (
          <div
            className={
              feedback.type === "ok" ? styles.toastSuccess : styles.toastError
            }
            role="status"
          >
            {feedback.text}
          </div>
        ) : null}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem" }}>
          <button
            type="button"
            onClick={onClose}
            className="comic-btn comic-btn-sm"
          >
            {dict.common.close}
          </button>
          <button
            type="button"
            id="btn-save-review"
            disabled={saving}
            onClick={handleSave}
            className="comic-btn comic-btn-primary comic-btn-sm"
          >
            {saving ? dict.common.saving : dict.common.save}
          </button>
        </div>
      </div>
    </div>
  );
}
