"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { SITE } from "@/data/site";
import TermsContent from "@/components/TermsContent";

/**
 * Accessible Terms & Conditions Modal opened from the Footer link.
 * Shares content with /terms/ via TermsContent so clauses live in one config.
 */
export default function TermsModal({ open, onClose }) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-grey-980/90 backdrop-blur-xl p-4 sm:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-7 sm:p-10 text-grey-100"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/12 pb-5">
          <div>
            <p className="text-[10px] font-light uppercase tracking-[0.26em] text-grey-400">
              {SITE.brand.fullName} · Updated {SITE.termsAndConditions.updated}
            </p>
            <h3 className="mt-1 font-display text-3xl text-grey-50">
              {SITE.termsAndConditions.title}
            </h3>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/terms/"
              onClick={onClose}
              className="rounded-full border border-white/20 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.2em] text-grey-200 transition-colors hover:border-white hover:text-white"
            >
              Full Page ↗
            </Link>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close terms and conditions"
              className="rounded-full border border-white/20 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.2em] text-grey-200 hover:border-white hover:text-white cursor-pointer"
            >
              Close ✕
            </button>
          </div>
        </div>

        <div className="mt-6">
          <TermsContent headingLevel="h4" />
        </div>
      </div>
    </div>
  );
}
