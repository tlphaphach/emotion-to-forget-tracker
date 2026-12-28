"use client";

import { useEffect, useState } from "react";
import { consumePraiseAction, openPraiseAction } from "@/app/actions/user-actions";
import { PraisePostcardArt } from "@/components/stickers/PraisePostcardArt";
import styles from "@/components/user/OneTimePraiseModal.module.css";
import { useLocale } from "@/lib/i18n/context";
import { formatTemplate } from "@/lib/i18n/dictionaries";
import type { ActivePraise, ActivePraiseQueue } from "@/lib/types";

interface OneTimePraiseModalProps {
  praise: ActivePraise;
  waitingCount: number;
  onQueueUpdated: (queue: ActivePraiseQueue) => void;
  onRefreshQueue: () => Promise<void>;
}

export function OneTimePraiseModal({
  praise,
  waitingCount,
  onQueueUpdated,
  onRefreshQueue,
}: OneTimePraiseModalProps) {
  const { locale, dict } = useLocale();
  // Snapshot the opened postcard so background queue polling never swaps/closes an open modal.
  const [openedPraise, setOpenedPraise] = useState<ActivePraise | null>(null);
  const [confirmingClose, setConfirmingClose] = useState(false);
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOpen = openedPraise !== null;

  // Prevent accidental Escape key dismissal while reading a one-time praise.
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [isOpen]);

  async function handleOpen() {
    setError(null);
    setConfirmingClose(false);
    setOpenedPraise(praise);
    // Mark first_opened_at without consuming so accidental page reload keeps it readable.
    try {
      await openPraiseAction(praise.id);
    } catch {
      // Keep the postcard readable if background tracking fails; close step re-syncs with server.
    }
  }

  async function handleConfirmClose() {
    if (!openedPraise) return;
    setClosing(true);
    setError(null);
    try {
      const result = await consumePraiseAction(openedPraise.id);
      if (result.ok) {
        setOpenedPraise(null);
        setConfirmingClose(false);
        onQueueUpdated(result.data);
        return;
      }
      if (result.error === "already_closed") {
        setOpenedPraise(null);
        setConfirmingClose(false);
        await onRefreshQueue();
        return;
      }
      setError(dict.common.unknownError);
    } catch {
      setError(dict.common.unknownError);
    } finally {
      setClosing(false);
    }
  }

  const hasMultiple = waitingCount > 1;
  const formattedDate = openedPraise
    ? new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(openedPraise.createdAt))
    : "";

  return (
    <>
      <div className={`halftone-pink ${styles.giftBanner}`}>
        <div className={styles.giftLeft}>
          <div className={styles.giftIcon}>
            <PraisePostcardArt style={praise.badgeStyle} size={62} />
          </div>
          <div>
            <div className={styles.giftTagRow}>
              <span className={styles.giftTag}>{dict.praise.bannerTag}</span>
              {hasMultiple ? (
                <span id="praise-waiting-count" className={styles.giftCountPill}>
                  {formatTemplate(dict.praise.waitingBadge, {
                    count: waitingCount,
                  })}
                </span>
              ) : null}
            </div>
            <p className={styles.giftTitle}>
              {hasMultiple
                ? formatTemplate(dict.praise.bannerTitleMany, {
                    count: waitingCount,
                  })
                : dict.praise.bannerTitle}
            </p>
            <p className={styles.giftSub}>
              {hasMultiple
                ? dict.praise.bannerSubtitleMany
                : dict.praise.bannerSubtitle}
            </p>
          </div>
        </div>
        <button
          type="button"
          id="btn-open-praise"
          onClick={handleOpen}
          className="comic-btn comic-btn-primary"
        >
          {hasMultiple ? dict.praise.openNextButton : dict.praise.openButton}
        </button>
      </div>

      {openedPraise ? (
        <div
          className="comic-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="praise-modal-warning"
        >
          <article className={styles.postcard}>
            <div className={styles.warningStrip}>
              <p id="praise-modal-warning" className={styles.warningBadge}>
                {dict.praise.warningBadge}
              </p>
              <p className={styles.warningText}>{dict.praise.warningText}</p>
            </div>

            <div className={styles.postcardBody}>
              <div className={styles.artWrap}>
                <PraisePostcardArt style={openedPraise.badgeStyle} size={116} />
              </div>

              <p className={styles.fromLabel}>{dict.praise.fromLabel}</p>

              <blockquote
                id="praise-message-text"
                className={`comic-font-speech ${styles.messageBubble}`}
              >
                {openedPraise.message}
              </blockquote>

              <p className={styles.sentMeta}>
                {dict.praise.sentLabel}: {formattedDate}
              </p>

              {error ? (
                <div className={styles.errorBox} role="alert">
                  {error}
                </div>
              ) : null}

              {!confirmingClose ? (
                <button
                  type="button"
                  id="btn-praise-close-step1"
                  onClick={() => setConfirmingClose(true)}
                  className="comic-btn comic-btn-ink"
                >
                  {dict.praise.closeStep1}
                </button>
              ) : (
                <div className={styles.confirmPanel}>
                  <p className={styles.confirmQuestion}>
                    {dict.praise.confirmQuestion}
                  </p>
                  <div className={styles.confirmBtns}>
                    <button
                      type="button"
                      id="btn-praise-confirm-no"
                      disabled={closing}
                      onClick={() => setConfirmingClose(false)}
                      className="comic-btn comic-btn-primary comic-btn-sm"
                    >
                      {dict.praise.confirmNo}
                    </button>
                    <button
                      type="button"
                      id="btn-praise-confirm-yes"
                      disabled={closing}
                      onClick={handleConfirmClose}
                      className="comic-btn comic-btn-danger comic-btn-sm"
                    >
                      {closing ? dict.praise.closing : dict.praise.confirmYes}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </article>
        </div>
      ) : null}
    </>
  );
}
