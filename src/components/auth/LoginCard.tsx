"use client";

import { useState } from "react";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { EmotionSticker } from "@/components/stickers/EmotionSticker";
import { useLocale } from "@/lib/i18n/context";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { DevPreviewRole } from "@/lib/supabase/env";
import styles from "@/components/auth/AuthPages.module.css";

interface LoginCardProps {
  devPreview: boolean;
  initialError?: string;
}

export function LoginCard({ devPreview, initialError }: LoginCardProps) {
  const { dict } = useLocale();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    initialError ? dict.auth.loginError : null
  );

  async function handleGoogleLogin() {
    setError(null);
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const redirectBase =
        process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
        window.location.origin;
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${redirectBase}/auth/callback`,
          queryParams: {
            prompt: "select_account",
          },
        },
      });
      if (oauthError) {
        setError(
          oauthError.message
            ? `${dict.auth.loginError} (${oauthError.message})`
            : dict.auth.loginError
        );
        setLoading(false);
      }
    } catch (err) {
      const detail = err instanceof Error ? err.message : "";
      setError(
        detail ? `${dict.auth.loginError} (${detail})` : dict.auth.loginError
      );
      setLoading(false);
    }
  }

  async function enterDevRole(role: DevPreviewRole) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/dev-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        const data = (await res.json()) as { redirectTo?: string };
        window.location.href = data.redirectTo ?? "/";
        return;
      }
      setError(dict.common.unknownError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.authPage}>
      <div className={styles.topBar}>
        <LanguageToggle />
      </div>

      <section className={`comic-panel-lg ${styles.heroCard}`}>
        <div className={styles.cornerStripe} aria-hidden="true" />

        <div className={styles.stickerParade}>
          <div className={styles.stickerLift}>
            <EmotionSticker emotion="mad" size={70} />
          </div>
          <div className={styles.stickerCenter}>
            <EmotionSticker emotion="just_saying" size={86} />
          </div>
          <div className={styles.stickerTilt}>
            <EmotionSticker emotion="little_upset" size={70} />
          </div>
        </div>

        <h1 className={`comic-font-display ${styles.heroTitle}`}>
          {dict.auth.loginTitle}
        </h1>
        <p className={`comic-font-speech ${styles.heroSubtitle}`}>
          {dict.auth.loginSubtitle}
        </p>

        <p className={styles.pitch}>{dict.auth.loginPitch}</p>

        {error ? (
          <div className={styles.errorBox} role="alert">
            {error}
          </div>
        ) : null}

        <button
          type="button"
          id="btn-google-login"
          onClick={handleGoogleLogin}
          disabled={loading}
          className={`comic-btn comic-btn-primary ${styles.googleBtn}`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#111"
              d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.44-1.69 4.22-5.27 4.22-3.17 0-5.76-2.63-5.76-5.86s2.59-5.86 5.76-5.86c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 4.06 14.68 3.1 12.17 3.1 7.21 3.1 3.2 7.11 3.2 12.07s4.01 8.97 8.97 8.97c5.18 0 8.61-3.64 8.61-8.77 0-.59-.07-1.04-.15-1.17z"
            />
          </svg>
          {loading ? dict.common.loading : dict.auth.loginButton}
        </button>

        <p className={styles.note}>{dict.auth.loginNote}</p>

        {devPreview ? (
          <div className={styles.devShortcuts}>
            <p className={styles.devHeading}>{dict.auth.loginDevHeading}</p>
            <div className={styles.devGrid}>
              <button
                type="button"
                id="btn-dev-enter-user"
                disabled={loading}
                onClick={() => enterDevRole("user")}
                className="comic-btn comic-btn-pink comic-btn-sm"
              >
                {dict.auth.loginDevUser}
              </button>
              <button
                type="button"
                id="btn-dev-enter-admin"
                disabled={loading}
                onClick={() => enterDevRole("admin")}
                className="comic-btn comic-btn-cyan comic-btn-sm"
              >
                {dict.auth.loginDevAdmin}
              </button>
              <button
                type="button"
                id="btn-dev-enter-unauth"
                disabled={loading}
                onClick={() => enterDevRole("unauthorized")}
                className="comic-btn comic-btn-sm"
              >
                {dict.auth.loginDevUnauthorized}
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}
