"use client";

import { useLocale } from "@/lib/i18n/context";
import styles from "@/components/shared/SharedUi.module.css";

export function LanguageToggle() {
  const { locale, dict, setLocale } = useLocale();

  return (
    <div
      className={styles.langToggle}
      role="group"
      aria-label={dict.common.languageLabel}
    >
      <button
        type="button"
        id="lang-toggle-vi"
        onClick={() => setLocale("vi")}
        aria-pressed={locale === "vi"}
        className={`${styles.langBtn} ${locale === "vi" ? styles.langActive : ""}`}
      >
        {dict.common.switchToVi}
      </button>
      <button
        type="button"
        id="lang-toggle-en"
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        className={`${styles.langBtn} ${locale === "en" ? styles.langActive : ""}`}
      >
        {dict.common.switchToEn}
      </button>
    </div>
  );
}
