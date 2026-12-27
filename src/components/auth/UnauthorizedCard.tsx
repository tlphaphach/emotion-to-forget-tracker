"use client";

import { signOutAction } from "@/app/actions/user-actions";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { EmotionSticker } from "@/components/stickers/EmotionSticker";
import { useLocale } from "@/lib/i18n/context";
import styles from "@/components/auth/AuthPages.module.css";

export function UnauthorizedCard({ email }: { email: string }) {
  const { dict } = useLocale();

  return (
    <main className={styles.authPage}>
      <div className={styles.topBar}>
        <LanguageToggle />
      </div>

      <section className={`comic-panel-lg ${styles.heroCard}`}>
        <div className={styles.unauthBadge}>{dict.auth.unauthBadge}</div>

        <div className={styles.stickerParade}>
          <EmotionSticker emotion="little_upset" size={96} />
        </div>

        <h1 className={`comic-font-display ${styles.heroTitle}`}>
          {dict.auth.unauthTitle}
        </h1>
        <p className={styles.pitch}>{dict.auth.unauthBody}</p>

        <div className={styles.emailChip}>
          {dict.auth.unauthEmailLabel} <strong>{email}</strong>
        </div>

        <div>
          <form action={signOutAction}>
            <button
              type="submit"
              id="btn-unauth-signout"
              className="comic-btn comic-btn-primary"
            >
              {dict.common.signOut}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
