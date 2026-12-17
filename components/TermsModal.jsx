"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { SITE } from "@/data/site";
import TermsContent from "@/components/TermsContent";

/**
 * Optimized Accessible Terms & Conditions Modal opened from Footer:
 * - Pauses Lenis smooth-scroll cleanly while open and prevents background scroll.
 * - Keeps header + Close button permanently pinned above an independent flex scroll container.
 * - Avoids expensive full-screen backdrop blur so wheel/trackpad/touch scrolling stays 60fps.
 */
export default function TermsModal({ open, onClose }) {
  const closeBtnRef = useRef(null);
  const scrollBodyRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const prevActive = document.activeElement;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    if (window.__ascentLenis) {
      window.__ascentLenis.stop();
    }

    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }

    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;

      if (window.__ascentLenis) {
        window.__ascentLenis.start();
      }

      if (
        prevActive &&
        document.contains(prevActive) &&
        typeof prevActive.focus === "function"
      ) {
        window.requestAnimationFrame(() => prevActive.focus());
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Terms and Conditions"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{ touchAction: "none" }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 p-3 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-3xl max-h-[85dvh] min-h-0 flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-white/15 bg-[#111113] text-grey-100 shadow-[0_28px_80px_rgba(0,0,0,0.88)]"
      >
        {/* Fixed Header & Close Bar (always visible while scrolling) */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b border-white/12 bg-[#141417] px-5 py-4 sm:px-8 sm:py-5">
          <div className="min-w-0">
            <p className="text-[10px] font-light uppercase tracking-[0.24em] text-grey-400">
              {SITE.brand.fullName} · Updated {SITE.termsAndConditions.updated}
            </p>
            <h3 className="mt-1 font-display text-2xl sm:text-3xl text-grey-50">
              {SITE.termsAndConditions.title}
            </h3>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/terms/"
              prefetch={false}
              onClick={onClose}
              className="inline-flex min-h-[38px] items-center rounded-full border border-white/20 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.2em] text-grey-200 transition-colors hover:border-white hover:text-white"
            >
              Full Page ↗
            </Link>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close terms and conditions"
              className="inline-flex min-h-[38px] items-center rounded-full border border-white/25 bg-white/[0.06] px-4 py-1.5 text-[11px] uppercase tracking-[0.2em] text-grey-100 transition-colors hover:border-white hover:bg-white/[0.12] hover:text-white cursor-pointer"
            >
              Close ✕
            </button>
          </div>
        </div>

        {/* Independent Scrollable Legal Content */}
        <div
          ref={scrollBodyRef}
          tabIndex={0}
          aria-label="Terms and Conditions content"
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          style={{ WebkitOverflowScrolling: "touch", touchAction: "pan-y" }}
          className="terms-modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 sm:py-7 focus:outline-none"
        >
          <TermsContent headingLevel="h4" variant="modal" />
        </div>
      </div>
    </div>
  );
}
