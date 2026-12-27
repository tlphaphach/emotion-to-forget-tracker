import type { PraiseBadgeStyle } from "@/lib/types";

interface PraisePostcardArtProps {
  style: PraiseBadgeStyle;
  size?: number;
}

export function PraisePostcardArt({
  style,
  size = 112,
}: PraisePostcardArtProps) {
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
      aria-hidden="true"
    >
      {style === "hearts" && (
        <svg viewBox="0 0 120 120" width={size} height={size}>
          <polygon
            points="60,4 72,22 93,14 91,36 113,44 96,60 109,79 87,83 84,106 64,95 45,111 38,89 15,89 23,67 5,52 25,41 24,18 46,24"
            fill="#FFE600"
            stroke="#111"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M60 92 C60 92 28 70 28 48 C28 36 37 28 47 28 C53 28 57 32 60 36 C63 32 67 28 73 28 C83 28 92 36 92 48 C92 70 60 92 60 92 Z"
            fill="#FF2E4C"
            stroke="#111"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="43" r="3" fill="#FFF" />
          <circle cx="51" cy="40" r="2.2" fill="#FFF" />
          <path
            d="M90 18 L93 26 L101 29 L93 32 L90 40 L87 32 L79 29 L87 26 Z"
            fill="#FF4DA6"
            stroke="#111"
            strokeWidth="2.4"
          />
        </svg>
      )}

      {style === "superstar" && (
        <svg viewBox="0 0 120 120" width={size} height={size}>
          <circle cx="60" cy="60" r="50" fill="#00C2FF" stroke="#111" strokeWidth="4" />
          <circle cx="28" cy="40" r="3" fill="#FFF" opacity="0.7" />
          <circle cx="38" cy="28" r="2.5" fill="#FFF" opacity="0.7" />
          <polygon
            points="60,14 73,42 104,45 81,66 88,96 60,81 32,96 39,66 16,45 47,42"
            fill="#FFE600"
            stroke="#111"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="56" r="3.5" fill="#111" />
          <circle cx="70" cy="56" r="3.5" fill="#111" />
          <path d="M51 67 Q60 75 69 67" fill="none" stroke="#111" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      )}

      {style === "bouquet" && (
        <svg viewBox="0 0 120 120" width={size} height={size}>
          <circle cx="60" cy="60" r="50" fill="#22E58B" stroke="#111" strokeWidth="4" />
          {/* Wrapper cone */}
          <polygon
            points="38,60 82,60 60,104"
            fill="#FFE600"
            stroke="#111"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          {/* Ribbon bow */}
          <path d="M48 76 Q60 84 72 76" fill="none" stroke="#FF2E4C" strokeWidth="5" strokeLinecap="round" />
          {/* Left flower */}
          <circle cx="40" cy="46" r="15" fill="#FF4DA6" stroke="#111" strokeWidth="3.5" />
          <circle cx="40" cy="46" r="6" fill="#FFE600" stroke="#111" strokeWidth="2.8" />
          {/* Right flower */}
          <circle cx="80" cy="46" r="15" fill="#00C2FF" stroke="#111" strokeWidth="3.5" />
          <circle cx="80" cy="46" r="6" fill="#FFE600" stroke="#111" strokeWidth="2.8" />
          {/* Center flower */}
          <circle cx="60" cy="34" r="18" fill="#FF2E4C" stroke="#111" strokeWidth="3.8" />
          <circle cx="60" cy="34" r="7" fill="#FFE600" stroke="#111" strokeWidth="3" />
        </svg>
      )}

      {style === "crown" && (
        <svg viewBox="0 0 120 120" width={size} height={size}>
          <circle cx="60" cy="60" r="50" fill="#FF4DA6" stroke="#111" strokeWidth="4" />
          <polygon
            points="22,82 18,40 42,56 60,26 78,56 102,40 98,82"
            fill="#FFE600"
            stroke="#111"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect
            x="22"
            y="78"
            width="76"
            height="14"
            rx="4"
            fill="#FF7A00"
            stroke="#111"
            strokeWidth="3.8"
          />
          <circle cx="60" cy="65" r="7" fill="#00C2FF" stroke="#111" strokeWidth="3" />
          <circle cx="40" cy="68" r="5" fill="#FF2E4C" stroke="#111" strokeWidth="2.8" />
          <circle cx="80" cy="68" r="5" fill="#22E58B" stroke="#111" strokeWidth="2.8" />
        </svg>
      )}
    </div>
  );
}
