"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  fetchActivePraiseQueueAction,
  submitUpsetEventAction,
} from "@/app/actions/user-actions";
import { EmotionSticker } from "@/components/stickers/EmotionSticker";
import { OneTimePraiseModal } from "@/components/user/OneTimePraiseModal";
import styles from "@/components/user/UpsetLoggerForm.module.css";
import { EMOTION_LIST } from "@/lib/emotions";
import { useLocale } from "@/lib/i18n/context";
import type { ActivePraiseQueue, EmotionType } from "@/lib/types";

interface UpsetLoggerFormProps {
  initialPraiseQueue: ActivePraiseQueue;
  sandboxMode?: boolean;
  onExitSandbox?: () => void;
}

function getLocalDateParts(date: Date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return {
    dateStr: `${y}-${m}-${d}`,
    timeStr: `${hh}:${mm}`,
  };
}

export function UpsetLoggerForm({
  initialPraiseQueue,
  sandboxMode = false,
  onExitSandbox,
}: UpsetLoggerFormProps) {
  const { dict } = useLocale();
  const [dateStr, setDateStr] = useState<string>(() => getLocalDateParts().dateStr);
  const [timeStr, setTimeStr] = useState<string>(() => getLocalDateParts().timeStr);
  const [emotion, setEmotion] = useState<EmotionType | null>(null);
  const [whoUpset, setWhoUpset] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [poofed, setPoofed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [praiseQueue, setPraiseQueue] = useState<ActivePraiseQueue>(
    sandboxMode ? { nextPraise: null, waitingCount: 0 } : initialPraiseQueue
  );

  // Refresh active one-time praise queue on focus/visibility and every 30s (normal user only).
  const refreshPraiseQueue = useCallback(async () => {
    if (sandboxMode) return;
    try {
      const res = await fetchActivePraiseQueueAction();
      if (res.ok) {
        setPraiseQueue(res.data);
      }
    } catch {
      // Ignore transient background refresh failures; next focus/interval re-syncs.
    }
  }, [sandboxMode]);

  useEffect(() => {
    if (sandboxMode) return;
    const onFocus = () => {
      void refreshPraiseQueue();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void refreshPraiseQueue();
      }
    };
    const interval = window.setInterval(() => {
      void refreshPraiseQueue();
    }, 30000);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refreshPraiseQueue, sandboxMode]);

  function resetToNow() {
    const now = getLocalDateParts();
    setDateStr(now.dateStr);
    setTimeStr(now.timeStr);
  }

  function resetFormForNextLog() {
    resetToNow();
    setEmotion(null);
    setWhoUpset("");
    setDescription("");
    setFieldErrors({});
    setErrorMsg(null);
    setPoofed(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setErrorMsg(null);
    const nextErrors: Record<string, string> = {};

    if (!emotion) {
      nextErrors.emotion = dict.userForm.validationEmotionRequired;
    }
    if (!whoUpset.trim()) {
      nextErrors.whoUpset = dict.userForm.validationWhoRequired;
    }
    const localDate = new Date(`${dateStr}T${timeStr || "00:00"}:00`);
    if (Number.isNaN(localDate.getTime())) {
      nextErrors.occurredAt = dict.userForm.validationDatetime;
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      if (sandboxMode) {
        await new Promise((resolve) => setTimeout(resolve, 260));
        setWhoUpset("");
        setDescription("");
        setEmotion(null);
        setPoofed(true);
        return;
      }

      const result = await submitUpsetEventAction({
        occurredAt: localDate.toISOString(),
        whoUpset: whoUpset.trim(),
        description: description.trim() || null,
        emotion,
      });

      if (result.ok) {
        // Clear all local state immediately so zero trace remains on screen.
        setWhoUpset("");
        setDescription("");
        setEmotion(null);
        setPoofed(true);
        return;
      }

      if (result.fieldErrors) {
        const mapped: Record<string, string> = {};
        if (result.fieldErrors.whoUpset) {
          mapped.whoUpset = dict.userForm.validationWhoRequired;
        }
        if (result.fieldErrors.occurredAt) {
          mapped.occurredAt = dict.userForm.validationDatetime;
        }
        if (result.fieldErrors.description) {
          mapped.description = dict.userForm.validationTooLong;
        }
        if (result.fieldErrors.emotion) {
          mapped.emotion = dict.userForm.validationEmotionRequired;
        }
        setFieldErrors(mapped);
      } else {
        setErrorMsg(dict.common.unknownError);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      {sandboxMode ? (
        <div className={`halftone-yellow ${styles.sandboxBanner}`}>
          <span>{dict.userForm.sandboxBanner}</span>
          {onExitSandbox ? (
            <button
              type="button"
              id="btn-exit-sandbox"
              onClick={onExitSandbox}
              className="comic-btn comic-btn-sm"
            >
              {dict.userForm.backToDashboard}
            </button>
          ) : null}
        </div>
      ) : null}

      {!sandboxMode && praiseQueue.nextPraise ? (
        <OneTimePraiseModal
          praise={praiseQueue.nextPraise}
          waitingCount={praiseQueue.waitingCount}
          onQueueUpdated={setPraiseQueue}
          onRefreshQueue={refreshPraiseQueue}
        />
      ) : null}

      {poofed ? (
        <section
          id="poof-confirmation"
          className={`comic-panel-lg halftone-mint ${styles.poofCard}`}
          aria-live="polite"
        >
          <div className={styles.poofBurstWrap}>
            <svg viewBox="0 0 220 170" width="220" height="170" aria-hidden="true">
              <polygon
                points="110,4 128,36 164,14 156,52 199,48 171,79 212,102 169,112 184,151 142,130 124,166 102,132 62,158 68,121 22,126 48,93 6,72 48,60 28,23 73,41 86,6"
                fill="#FFFFFF"
                stroke="#111"
                strokeWidth="5"
                strokeLinejoin="round"
              />
            </svg>
            <span className={`comic-font-display ${styles.poofBurstText}`}>
              {dict.userForm.poofBurst}
            </span>
          </div>

          <h2 className={`comic-font-display ${styles.poofTitle}`}>
            {dict.userForm.poofTitle}
          </h2>
          <p className={`comic-font-speech ${styles.poofMessage}`}>
            {dict.userForm.poofMessage}
          </p>
          <p className={styles.poofSubnote}>{dict.userForm.poofSubnote}</p>
          <div>
            <button
              type="button"
              id="btn-log-another"
              onClick={resetFormForNextLog}
              className="comic-btn comic-btn-primary"
            >
              {dict.userForm.poofAnother}
            </button>
          </div>
        </section>
      ) : (
        <section className={`comic-panel-lg ${styles.formCard}`}>
          <div className={styles.intro}>
            <h1 className={`comic-font-display ${styles.title}`}>
              {dict.userForm.heading}
            </h1>
            <p className={`comic-font-speech ${styles.subtitle}`}>
              {dict.userForm.subheading}
            </p>
          </div>

          <form onSubmit={handleSubmit} className={styles.formGrid} noValidate>
            {/* Date & Time Selector */}
            <div className={styles.fieldGroup}>
              <div className={styles.labelRow}>
                <span className={styles.label}>
                  {dict.userForm.dateLabel} &amp; {dict.userForm.timeLabel}
                </span>
                <button
                  type="button"
                  id="btn-set-now"
                  onClick={resetToNow}
                  className={styles.nowChip}
                >
                  {dict.userForm.nowButton}
                </button>
              </div>
              <div className={styles.dateTimeRow}>
                <div>
                  <label htmlFor="upset-date" className="sr-only">
                    {dict.userForm.dateLabel}
                  </label>
                  <input
                    id="upset-date"
                    name="date"
                    type="date"
                    value={dateStr}
                    onChange={(e) => setDateStr(e.target.value)}
                    className="comic-input"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="upset-time" className="sr-only">
                    {dict.userForm.timeLabel}
                  </label>
                  <input
                    id="upset-time"
                    name="time"
                    type="time"
                    value={timeStr}
                    onChange={(e) => setTimeStr(e.target.value)}
                    className="comic-input"
                    required
                  />
                </div>
              </div>
              {fieldErrors.occurredAt ? (
                <p className={styles.fieldError}>{fieldErrors.occurredAt}</p>
              ) : null}
            </div>

            {/* 6 Animated Emotion Sticker Cards (No Dropdown!) */}
            <div className={styles.fieldGroup}>
              <div className={styles.labelRow}>
                <span id="emotion-picker-label" className={styles.label}>
                  {dict.userForm.emotionLabel}
                </span>
                <span className={styles.tagRequired}>{dict.common.required}</span>
              </div>
              <p className={styles.hint}>{dict.userForm.emotionHint}</p>

              <div
                className={styles.stickerGrid}
                role="radiogroup"
                aria-labelledby="emotion-picker-label"
              >
                {EMOTION_LIST.map((item) => {
                  const selected = emotion === item.id;
                  const copy = dict.emotions[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      id={`emotion-sticker-${item.id}`}
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setEmotion(item.id);
                        if (fieldErrors.emotion) {
                          setFieldErrors((prev) => ({ ...prev, emotion: "" }));
                        }
                      }}
                      className={`${styles.stickerCard} ${selected ? styles.stickerSelected : ""}`}
                      style={{
                        backgroundColor: item.badgeBg,
                        transform: `rotate(${item.rotationDeg}deg)`,
                      }}
                    >
                      {selected ? (
                        <span className={styles.checkBurst} aria-hidden="true">
                          ✓
                        </span>
                      ) : null}
                      <EmotionSticker emotion={item.id} size={78} />
                      <span className={styles.stickerName}>{copy.label}</span>
                      <span className={`comic-font-speech ${styles.stickerCheer}`}>
                        {copy.cheer}
                      </span>
                    </button>
                  );
                })}
              </div>
              {fieldErrors.emotion ? (
                <p className={styles.fieldError}>{fieldErrors.emotion}</p>
              ) : null}
            </div>

            {/* Who upset her */}
            <div className={styles.fieldGroup}>
              <div className={styles.labelRow}>
                <label htmlFor="upset-who" className={styles.label}>
                  {dict.userForm.whoLabel}
                </label>
                <span className={styles.tagRequired}>{dict.common.required}</span>
              </div>
              <input
                id="upset-who"
                name="whoUpset"
                type="text"
                maxLength={120}
                value={whoUpset}
                onChange={(e) => {
                  setWhoUpset(e.target.value);
                  if (fieldErrors.whoUpset) {
                    setFieldErrors((prev) => ({ ...prev, whoUpset: "" }));
                  }
                }}
                placeholder={dict.userForm.whoPlaceholder}
                className="comic-input"
                autoComplete="off"
                required
              />
              {fieldErrors.whoUpset ? (
                <p className={styles.fieldError}>{fieldErrors.whoUpset}</p>
              ) : null}
            </div>

            {/* What happened (Optional) */}
            <div className={styles.fieldGroup}>
              <div className={styles.labelRow}>
                <label htmlFor="upset-description" className={styles.label}>
                  {dict.userForm.descLabel}
                </label>
                <span className={styles.tagOptional}>{dict.common.optional}</span>
              </div>
              <textarea
                id="upset-description"
                name="description"
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={dict.userForm.descPlaceholder}
                className="comic-textarea"
              />
              {fieldErrors.description ? (
                <p className={styles.fieldError}>{fieldErrors.description}</p>
              ) : null}
            </div>

            {errorMsg ? (
              <div className={styles.submitError} role="alert">
                {errorMsg}
              </div>
            ) : null}

            <button
              type="submit"
              id="btn-submit-upset"
              disabled={submitting}
              className={`comic-btn comic-btn-primary ${styles.submitBtn}`}
            >
              {submitting
                ? dict.userForm.submittingButton
                : dict.userForm.submitButton}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
