import type { CSSProperties } from 'react';
import type { LocalizedCopy } from '../i18n';

interface ReleaseRitualProps {
  copy: LocalizedCopy;
  affirmationIndex: number;
  onWriteAnother: () => void;
  onVisitVault: () => void;
}

const PETALS: Array<{
  x: string;
  size: string;
  dur: string;
  delay: string;
  drift: string;
  color: string;
}> = [
  { x: '16%', size: '11px', dur: '4.1s', delay: '0s', drift: '22px', color: 'hsla(18, 60%, 66%, 0.45)' },
  { x: '28%', size: '9px', dur: '3.7s', delay: '0.7s', drift: '-18px', color: 'hsla(36, 62%, 70%, 0.5)' },
  { x: '42%', size: '12px', dur: '4.4s', delay: '0.2s', drift: '14px', color: 'hsla(138, 28%, 62%, 0.4)' },
  { x: '58%', size: '10px', dur: '3.9s', delay: '1.1s', drift: '-24px', color: 'hsla(16, 56%, 64%, 0.42)' },
  { x: '72%', size: '13px', dur: '4.6s', delay: '0.5s', drift: '18px', color: 'hsla(33, 56%, 68%, 0.45)' },
  { x: '84%', size: '9px', dur: '3.8s', delay: '1.4s', drift: '-16px', color: 'hsla(139, 25%, 58%, 0.42)' },
];

export function ReleaseRitual({
  copy,
  affirmationIndex,
  onWriteAnother,
  onVisitVault,
}: ReleaseRitualProps) {
  const safeIndex = Math.abs(affirmationIndex) % copy.affirmations.length;
  const affirmation = copy.affirmations[safeIndex];

  return (
    <section className="ritual-card" aria-labelledby="ritual-heading" aria-live="polite">
      <div className="ritual-particles" aria-hidden="true">
        {PETALS.map((petal, idx) => (
          <span
            key={idx}
            className="ritual-petal"
            style={
              {
                '--petal-x': petal.x,
                '--petal-size': petal.size,
                '--petal-dur': petal.dur,
                '--petal-delay': petal.delay,
                '--petal-drift': petal.drift,
                '--petal-color': petal.color,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="breath-orb-wrap" aria-hidden="true">
        <div className="breath-ring" />
        <div className="breath-core">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path
              d="m6.5 12.6 3.7 3.7L17.8 8.2"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <h1 id="ritual-heading" className="ritual-title">
        {copy.ritualTitle}
      </h1>
      <p className="ritual-affirmation">“{affirmation}”</p>
      <p className="ritual-sub">{copy.ritualSub}</p>
      <span className="ritual-breath-label">{copy.ritualBreathing}</span>

      <div className="ritual-actions">
        <button
          id="ritual-write-another-btn"
          type="button"
          className="btn-sage"
          onClick={onWriteAnother}
        >
          {copy.ritualWriteAnother}
        </button>
        <button
          id="ritual-visit-vault-btn"
          type="button"
          className="btn-secondary"
          onClick={onVisitVault}
        >
          {copy.ritualVisitVault}
        </button>
      </div>
    </section>
  );
}
