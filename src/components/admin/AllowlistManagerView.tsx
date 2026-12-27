"use client";

import { useState, type FormEvent } from "react";
import {
  addAllowedUserAction,
  toggleAllowedUserAction,
  updateAllowedUserNameAction,
} from "@/app/actions/admin-actions";
import styles from "@/components/admin/AdminDashboard.module.css";
import { useLocale } from "@/lib/i18n/context";
import type { AllowedUser } from "@/lib/types";

interface AllowlistManagerViewProps {
  users: AllowedUser[];
  currentAdminEmail: string;
  onUserAdded: (user: AllowedUser) => void;
  onUserUpdated: (user: AllowedUser) => void;
}

export function AllowlistManagerView({
  users,
  currentAdminEmail,
  onUserAdded,
  onUserUpdated,
}: AllowlistManagerViewProps) {
  const { dict } = useLocale();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || submitting) return;
    setSubmitting(true);
    setFeedback(null);

    const result = await addAllowedUserAction({
      email: email.trim(),
      displayName: displayName.trim(),
    });
    setSubmitting(false);

    if (result.ok) {
      onUserAdded(result.data);
      setEmail("");
      setDisplayName("");
      setFeedback({ type: "ok", text: dict.admin.users.addedToast });
      return;
    }
    setFeedback({
      type: "err",
      text:
        result.error === "duplicate_email"
          ? dict.admin.users.duplicateEmail
          : dict.common.unknownError,
    });
  }

  function startEditing(user: AllowedUser) {
    setEditingUserId(user.id);
    setEditingName(user.displayName);
    setFeedback(null);
  }

  function cancelEditing() {
    setEditingUserId(null);
    setEditingName("");
  }

  async function handleSaveName(event: FormEvent<HTMLFormElement>, user: AllowedUser) {
    event.preventDefault();
    if (savingName) return;
    setSavingName(true);
    setFeedback(null);

    const result = await updateAllowedUserNameAction({
      userId: user.id,
      displayName: editingName.trim(),
    });
    setSavingName(false);

    if (result.ok) {
      onUserUpdated(result.data);
      setEditingUserId(null);
      setEditingName("");
      setFeedback({ type: "ok", text: dict.admin.users.nameUpdatedToast });
      return;
    }
    setFeedback({ type: "err", text: dict.common.unknownError });
  }

  async function handleToggle(user: AllowedUser) {
    setTogglingId(user.id);
    setFeedback(null);
    const result = await toggleAllowedUserAction({
      userId: user.id,
      isActive: !user.isActive,
    });
    setTogglingId(null);

    if (result.ok) {
      onUserUpdated(result.data);
      return;
    }
    setFeedback({ type: "err", text: dict.common.unknownError });
  }

  return (
    <section className={`comic-panel ${styles.panel}`}>
      <h2 className={styles.cardTitle}>{dict.admin.users.title}</h2>
      <p className={styles.cardSubtitle}>{dict.admin.users.subtitle}</p>

      <form onSubmit={handleAdd} className={styles.chartCard}>
        <h3 className={styles.cardTitle} style={{ marginBottom: "0.75rem" }}>
          {dict.admin.users.addTitle}
        </h3>
        <div className={styles.inviteForm}>
          <div>
            <label
              htmlFor="invite-email"
              className={styles.metaLbl}
              style={{ display: "block", marginBottom: "0.3rem" }}
            >
              {dict.admin.users.emailLabel}
            </label>
            <input
              id="invite-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={dict.admin.users.emailPlaceholder}
              className="comic-input"
            />
          </div>
          <div>
            <label
              htmlFor="invite-name"
              className={styles.metaLbl}
              style={{ display: "block", marginBottom: "0.3rem" }}
            >
              {dict.admin.users.nameLabel}
            </label>
            <input
              id="invite-name"
              type="text"
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={dict.admin.users.namePlaceholder}
              className="comic-input"
            />
          </div>
          <button
            type="submit"
            id="btn-add-user"
            disabled={submitting || !email.trim()}
            className="comic-btn comic-btn-primary"
          >
            {submitting ? dict.admin.users.adding : dict.admin.users.addButton}
          </button>
        </div>
      </form>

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

      {users.length === 0 ? (
        <div className={styles.emptyState}>{dict.admin.users.emptyList}</div>
      ) : (
        <div className={styles.userCardList}>
          {users.map((u) => {
            const isSelf =
              u.email.toLowerCase() === currentAdminEmail.toLowerCase();
            const isEditing = editingUserId === u.id;
            return (
              <div key={u.id} className={styles.userRowCard}>
                <div className={styles.userRowInfo}>
                  {isEditing ? (
                    <form
                      onSubmit={(e) => handleSaveName(e, u)}
                      className={styles.inlineEditForm}
                    >
                      <label
                        htmlFor={`input-edit-user-name-${u.id}`}
                        className="sr-only"
                      >
                        {dict.admin.users.nameLabel}
                      </label>
                      <input
                        id={`input-edit-user-name-${u.id}`}
                        type="text"
                        maxLength={80}
                        autoFocus
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") {
                            cancelEditing();
                          }
                        }}
                        placeholder={dict.admin.users.editNamePlaceholder}
                        className={`comic-input ${styles.inlineEditInput}`}
                      />
                      <div className={styles.inlineEditActions}>
                        <button
                          type="submit"
                          id={`btn-save-user-name-${u.id}`}
                          disabled={savingName}
                          className="comic-btn comic-btn-primary comic-btn-sm"
                        >
                          {savingName ? dict.common.saving : dict.common.save}
                        </button>
                        <button
                          type="button"
                          id={`btn-cancel-user-name-${u.id}`}
                          disabled={savingName}
                          onClick={cancelEditing}
                          className="comic-btn comic-btn-sm"
                        >
                          {dict.common.cancel}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <p style={{ fontWeight: 800, fontSize: "1rem" }}>
                      {u.displayName || u.email}
                    </p>
                  )}
                  <p style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--pop-muted)" }}>
                    {u.email}
                  </p>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
                  <span
                    className="comic-badge"
                    style={{
                      backgroundColor:
                        u.role === "admin" ? "var(--pop-cyan)" : "var(--pop-pink)",
                    }}
                  >
                    {u.role === "admin"
                      ? dict.admin.users.roleAdmin
                      : dict.admin.users.roleUser}
                  </span>
                  <span
                    className="comic-badge"
                    style={{
                      backgroundColor: u.isActive
                        ? "var(--pop-mint)"
                        : "#E5E0D4",
                    }}
                  >
                    {u.isActive
                      ? dict.admin.users.active
                      : dict.admin.users.inactive}
                  </span>
                  {!isEditing ? (
                    <button
                      type="button"
                      id={`btn-edit-user-name-${u.id}`}
                      onClick={() => startEditing(u)}
                      className="comic-btn comic-btn-cyan comic-btn-sm"
                    >
                      {dict.admin.users.editName}
                    </button>
                  ) : null}
                  {isSelf ? (
                    <span
                      style={{
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        color: "var(--pop-muted)",
                      }}
                    >
                      {dict.admin.users.selfProtected}
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={togglingId === u.id}
                      onClick={() => handleToggle(u)}
                      className={`comic-btn comic-btn-sm ${u.isActive ? "" : "comic-btn-mint"}`}
                    >
                      {u.isActive
                        ? dict.admin.users.deactivate
                        : dict.admin.users.activate}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
