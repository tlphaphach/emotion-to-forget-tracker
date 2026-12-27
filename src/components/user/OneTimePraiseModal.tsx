"use client";

import { useEffect, useState } from "react";
import { consumePraiseAction, openPraiseAction } from "@/app/actions/user-actions";
import { PraisePostcardArt } from "@/components/stickers/PraisePostcardArt";
import styles from "@/components/user/OneTimePraiseModal.module.css";
import { useLocale } from "@/lib/i18n/context";
import type { ActivePraise } from "@/lib/types";

interface OneTimePraiseModalProps {
  praise: ActivePraise;
  onConsumed: () => void;
}

export function OneTimePraiseModal({
  praise,
  onConsumed,
}: OneTimePraiseModalProps) {
  const { locale, dict } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const [confirmingClose, setConfirmingClose] = useState(false);
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    setIsOpen(true);
    // Mark first_opened_at without consuming so accidental page reload keeps it readable.
    await openPraiseAction(praise.id);
  }

  async function handleConfirmClose() {
    setClosing(true);
    setError(null);
    const result = await consumePraiseAction(praise.id);
    if (result.ok) {
      setIsOpen(false);
      setConfirmingClose(false);
      onConsumed();
      return;
    }
    if (result.error === "already_closed") {
      setIsOpen(false);
      onConsumed();
      return;
    }
    setError(dict.common.unknownError);
    setClosing(false);
  }

  const formattedDate = new Intl.DateTimeFormat(
    locale === "vi" ? "vi-VN" : "en-US",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  ).format(new Date(praise.createdAt));

  return (
    <>
      <div className={`halftone-pink ${styles.giftBanner}`}>
        <div className={styles.giftLeft}>
          <div className={styles.giftIcon}>
            <PraisePostcardArt style={praise.badgeStyle} size={62} />
          </div>
          <div>
            <span className={styles.giftTag}>{dict.praise.bannerTag}</span>
            <p className={styles.giftTitle}>{dict.praise.bannerTitle}</p>
            <p className={styles.giftSub}>{dict.praise.bannerSubtitle}</p>
          </div>
        </div>
        <button
          type="button"
          id="btn-open-praise"
          onClick={handleOpen}
          className="comic-btn comic-btn-primary"
        >
          {dict.praise.openButton}
        </button>
      </div>

      {isOpen ? (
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
                <PraisePostcardArt style={praise.badgeStyle} size={116} />
              </div>

              <p className={styles.fromLabel}>{dict.praise.fromLabel}</p>

              <blockquote
                id="praise-message-text"
                className={`comic-font-speech ${styles.messageBubble}`}
              >
                {praise.message}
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
