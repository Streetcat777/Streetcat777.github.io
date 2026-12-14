"use client";

/**
 * Flowing layered monochrome organic wave background inspired by the
 * /reference/Color theme/ wave mockup. Used behind non-video sections.
 */
export default function WaveLayers({ variant = "about" }) {
  const idPrefix = `wave-${variant}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Subtle radial studio spotlight */}
      <div
        className="absolute inset-0 opacity-50"
        style={{
          background:
            variant === "contact"
              ? "radial-gradient(ellipse 75% 60% at 25% 30%, rgba(166,166,166,0.18), transparent 70%)"
              : variant === "services"
              ? "radial-gradient(ellipse 70% 55% at 75% 20%, rgba(194,194,194,0.14), transparent 72%)"
              : "radial-gradient(ellipse 80% 60% at 50% 25%, rgba(166,166,166,0.16), transparent 70%)",
        }}
      />

      {/* Drifting Organic Wave SVG Layer 1 */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="wave-drift-a absolute -inset-x-[6%] -inset-y-[5%] h-[110%] w-[112%] opacity-65"
      >
        <defs>
          <linearGradient id={`${idPrefix}-g1`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#595959" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#404040" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#111111" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-g2`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#A6A6A6" stopOpacity="0.26" />
            <stop offset="50%" stopColor="#737373" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#262626" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        <path
          d="M-80,140 C240,260 440,30 820,160 C1150,275 1300,90 1520,190 L1520,940 L-80,940 Z"
          fill={`url(#${idPrefix}-g1)`}
        />
        <path
          d="M-80,430 C210,310 530,540 860,390 C1140,265 1330,440 1520,340 L1520,940 L-80,940 Z"
          fill={`url(#${idPrefix}-g2)`}
        />
      </svg>

      {/* Drifting Organic Wave SVG Layer 2 (counter-motion depth) */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="wave-drift-b absolute -inset-x-[8%] -inset-y-[4%] h-[108%] w-[116%] opacity-55"
      >
        <defs>
          <linearGradient id={`${idPrefix}-g3`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#262626" stopOpacity="0.52" />
            <stop offset="55%" stopColor="#595959" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#C2C2C2" stopOpacity="0.14" />
          </linearGradient>
        </defs>
        <path
          d="M-60,640 C310,510 540,760 930,610 C1180,515 1360,640 1520,560 L1520,960 L-60,960 Z"
          fill={`url(#${idPrefix}-g3)`}
        />
      </svg>

      {/* Subtle architectural noise overlay */}
      <div className="film-grain absolute inset-0" />
    </div>
  );
}
