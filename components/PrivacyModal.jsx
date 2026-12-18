"use client";

import { useEffect, useRef } from "react";
import { SITE } from "@/data/site";

/**
 * Accessible Privacy Policy Modal opened from the Footer link.
 * Mirrors TermsModal scroll hardening: pauses Lenis, pins header bar,
 * enables independent scrollable body, and restores scroll & focus on close.
 */
export default function PrivacyModal({ open, onClose }) {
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
      aria-label="Privacy Policy"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{ touchAction: "none" }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 p-3 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-2xl max-h-[85dvh] min-h-0 flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-white/15 bg-[#111113] text-grey-100 shadow-[0_28px_80px_rgba(0,0,0,0.88)]"
      >
        <div className="shrink-0 flex items-center justify-between gap-4 border-b border-white/12 bg-[#141417] px-5 py-4 sm:px-8 sm:py-5">
          <div className="min-w-0">
            <p className="text-[10px] font-light uppercase tracking-[0.24em] text-grey-400">
              {SITE.brand.fullName} · Updated {SITE.privacyPolicy.updated}
            </p>
            <h3 className="mt-1 font-display text-2xl sm:text-3xl text-grey-50">
              {SITE.privacyPolicy.title}
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close privacy policy"
            className="inline-flex min-h-[38px] shrink-0 items-center rounded-full border border-white/25 bg-white/[0.06] px-4 py-1.5 text-[11px] uppercase tracking-[0.2em] text-grey-100 transition-colors hover:border-white hover:bg-white/[0.12] hover:text-white cursor-pointer"
          >
            Close ✕
          </button>
        </div>

        <div
          ref={scrollBodyRef}
          tabIndex={0}
          aria-label="Privacy Policy content"
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          style={{ WebkitOverflowScrolling: "touch", touchAction: "pan-y" }}
          className="terms-modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-5 px-5 py-6 sm:px-8 sm:py-7 focus:outline-none"
        >
          {SITE.privacyPolicy.sections.map((sec) => (
            <div key={sec.heading}>
              <h4 className="text-sm font-medium tracking-wide text-grey-50">
                {sec.heading}
              </h4>
              <p className="mt-1.5 text-sm font-light leading-relaxed text-grey-300">
                {sec.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
