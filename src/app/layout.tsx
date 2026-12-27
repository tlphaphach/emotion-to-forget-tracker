import type { Metadata } from "next";
import { Bungee, Nunito, Patrick_Hand } from "next/font/google";
import "@/app/globals.css";
import { DevRoleBar } from "@/components/shared/DevRoleBar";
import { LocaleProvider } from "@/lib/i18n/context";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getServerLocale } from "@/lib/i18n/server";
import { isDevPreviewEnabled } from "@/lib/supabase/env";

const displayFont = Bungee({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const speechFont = Patrick_Hand({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-speech",
  display: "swap",
});

const bodyFont = Nunito({
  subsets: ["latin", "vietnamese"],
  variable: "--font-body",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);
  return {
    title: `${dict.brand.title} — ${dict.brand.subtitle}`,
    description: dict.brand.tagline,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getServerLocale();
  const showDevBar = isDevPreviewEnabled();

  return (
    <html
      lang={locale}
      className={`${displayFont.variable} ${speechFont.variable} ${bodyFont.variable}`}
    >
      <body className="halftone-canvas">
        <LocaleProvider initialLocale={locale}>
          <div style={showDevBar ? { paddingBottom: "3rem" } : undefined}>
            {children}
          </div>
          {showDevBar ? <DevRoleBar /> : null}
        </LocaleProvider>
      </body>
    </html>
  );
}
