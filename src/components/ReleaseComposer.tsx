import { useState, type FormEvent } from 'react';
import type { LocalizedCopy } from '../i18n';
import {
  INTENSITY_LEVELS,
  MAX_CONTENT_LENGTH,
  TRIGGER_IDS,
  type IntensityLevel,
  type TriggerId,
} from '../types';

interface ReleaseComposerProps {
  copy: LocalizedCopy;
  content: string;
  intensity: IntensityLevel;
  trigger: TriggerId;
  isSignedIn: boolean;
  isSealing: boolean;
  onChangeContent: (value: string) => void;
  onChangeIntensity: (value: IntensityLevel) => void;
  onChangeTrigger: (value: TriggerId) => void;
  onSubmit: () => Promise<void>;
}

export function ReleaseComposer({
  copy,
  content,
  intensity,
  trigger,
  isSignedIn,
  isSealing,
  onChangeContent,
  onChangeIntensity,
  onChangeTrigger,
  onSubmit,
}: ReleaseComposerProps) {
  const [validationError, setValidationError] = useState<string | null>(null);

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) {
      setValidationError(copy.validationEmpty);
      return;
    }
    if (trimmed.length > MAX_CONTENT_LENGTH) {
      setValidationError(copy.validationTooLong(MAX_CONTENT_LENGTH));
      return;
    }
    setValidationError(null);
    await onSubmit();
  }

  return (
    <section aria-labelledby="composer-heading">
      <div className="page-intro">
        <h1 id="composer-heading" className="page-title">
          {copy.composerHeading}
        </h1>
        <p className="page-lead">{copy.composerLead}</p>
      </div>

      <form
        id="release-form"
        className={`paper-card${isSealing ? ' is-sealing' : ''}`}
        onSubmit={handleFormSubmit}
        noValidate
      >
        <div className="field-group">
          <div className="field-header">
            <span id="intensity-group-label" className="field-label">
              {copy.intensityLabel}
            </span>
            <span className="field-hint">{copy.intensityDescriptions[intensity]}</span>
          </div>
          <div
            className="intensity-row"
            role="radiogroup"
            aria-labelledby="intensity-group-label"
          >
            {INTENSITY_LEVELS.map((level) => {
              const selected = intensity === level;
              return (
                <button
                  key={level}
                  id={`intensity-btn-${level}`}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  data-level={level}
                  className={`intensity-btn${selected ? ' is-selected' : ''}`}
                  disabled={isSealing}
                  onClick={() => onChangeIntensity(level)}
                >
                  <span className="intensity-dot" aria-hidden="true" />
                  <span className="intensity-num">{level}</span>
                  <span className="intensity-text">{copy.intensityNames[level]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="field-group">
          <span id="trigger-group-label" className="field-label">
            {copy.triggerLabel}
          </span>
          <div
            className="chip-row"
            role="radiogroup"
            aria-labelledby="trigger-group-label"
          >
            {TRIGGER_IDS.map((id) => {
              const selected = trigger === id;
              return (
                <button
                  key={id}
                  id={`trigger-chip-${id}`}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`chip-btn${selected ? ' is-selected' : ''}`}
                  disabled={isSealing}
                  onClick={() => onChangeTrigger(id)}
                >
                  {copy.triggers[id]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="vent-textarea" className="field-label">
            {copy.composerLabel}
          </label>
          <textarea
            id="vent-textarea"
            className="vent-textarea"
            value={content}
            maxLength={MAX_CONTENT_LENGTH}
            placeholder={copy.composerPlaceholder}
            disabled={isSealing}
            aria-invalid={validationError ? 'true' : undefined}
            aria-describedby={validationError ? 'composer-validation-error' : undefined}
            onChange={(event) => {
              onChangeContent(event.target.value);
              if (validationError) {
                setValidationError(null);
              }
            }}
          />
          <div className="composer-meta">
            {validationError && (
              <p id="composer-validation-error" className="inline-error" role="alert">
                {validationError}
              </p>
            )}
            <span className="char-counter">
              {copy.charCounter(content.length, MAX_CONTENT_LENGTH)}
            </span>
          </div>
        </div>

        <div className="composer-actions">
          <button
            id="seal-release-btn"
            type="submit"
            className="btn-primary"
            disabled={isSealing}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 3L4.5 7v5.3c0 4.8 3.2 8.2 7.5 9.2 4.3-1 7.5-4.4 7.5-9.2V7L12 3Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="m9.2 12.2 2 2 3.8-4.2"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{isSealing ? copy.sealing : copy.sealAndRelease}</span>
          </button>
          <p className="composer-note">
            {isSignedIn ? copy.privacyNote : `${copy.signInToSealHint} ${copy.privacyNote}`}
          </p>
        </div>
      </form>
    </section>
  );
}
