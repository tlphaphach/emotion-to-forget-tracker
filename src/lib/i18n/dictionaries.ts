import { en } from "@/lib/i18n/en";
import { vi } from "@/lib/i18n/vi";
import type { Locale } from "@/lib/types";

type DeepString<T> = T extends readonly string[]
  ? readonly string[]
  : T extends string
    ? string
    : { [K in keyof T]: DeepString<T[K]> };

export type Dictionary = DeepString<typeof vi>;

export const DICTIONARIES: Record<Locale, Dictionary> = {
  vi,
  en,
};

export const LOCALE_COOKIE_NAME = "utf_locale";
export const DEFAULT_LOCALE: Locale = "vi";

export function normalizeLocale(raw: string | undefined | null): Locale {
  return raw === "en" ? "en" : "vi";
}

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.vi;
}

export function formatTemplate(
  template: string,
  values: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    Object.prototype.hasOwnProperty.call(values, key)
      ? String(values[key])
      : `{${key}}`
  );
}
