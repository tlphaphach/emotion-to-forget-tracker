import { useMemo, useState } from 'react';
import type { LocalizedCopy } from '../i18n';
import { TRIGGER_IDS, type AngerEntry, type Language, type TriggerId } from '../types';
import { SealedEntryCard } from './SealedEntryCard';

interface SealedVaultProps {
  lang: Language;
  copy: LocalizedCopy;
  isSignedIn: boolean;
  loading: boolean;
  entries: AngerEntry[];
  authBusy: boolean;
  onSignIn: () => void;
  onGoToRelease: () => void;
  onSaveReflection: (entryId: string, reflection: string) => Promise<void>;
  onDelete: (entryId: string) => Promise<void>;
}

export function SealedVault({
  lang,
  copy,
  isSignedIn,
  loading,
  entries,
  authBusy,
  onSignIn,
  onGoToRelease,
  onSaveReflection,
  onDelete,
}: SealedVaultProps) {
  const [filterTrigger, setFilterTrigger] = useState<'all' | TriggerId>('all');

  const insights = useMemo(() => {
    const total = entries.length;
    if (total === 0) {
      return {
        total: 0,
        topTrigger: copy.vaultStatNone,
        avgIntensity: copy.vaultStatNone,
      };
    }
    const counts = new Map<TriggerId, number>();
    let sumHeat = 0;
    for (const item of entries) {
      counts.set(item.trigger, (counts.get(item.trigger) ?? 0) + 1);
      sumHeat += item.intensity;
    }
    let bestTrigger: TriggerId = entries[0].trigger;
    let bestCount = 0;
    for (const [id, count] of counts.entries()) {
      if (count > bestCount) {
        bestCount = count;
        bestTrigger = id;
      }
    }
    const avg = (sumHeat / total).toFixed(1);
    return {
      total,
      topTrigger: copy.triggers[bestTrigger],
      avgIntensity: `${avg}/5`,
    };
  }, [entries, copy]);

  const filteredEntries = useMemo(() => {
    if (filterTrigger === 'all') {
      return entries;
    }
    return entries.filter((item) => item.trigger === filterTrigger);
  }, [entries, filterTrigger]);

  return (
    <section aria-labelledby="vault-heading" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-intro">
        <h1 id="vault-heading" className="page-title">
          {copy.vaultHeading}
        </h1>
        <p className="page-lead">{copy.vaultSubtitle}</p>
      </div>

      {!isSignedIn ? (
        <div className="state-card">
          <h2 className="state-title">{copy.vaultSignedOutTitle}</h2>
          <p className="state-body">{copy.vaultSignedOutBody}</p>
          <button
            id="vault-sign-in-btn"
            type="button"
            className="btn-primary"
            disabled={authBusy}
            onClick={onSignIn}
          >
            {authBusy ? copy.signingIn : copy.signIn}
          </button>
        </div>
      ) : loading ? (
        <div className="state-card" aria-live="polite">
          <p className="state-body">{copy.vaultLoading}</p>
        </div>
      ) : entries.length === 0 ? (
        <div className="state-card">
          <h2 className="state-title">{copy.vaultEmptyTitle}</h2>
          <p className="state-body">{copy.vaultEmptyBody}</p>
          <button
            id="vault-go-release-btn"
            type="button"
            className="btn-sage"
            onClick={onGoToRelease}
          >
            {copy.vaultWriteFirst}
          </button>
        </div>
      ) : (
        <>
          <div className="vault-insights">
            <div className="insight-tile">
              <span className="insight-label">{copy.vaultStatTotal}</span>
              <span className="insight-value">{insights.total}</span>
            </div>
            <div className="insight-tile">
              <span className="insight-label">{copy.vaultStatTopTrigger}</span>
              <span className="insight-value">{insights.topTrigger}</span>
            </div>
            <div className="insight-tile">
              <span className="insight-label">{copy.vaultStatAvgIntensity}</span>
              <span className="insight-value">{insights.avgIntensity}</span>
            </div>
          </div>

          <div className="vault-toolbar">
            <div className="chip-row" role="group" aria-label={copy.filterAriaLabel}>
              <button
                id="vault-filter-all"
                type="button"
                className={`chip-btn${filterTrigger === 'all' ? ' is-selected' : ''}`}
                aria-pressed={filterTrigger === 'all'}
                onClick={() => setFilterTrigger('all')}
              >
                {copy.filterAll}
              </button>
              {TRIGGER_IDS.map((id) => (
                <button
                  key={id}
                  id={`vault-filter-${id}`}
                  type="button"
                  className={`chip-btn${filterTrigger === id ? ' is-selected' : ''}`}
                  aria-pressed={filterTrigger === id}
                  onClick={() => setFilterTrigger(id)}
                >
                  {copy.triggers[id]}
                </button>
              ))}
            </div>
            <p className="vault-count">
              {copy.vaultCountFiltered(filteredEntries.length, entries.length)}
            </p>
          </div>

          <div className="vault-list">
            {filteredEntries.map((entry) => (
              <SealedEntryCard
                key={entry.id}
                entry={entry}
                lang={lang}
                copy={copy}
                onSaveReflection={onSaveReflection}
                onDelete={onDelete}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
