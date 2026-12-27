import { useEffect, useState } from 'react';
import type { LocalizedCopy } from '../i18n';
import { MAX_REFLECTION_LENGTH, type AngerEntry, type Language } from '../types';

interface SealedEntryCardProps {
  entry: AngerEntry;
  lang: Language;
  copy: LocalizedCopy;
  onSaveReflection: (entryId: string, reflection: string) => Promise<void>;
  onDelete: (entryId: string) => Promise<void>;
}

function formatEntryDate(date: Date | null, lang: Language, justNow: string): string {
  if (!date) {
    return justNow;
  }
  const locale = lang === 'vi' ? 'vi-VN' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function SealedEntryCard({
  entry,
  lang,
  copy,
  onSaveReflection,
  onDelete,
}: SealedEntryCardProps) {
  const [isRevealed, setIsRevealed] = useState(false);
  const [draftReflection, setDraftReflection] = useState(entry.reflection);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setDraftReflection(entry.reflection);
  }, [entry.reflection]);

  async function handleSaveReflection() {
    setSaving(true);
    setJustSaved(false);
    try {
      await onSaveReflection(entry.id, draftReflection);
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 2600);
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    setDeleting(true);
    try {
      await onDelete(entry.id);
    } finally {
      setDeleting(false);
      setConfirmingDelete(false);
    }
  }

  const reflectionChanged = draftReflection.trim() !== entry.reflection.trim();

  return (
    <article className="entry-card" aria-label={copy.triggers[entry.trigger]}>
      <div className="entry-header">
        <div className="entry-meta">
          <span className="entry-date">
            {formatEntryDate(entry.createdAt, lang, copy.justNow)}
          </span>
          <span className="meta-pill">
            <span
              className="heat-dot-sm"
              data-level={entry.intensity}
              aria-hidden="true"
            />
            <span>{copy.intensityOutOfFive(entry.intensity)}</span>
          </span>
          <span className="meta-pill">{copy.triggers[entry.trigger]}</span>
        </div>

        {!isRevealed && (
          <span className="seal-state-badge">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect
                x="5"
                y="11"
                width="14"
                height="9"
                rx="2.5"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span>{copy.sealedBadge}</span>
          </span>
        )}
      </div>

      <div className={`entry-content-wrap${isRevealed ? '' : ' is-sealed'}`}>
        <p className="entry-content-text" aria-hidden={!isRevealed}>
          {entry.content}
        </p>
        {!isRevealed && (
          <button
            id={`peek-veil-btn-${entry.id}`}
            type="button"
            className="seal-veil-btn"
            onClick={() => setIsRevealed(true)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M2.5 12S6 6.2 12 6.2 21.5 12 21.5 12 18 17.8 12 17.8 2.5 12 2.5 12Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.7" />
            </svg>
            <span>{copy.peekPrompt}</span>
          </button>
        )}
      </div>

      {isRevealed && (
        <div className="reflection-section">
          <label htmlFor={`reflection-${entry.id}`} className="field-label">
            {copy.reflectionLabel}
          </label>
          <textarea
            id={`reflection-${entry.id}`}
            className="reflection-textarea"
            value={draftReflection}
            maxLength={MAX_REFLECTION_LENGTH}
            placeholder={copy.reflectionPlaceholder}
            disabled={saving}
            onChange={(event) => {
              setDraftReflection(event.target.value);
              if (justSaved) setJustSaved(false);
            }}
          />
          <div className="reflection-footer">
            <div>
              {justSaved && <span className="saved-note">{copy.reflectionSaved}</span>}
            </div>
            <button
              id={`save-reflection-btn-${entry.id}`}
              type="button"
              className="btn-sage"
              disabled={saving || !reflectionChanged}
              onClick={handleSaveReflection}
            >
              {saving ? copy.savingReflection : copy.saveReflection}
            </button>
          </div>
        </div>
      )}

      <div className="entry-actions">
        <button
          id={`toggle-seal-btn-${entry.id}`}
          type="button"
          className="btn-secondary"
          onClick={() => {
            setIsRevealed((prev) => !prev);
            setConfirmingDelete(false);
          }}
        >
          {isRevealed ? copy.resealButton : copy.peekButton}
        </button>

        {confirmingDelete ? (
          <div className="burn-confirm">
            <span className="burn-prompt">{copy.burnConfirmPrompt}</span>
            <button
              id={`confirm-burn-btn-${entry.id}`}
              type="button"
              className="btn-danger-solid"
              disabled={deleting}
              onClick={handleConfirmDelete}
            >
              {deleting ? copy.burning : copy.burnConfirmYes}
            </button>
            <button
              id={`cancel-burn-btn-${entry.id}`}
              type="button"
              className="btn-secondary"
              disabled={deleting}
              onClick={() => setConfirmingDelete(false)}
            >
              {copy.burnCancel}
            </button>
          </div>
        ) : (
          <button
            id={`burn-btn-${entry.id}`}
            type="button"
            className="btn-ghost-danger"
            onClick={() => setConfirmingDelete(true)}
          >
            {copy.burnButton}
          </button>
        )}
      </div>
    </article>
  );
}
