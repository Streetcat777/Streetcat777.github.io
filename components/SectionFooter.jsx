"use client";

import { useRouter } from "next/navigation";

/**
 * Reusable bottom section navigation row matching Visual Narratives:
 * - Left: "PAGE 0X · SECTION NAME" in small caps, tracked, muted light grey.
 * - Right: Pill link ("NEXT: SECTION ✧ →" or "BACK TO TOP ↑") that scrolls cleanly
 *   to targetId (respecting prefers-reduced-motion) and updates the URL hash.
 */
export default function SectionFooter({
  pageNumber,
  sectionName,
  nextLabel,
  nextTargetId,
  backToTop = false,
  className = "",
  labelClassName = "text-grey-400",
  hideLabelOnMobile = false,
  compactMobilePill = false,
}) {
  const router = useRouter();
  const href = `#${nextTargetId}`;

  const handleClick = (e) => {
    const target = document.getElementById(nextTargetId);
    if (!target) {
      // Fallback for standalone routes such as /g-rigs where next section lives on /
      e.preventDefault();
      router.push(`/${href}`);
      return;
    }

    e.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (window.location.hash !== href) {
      window.history.pushState(null, "", href);
    }

    if (reduced) {
      if (window.__ascentLenis) {
        window.__ascentLenis.scrollTo(target, { immediate: true });
      } else {
        target.scrollIntoView({ behavior: "auto", block: "start" });
      }
      return;
    }

    if (window.__ascentLenis) {
      window.__ascentLenis.resize();
      window.__ascentLenis.scrollTo(target, { duration: 0.9 });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div
      className={`relative z-10 flex w-full flex-wrap items-center justify-between gap-3 ${className}`}
    >
      <span
        className={`${
          hideLabelOnMobile ? "hidden sm:inline" : "inline"
        } text-[10px] font-light uppercase tracking-[0.24em] ${labelClassName}`}
      >
        PAGE {pageNumber} · {sectionName}
      </span>

      <a
        href={href}
        onClick={handleClick}
        className={`group ml-auto inline-flex ${
          compactMobilePill ? "" : "min-h-[44px] sm:min-h-0"
        } items-center gap-2.5 rounded-full border border-white/25 bg-white/[0.04] px-4 py-2 text-[10px] sm:text-[11px] font-light uppercase tracking-[0.24em] text-grey-100 backdrop-blur-md transition-all hover:border-white/70 hover:bg-white/[0.12] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80`}
      >
        {backToTop ? (
          <>
            <span>BACK TO TOP</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:-translate-y-0.5"
            >
              ↑
            </span>
          </>
        ) : (
          <>
            <span>NEXT: {nextLabel}</span>
            <span aria-hidden="true" className="text-grey-300">
              ✧
            </span>
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </>
        )}
      </a>
    </div>
  );
}
