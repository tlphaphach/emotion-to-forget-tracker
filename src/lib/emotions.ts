import type { EmotionType, PraiseBadgeStyle, ReviewStatus } from "@/lib/types";

export interface EmotionMeta {
  id: EmotionType;
  fill: string;
  accent: string;
  ink: string;
  chartColor: string;
  badgeBg: string;
  rotationDeg: number;
  animation: "tremble" | "zap" | "float" | "drip" | "wobble" | "sparkle";
}

export const EMOTION_LIST: readonly EmotionMeta[] = [
  {
    id: "mad",
    fill: "#FF2E4C",
    accent: "#FFE600",
    ink: "#111111",
    chartColor: "#FF2E4C",
    badgeBg: "#FFD6DC",
    rotationDeg: -1.8,
    animation: "tremble",
  },
  {
    id: "angry",
    fill: "#FFE600",
    accent: "#FF2E4C",
    ink: "#111111",
    chartColor: "#E6A800",
    badgeBg: "#FFF5B8",
    rotationDeg: 1.5,
    animation: "zap",
  },
  {
    id: "sad",
    fill: "#00C2FF",
    accent: "#FFE600",
    ink: "#111111",
    chartColor: "#00C2FF",
    badgeBg: "#CCF3FF",
    rotationDeg: -1.2,
    animation: "float",
  },
  {
    id: "crying",
    fill: "#FF4DA6",
    accent: "#00C2FF",
    ink: "#111111",
    chartColor: "#FF4DA6",
    badgeBg: "#FFD8EC",
    rotationDeg: 1.8,
    animation: "drip",
  },
  {
    id: "little_upset",
    fill: "#FF7A00",
    accent: "#FFF9EB",
    ink: "#111111",
    chartColor: "#FF7A00",
    badgeBg: "#FFE2C6",
    rotationDeg: -1.4,
    animation: "wobble",
  },
  {
    id: "just_saying",
    fill: "#22E58B",
    accent: "#FFE600",
    ink: "#111111",
    chartColor: "#22E58B",
    badgeBg: "#D1FAE6",
    rotationDeg: 1.1,
    animation: "sparkle",
  },
] as const;

export const EMOTION_MAP: Record<EmotionType, EmotionMeta> = EMOTION_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<EmotionType, EmotionMeta>
);

export const PRAISE_BADGE_STYLES: readonly PraiseBadgeStyle[] = [
  "hearts",
  "superstar",
  "bouquet",
  "crown",
] as const;

export const REVIEW_STATUSES: readonly ReviewStatus[] = [
  "unreviewed",
  "forgotten",
  "still_remembers",
] as const;
