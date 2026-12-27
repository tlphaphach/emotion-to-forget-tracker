"use client";

import { signOutAction } from "@/app/actions/user-actions";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { useLocale } from "@/lib/i18n/context";
import styles from "@/components/shared/SharedUi.module.css";

interface ComicHeaderProps {
  rightSlot?: React.ReactNode;
  showSignOut?: boolean;
  userEmail?: string;
  displayName?: string;
}

export function ComicHeader({
  rightSlot,
  showSignOut = true,
  userEmail,
  displayName,
}: ComicHeaderProps) {
  const { dict } = useLocale();

  return (
    <header className={styles.header}>
      <div className={styles.brandBlock}>
        <div className={styles.logoBurst} aria-hidden="true">
          <svg viewBox="0 0 64 64" width="46" height="46">
            <polygon
              points="32,2 39,14 52,9 49,23 62,28 51,38 56,51 42,50 35,62 26,51 12,55 15,41 2,34 14,25 10,11 24,15"
              fill="#FFE600"
              stroke="#111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M23 30 Q26 24 31 28 M33 28 Q38 24 41 30"
              fill="none"
              stroke="#111"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M22 39 Q32 47 42 39"
              fill="none"
              stroke="#FF2E4C"
              strokeWidth="3.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div>
          <p className={`comic-font-display ${styles.brandTitle}`}>
            {dict.brand.title}
          </p>
          <p className={`comic-font-speech ${styles.brandSubtitle}`}>
            {dict.brand.subtitle}
          </p>
        </div>
      </div>

      <div className={styles.headerActions}>
        {displayName || userEmail ? (
          <span className={styles.userPill} title={userEmail}>
            {displayName || userEmail}
          </span>
        ) : null}
        {rightSlot}
        <LanguageToggle />
        {showSignOut ? (
          <form action={signOutAction}>
            <button
              type="submit"
              id="btn-sign-out"
              className="comic-btn comic-btn-sm"
            >
              {dict.common.signOut}
            </button>
          </form>
        ) : null}
      </div>
    </header>
  );
}
