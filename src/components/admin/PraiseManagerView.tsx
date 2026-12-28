"use client";

import { useMemo, useState, type FormEvent } from "react";
import { sendPraiseAction } from "@/app/actions/admin-actions";
import styles from "@/components/admin/AdminDashboard.module.css";
import { PraisePostcardArt } from "@/components/stickers/PraisePostcardArt";
import { PRAISE_BADGE_STYLES } from "@/lib/emotions";
import { useLocale } from "@/lib/i18n/context";
import { formatTemplate } from "@/lib/i18n/dictionaries";
import {
  compareActivePraiseDeliveryOrder,
  getPraiseLifecycleStatus,
  type AllowedUser,
  type Praise,
  type PraiseBadgeStyle,
} from "@/lib/types";

interface PraiseManagerViewProps {
  allowedUsers: AllowedUser[];
  praises: Praise[];
  onPraiseSaved: (praise: Praise) => void;
}

export function PraiseManagerView({
  allowedUsers,
  praises,
  onPraiseSaved,
}: PraiseManagerViewProps) {
  const { locale, dict } = useLocale();
  const normalUsers = useMemo(
    () => allowedUsers.filter((u) => u.role === "user" && u.isActive),
    [allowedUsers]
  );

  const [targetEmail, setTargetEmail] = useState<string>(
    normalUsers[0]?.email ?? ""
  );
  const [badgeStyle, setBadgeStyle] = useState<PraiseBadgeStyle>("hearts");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const effectiveTarget = normalUsers.some((u) => u.email === targetEmail)
    ? targetEmail
    : normalUsers[0]?.email ?? "";

  const waitingPraisesForTarget = useMemo(
    () =>
      praises
        .filter(
          (p) =>
            p.targetEmail.toLowerCase() === effectiveTarget.toLowerCase() &&
            p.consumedAt === null
        )
        .sort(compareActivePraiseDeliveryOrder),
    [praises, effectiveTarget]
  );

  const openedCount = useMemo(
    () => waitingPraisesForTarget.filter((p) => p.firstOpenedAt !== null).length,
    [waitingPraisesForTarget]
  );
  const unopenedCount = waitingPraisesForTarget.length - openedCount;

  function getBadgeLabel(style: PraiseBadgeStyle) {
    if (style === "hearts") return dict.praise.styleHearts;
    if (style === "superstar") return dict.praise.styleSuperstar;
    if (style === "bouquet") return dict.praise.styleBouquet;
    return dict.praise.styleCrown;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!effectiveTarget || !message.trim() || sending) return;
    setSending(true);
    setFeedback(null);

    try {
      const result = await sendPraiseAction({
        targetEmail: effectiveTarget,
        message: message.trim(),
        badgeStyle,
      });

      if (result.ok) {
        onPraiseSaved(result.data);
        setMessage("");
        setFeedback({ type: "ok", text: dict.admin.praises.sentToast });
        return;
      }
      setFeedback({ type: "err", text: dict.common.unknownError });
    } catch {
      setFeedback({ type: "err", text: dict.common.unknownError });
    } finally {
      setSending(false);
    }
  }

  const fmtTime = (iso: string | null) => {
    if (!iso) return "—";
    return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  };

  return (
    <section className={`comic-panel ${styles.panel}`}>
      <h2 className={styles.cardTitle}>{dict.admin.praises.title}</h2>
      <p className={styles.cardSubtitle}>{dict.admin.praises.subtitle}</p>

      {normalUsers.length === 0 ? (
        <div className={styles.emptyState}>{dict.admin.praises.noUsers}</div>
      ) : (
        <div className={styles.praiseGrid}>
          {/* Left: Recipient, Waiting Queue Summary & Composer */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label
                htmlFor="praise-target-user"
                className={styles.metaLbl}
                style={{ display: "block", marginBottom: "0.3rem" }}
              >
                {dict.admin.praises.targetLabel}
              </label>
              <select
                id="praise-target-user"
                value={effectiveTarget}
                onChange={(e) => {
                  setTargetEmail(e.target.value);
                  setFeedback(null);
                }}
                className="comic-select"
              >
                {normalUsers.map((u) => (
                  <option key={u.id} value={u.email}>
                    {u.displayName ? `${u.displayName} (${u.email})` : u.email}
                  </option>
                ))}
              </select>
            </div>

            <div id="admin-praise-queue" className={styles.dayPanel}>
              <div className={styles.queueHeaderRow}>
                <p className={styles.metaLbl}>
                  {dict.admin.praises.queueCardTitle}
                </p>
                <div className={styles.queueSummaryPills}>
                  <span className={`${styles.statusPill} ${styles.status_waiting}`}>
                    {formatTemplate(dict.admin.praises.queueCount, {
                      count: waitingPraisesForTarget.length,
                    })}
                  </span>
                  {waitingPraisesForTarget.length > 0 ? (
                    <>
                      <span
                        className={`${styles.statusPill} ${styles.status_opened}`}
                      >
                        {formatTemplate(dict.admin.praises.queueOpenedCount, {
                          count: openedCount,
                        })}
                      </span>
                      <span
                        className={`${styles.statusPill} ${styles.status_unreviewed}`}
                      >
                        {formatTemplate(dict.admin.praises.queueUnopenedCount, {
                          count: unopenedCount,
                        })}
                      </span>
                    </>
                  ) : null}
                </div>
              </div>

              {waitingPraisesForTarget.length === 0 ? (
                <p
                  style={{
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    color: "var(--pop-muted)",
                  }}
                >
                  {dict.admin.praises.noActivePraise}
                </p>
              ) : (
                <>
                  <p className={styles.queueOrderHint}>
                    {dict.admin.praises.queueOrderHint}
                  </p>
                  <ol className={styles.queueList}>
                    {waitingPraisesForTarget.map((p, index) => {
                      const isOpened = p.firstOpenedAt !== null;
                      return (
                        <li key={p.id} className={styles.queueItem}>
                          <span className={styles.queueIndex}>#{index + 1}</span>
                          <div style={{ flexShrink: 0 }}>
                            <PraisePostcardArt style={p.badgeStyle} size={36} />
                          </div>
                          <div className={styles.queueItemBody}>
                            <div className={styles.queueItemTop}>
                              <span
                                className={`${styles.statusPill} ${
                                  isOpened
                                    ? styles.status_opened
                                    : styles.status_waiting
                                }`}
                              >
                                {isOpened
                                  ? dict.admin.praises.statusOpened
                                  : dict.admin.praises.statusWaiting}
                              </span>
                              <span className={styles.eventMeta}>
                                {fmtTime(p.createdAt)}
                              </span>
                            </div>
                            <p className={`comic-font-speech ${styles.queueMsg}`}>
                              “{p.message}”
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className={styles.chartCard}
              style={{ marginBottom: 0 }}
            >
              <h3 className={styles.cardTitle} style={{ marginBottom: "0.75rem" }}>
                {dict.admin.praises.composerTitle}
              </h3>

              <div style={{ marginBottom: "0.9rem" }}>
                <p className={styles.metaLbl} style={{ marginBottom: "0.4rem" }}>
                  {dict.admin.praises.badgeStyleLabel}
                </p>
                <div className={styles.badgePicker}>
                  {PRAISE_BADGE_STYLES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      id={`praise-badge-${st}`}
                      onClick={() => setBadgeStyle(st)}
                      className={`${styles.badgeChoice} ${badgeStyle === st ? styles.badgeChoiceActive : ""}`}
                    >
                      <PraisePostcardArt style={st} size={46} />
                      <span>{getBadgeLabel(st)}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: "0.9rem" }}>
                <label
                  htmlFor="praise-message-input"
                  className={styles.metaLbl}
                  style={{ display: "block", marginBottom: "0.35rem" }}
                >
                  {dict.admin.praises.messageLabel}
                </label>
                <textarea
                  id="praise-message-input"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={1000}
                  required
                  placeholder={dict.admin.praises.messagePlaceholder}
                  className="comic-textarea"
                />
              </div>

              {feedback ? (
                <div
                  className={
                    feedback.type === "ok"
                      ? styles.toastSuccess
                      : styles.toastError
                  }
                  role="status"
                >
                  {feedback.text}
                </div>
              ) : null}

              <button
                type="submit"
                id="btn-send-praise"
                disabled={sending || !message.trim()}
                className="comic-btn comic-btn-primary"
                style={{ width: "100%" }}
              >
                {sending
                  ? dict.admin.praises.sending
                  : dict.admin.praises.sendButton}
              </button>
            </form>
          </div>

          {/* Right: Live Pop-Art Postcard Preview */}
          <aside className={`halftone-pink ${styles.previewCard}`}>
            <span className="comic-badge" style={{ marginBottom: "0.75rem" }}>
              {dict.admin.praises.previewHeader}
            </span>
            <div style={{ margin: "0.35rem auto" }}>
              <PraisePostcardArt style={badgeStyle} size={108} />
            </div>
            <p
              style={{
                fontSize: "0.78rem",
                fontWeight: 800,
                textTransform: "uppercase",
                color: "var(--pop-ink)",
                marginTop: "0.25rem",
              }}
            >
              {dict.praise.fromLabel}
            </p>
            <div className={`comic-font-speech ${styles.previewBubble}`}>
              {message.trim() || dict.admin.praises.messagePlaceholder}
            </div>
          </aside>
        </div>
      )}

      {/* Praise History Table */}
      <div>
        <h3 className={styles.cardTitle} style={{ marginBottom: "0.65rem" }}>
          {dict.admin.praises.historyTitle}
        </h3>
        {praises.length === 0 ? (
          <div className={styles.emptyState}>
            {dict.admin.praises.historyEmpty}
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.comicTable}>
              <thead>
                <tr>
                  <th>{dict.admin.praises.colRecipient}</th>
                  <th>{dict.admin.praises.colBadge}</th>
                  <th>{dict.admin.praises.colMessage}</th>
                  <th>{dict.admin.praises.colStatus}</th>
                  <th>{dict.admin.praises.colTime}</th>
                </tr>
              </thead>
              <tbody>
                {praises.map((p) => {
                  const status = getPraiseLifecycleStatus(p);
                  const statusLabel =
                    status === "closed"
                      ? dict.admin.praises.statusClosed
                      : status === "opened"
                        ? dict.admin.praises.statusOpened
                        : dict.admin.praises.statusWaiting;

                  return (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 700 }}>{p.targetEmail}</td>
                      <td>
                        <PraisePostcardArt style={p.badgeStyle} size={36} />
                      </td>
                      <td style={{ minWidth: "200px", maxWidth: "340px" }}>
                        {p.message}
                      </td>
                      <td>
                        <span
                          className={`${styles.statusPill} ${styles[`status_${status}`]}`}
                        >
                          {statusLabel}
                        </span>
                      </td>
                      <td style={{ fontSize: "0.78rem", whiteSpace: "nowrap" }}>
                        <div>{fmtTime(p.createdAt)}</div>
                        <div>{fmtTime(p.firstOpenedAt)}</div>
                        <div>{fmtTime(p.consumedAt)}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
