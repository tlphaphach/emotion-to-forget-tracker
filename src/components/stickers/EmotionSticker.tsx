"use client";

import styles from "@/components/stickers/EmotionSticker.module.css";
import type { EmotionType } from "@/lib/types";

interface EmotionStickerProps {
  emotion: EmotionType;
  size?: number;
  className?: string;
}

export function EmotionSticker({
  emotion,
  size = 84,
  className,
}: EmotionStickerProps) {
  return (
    <div
      className={className}
      style={{ width: size, height: size, display: "inline-flex", flexShrink: 0 }}
      aria-hidden="true"
    >
      {emotion === "mad" && (
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          className={`${styles.stickerSvg} ${styles.anim_tremble}`}
        >
          {/* Steam puffs */}
          <g className={styles.steamPuff}>
            <circle cx="24" cy="24" r="7" fill="#FFFFFF" stroke="#111" strokeWidth="3" />
            <circle cx="16" cy="28" r="5" fill="#FFFFFF" stroke="#111" strokeWidth="3" />
          </g>
          <g className={styles.steamPuffDelay}>
            <circle cx="77" cy="24" r="7" fill="#FFFFFF" stroke="#111" strokeWidth="3" />
            <circle cx="85" cy="28" r="5" fill="#FFFFFF" stroke="#111" strokeWidth="3" />
          </g>
          {/* Starburst backdrop */}
          <polygon
            points="50,8 59,22 76,16 74,33 91,38 78,51 87,66 70,69 68,87 52,79 38,91 33,74 15,74 22,57 8,45 24,36 22,19 39,23"
            fill="#FFE600"
            stroke="#111"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Comic bomb head */}
          <circle cx="50" cy="54" r="24" fill="#FF2E4C" stroke="#111" strokeWidth="3.5" />
          {/* Halftone highlight */}
          <circle cx="38" cy="44" r="2.2" fill="#FFF9EB" opacity="0.85" />
          <circle cx="43" cy="40" r="1.8" fill="#FFF9EB" opacity="0.85" />
          <circle cx="35" cy="50" r="1.6" fill="#FFF9EB" opacity="0.7" />
          {/* Angry eyebrows */}
          <path d="M36 47 L46 52" stroke="#111" strokeWidth="4" strokeLinecap="round" />
          <path d="M64 47 L54 52" stroke="#111" strokeWidth="4" strokeLinecap="round" />
          {/* Eyes */}
          <circle cx="41" cy="55" r="3" fill="#111" />
          <circle cx="59" cy="55" r="3" fill="#111" />
          {/* Shouting comic mouth */}
          <rect
            x="38"
            y="63"
            width="24"
            height="10"
            rx="4"
            fill="#FFFFFF"
            stroke="#111"
            strokeWidth="3"
          />
          <line x1="46" y1="63" x2="46" y2="73" stroke="#111" strokeWidth="2.5" />
          <line x1="54" y1="63" x2="54" y2="73" stroke="#111" strokeWidth="2.5" />
          {/* Pop cross vein */}
          <path
            d="M66 36 Q69 40 73 39 M67 43 Q70 40 73 43 M64 38 L61 42"
            stroke="#FFE600"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      )}

      {emotion === "angry" && (
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          className={`${styles.stickerSvg} ${styles.anim_zap}`}
        >
          {/* Twin lightning bolts */}
          <polygon
            points="22,8 12,26 21,26 16,40 31,21 21,21"
            fill="#FF2E4C"
            stroke="#111"
            strokeWidth="2.8"
            strokeLinejoin="round"
            className={styles.boltFlicker}
          />
          <polygon
            points="81,8 71,24 79,24 73,39 90,20 80,20"
            fill="#FF2E4C"
            stroke="#111"
            strokeWidth="2.8"
            strokeLinejoin="round"
            className={styles.boltFlicker}
          />
          {/* Comic badge disc */}
          <circle cx="50" cy="56" r="28" fill="#FFE600" stroke="#111" strokeWidth="3.5" />
          <path
            d="M27 56 A23 23 0 0 1 73 56"
            fill="#FF7A00"
            opacity="0.32"
          />
          {/* Heavy slanted brows */}
          <path d="M32 45 L47 51" stroke="#111" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M68 45 L53 51" stroke="#111" strokeWidth="4.5" strokeLinecap="round" />
          {/* Eyes */}
          <ellipse cx="40" cy="55" rx="3.4" ry="4" fill="#111" />
          <ellipse cx="60" cy="55" rx="3.4" ry="4" fill="#111" />
          {/* Zigzag frown */}
          <path
            d="M36 70 L43 65 L50 70 L57 65 L64 70"
            fill="none"
            stroke="#111"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {emotion === "sad" && (
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          className={`${styles.stickerSvg} ${styles.anim_float}`}
        >
          {/* Peeking warm cheering sun */}
          <circle cx="72" cy="30" r="14" fill="#FFE600" stroke="#111" strokeWidth="3" />
          <line x1="72" y1="8" x2="72" y2="12" stroke="#111" strokeWidth="3" strokeLinecap="round" />
          <line x1="89" y1="15" x2="86" y2="18" stroke="#111" strokeWidth="3" strokeLinecap="round" />
          <line x1="94" y1="30" x2="90" y2="30" stroke="#111" strokeWidth="3" strokeLinecap="round" />
          {/* Comic cyan cloud */}
          <path
            d="M25 66 H73 C82 66 88 59 88 51 C88 43 81 37 73 37 C71 27 62 21 51 21 C38 21 28 30 27 42 C18 42 12 48 12 55 C12 61 18 66 25 66 Z"
            fill="#00C2FF"
            stroke="#111"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Halftone highlight dots */}
          <circle cx="38" cy="34" r="2.2" fill="#FFFFFF" opacity="0.8" />
          <circle cx="44" cy="30" r="1.8" fill="#FFFFFF" opacity="0.8" />
          {/* Sad little face */}
          <circle cx="40" cy="49" r="3" fill="#111" />
          <circle cx="58" cy="49" r="3" fill="#111" />
          <path
            d="M41 59 Q49 52 57 59"
            fill="none"
            stroke="#111"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          {/* Animated raindrops */}
          <path
            d="M32 71 C32 71 27 79 32 82 C37 79 32 71 32 71 Z"
            fill="#00C2FF"
            stroke="#111"
            strokeWidth="2.4"
            className={styles.rainDrop1}
          />
          <path
            d="M50 73 C50 73 45 81 50 84 C55 81 50 73 50 73 Z"
            fill="#FFE600"
            stroke="#111"
            strokeWidth="2.4"
            className={styles.rainDrop2}
          />
          <path
            d="M68 71 C68 71 63 79 68 82 C73 79 68 71 68 71 Z"
            fill="#00C2FF"
            stroke="#111"
            strokeWidth="2.4"
            className={styles.rainDrop3}
          />
        </svg>
      )}

      {emotion === "crying" && (
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          className={`${styles.stickerSvg} ${styles.anim_drip}`}
        >
          {/* Face circle */}
          <circle cx="48" cy="50" r="29" fill="#FF4DA6" stroke="#111" strokeWidth="3.5" />
          {/* Rosy cheeks */}
          <ellipse cx="30" cy="57" rx="5.5" ry="3.5" fill="#FFE600" opacity="0.65" />
          <ellipse cx="66" cy="57" rx="5.5" ry="3.5" fill="#FFE600" opacity="0.65" />
          {/* Closed weeping eyes */}
          <path d="M31 45 Q38 49 43 44" fill="none" stroke="#111" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M53 44 Q58 49 65 45" fill="none" stroke="#111" strokeWidth="3.8" strokeLinecap="round" />
          {/* Big Lichtenstein comic teardrops */}
          <path
            d="M34 50 C34 50 24 64 34 70 C44 64 34 50 34 50 Z"
            fill="#00C2FF"
            stroke="#111"
            strokeWidth="2.8"
            className={styles.tearDropL}
          />
          <path
            d="M62 50 C62 50 52 64 62 70 C72 64 62 50 62 50 Z"
            fill="#00C2FF"
            stroke="#111"
            strokeWidth="2.8"
            className={styles.tearDropR}
          />
          {/* Dramatic wavy mouth */}
          <path
            d="M39 65 Q48 56 57 65 Q48 70 39 65 Z"
            fill="#FFFFFF"
            stroke="#111"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Waving comic tissue */}
          <g className={styles.tissueWave}>
            <path
              d="M69 78 L86 56 L92 67 L84 85 Z"
              fill="#FFFFFF"
              stroke="#111"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M76 68 L84 62" stroke="#00C2FF" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </svg>
      )}

      {emotion === "little_upset" && (
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          className={`${styles.stickerSvg} ${styles.anim_wobble}`}
        >
          {/* Floating tiny puff */}
          <g className={styles.puffDrift}>
            <circle cx="80" cy="24" r="7.5" fill="#FFF9EB" stroke="#111" strokeWidth="3" />
            <circle cx="86" cy="30" r="4.5" fill="#FFF9EB" stroke="#111" strokeWidth="2.5" />
          </g>
          {/* Tangerine face */}
          <circle cx="48" cy="54" r="29" fill="#FF7A00" stroke="#111" strokeWidth="3.5" />
          {/* Shine */}
          <path d="M29 40 Q34 32 43 31" fill="none" stroke="#FFF9EB" strokeWidth="4" strokeLinecap="round" />
          {/* Cute pouting cheeks */}
          <circle cx="29" cy="60" r="7.5" fill="#FF4DA6" stroke="#111" strokeWidth="2.4" opacity="0.82" />
          <circle cx="67" cy="60" r="7.5" fill="#FF4DA6" stroke="#111" strokeWidth="2.4" opacity="0.82" />
          {/* Side-eye glances */}
          <circle cx="38" cy="49" r="3.4" fill="#111" />
          <circle cx="58" cy="49" r="3.4" fill="#111" />
          <circle cx="37" cy="47.5" r="1.1" fill="#FFF" />
          <circle cx="57" cy="47.5" r="1.1" fill="#FFF" />
          {/* Tiny puckered pout */}
          <path
            d="M42 63 Q48 60 54 63 Q48 68 42 63 Z"
            fill="#FFE600"
            stroke="#111"
            strokeWidth="2.6"
          />
        </svg>
      )}

      {emotion === "just_saying" && (
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          className={`${styles.stickerSvg} ${styles.anim_sparkle}`}
        >
          {/* Twinkling comic 4-point stars */}
          <polygon
            points="18,16 21,25 30,28 21,31 18,40 15,31 6,28 15,25"
            fill="#FFE600"
            stroke="#111"
            strokeWidth="2.2"
            strokeLinejoin="round"
            className={styles.twinkle1}
          />
          <polygon
            points="84,18 86,25 93,27 86,29 84,36 82,29 75,27 82,25"
            fill="#FF4DA6"
            stroke="#111"
            strokeWidth="2.2"
            strokeLinejoin="round"
            className={styles.twinkle2}
          />
          {/* Mint chill face */}
          <circle cx="50" cy="54" r="29" fill="#22E58B" stroke="#111" strokeWidth="3.5" />
          {/* Cool pop sunglasses */}
          <path d="M21 47 H79" stroke="#111" strokeWidth="4" strokeLinecap="round" />
          <rect
            x="24"
            y="43"
            width="22"
            height="14"
            rx="4"
            fill="#111"
            stroke="#111"
            strokeWidth="2"
          />
          <rect
            x="54"
            y="43"
            width="22"
            height="14"
            rx="4"
            fill="#111"
            stroke="#111"
            strokeWidth="2"
          />
          {/* White comic glare stripes */}
          <line x1="29" y1="53" x2="35" y2="46" stroke="#00C2FF" strokeWidth="3" strokeLinecap="round" />
          <line x1="59" y1="53" x2="65" y2="46" stroke="#FFE600" strokeWidth="3" strokeLinecap="round" />
          {/* Unbothered smirk */}
          <path
            d="M38 68 Q51 74 63 65"
            fill="none"
            stroke="#111"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}
