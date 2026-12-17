"use client";

import { useState } from "react";
import Link from "next/link";
import { SITE } from "@/data/site";
import PrivacyModal from "@/components/PrivacyModal";
import TermsModal from "@/components/TermsModal";
import BrandLogo from "@/components/BrandLogo";

/**
 * Solid black Catapult-inspired Footer:
 * Left: Official Brand Logo (with generous clear space), email, phone, location
 * Middle: Single-page anchor navigation
 * Right: Instagram icon
 * Bottom: Privacy Policy modal link + Copyright
 */
export default function Footer() {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  return (
    <>
      <footer className="bg-black text-grey-100 border-t border-white/10">
        <div className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10 sm:py-20 lg:px-14">
          <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12">
            {/* Left Column: Brand Logo Lockup + Contact Details */}
            <div className="lg:col-span-5">
              <div className="w-40 sm:w-48 pb-3">
                <BrandLogo variant="full" className="w-full" />
              </div>

              <div className="mt-5 space-y-2 text-sm font-light text-grey-300">
                <p>
                  <a
                    href={SITE.contact.emailHref}
                    className="transition-colors hover:text-white"
                  >
                    {SITE.contact.email}
                  </a>
                </p>
                <p>
                  <a
                    href={SITE.contact.phoneHref}
                    className="transition-colors hover:text-white"
                  >
                    {SITE.contact.phone}
                  </a>
                </p>
                <p className="text-grey-400">{SITE.brand.location}</p>
              </div>
            </div>

            {/* Middle Column: Navigation Links */}
            <div className="lg:col-span-4">
              <p className="text-[10px] font-light uppercase tracking-[0.26em] text-grey-500">
                Navigation
              </p>
              <nav aria-label="Footer navigation" className="mt-4 flex flex-col gap-2.5">
                {SITE.navigation.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="w-fit text-sm font-light text-grey-300 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Right Column: Social Icon */}
            <div className="lg:col-span-3 flex flex-col lg:items-end justify-between">
              <div className="flex flex-col lg:items-end">
                <p className="text-[10px] font-light uppercase tracking-[0.26em] text-grey-500">
                  Follow
                </p>
                <a
                  href={SITE.contact.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Ascent Hour Productions on Instagram"
                  className="mt-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-grey-200 transition-all hover:border-white hover:bg-white/10 hover:text-white"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/12 pt-8 text-xs font-light text-grey-400 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <button
                type="button"
                onClick={() => setPrivacyOpen(true)}
                className="underline decoration-white/20 underline-offset-4 transition-colors hover:text-grey-100 cursor-pointer"
              >
                Privacy Policy
              </button>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTermsOpen(true)}
                  className="underline decoration-white/20 underline-offset-4 transition-colors hover:text-grey-100 cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
                <Link
                  href="/terms/"
                  prefetch={false}
                  aria-label="Open full Terms and Conditions page"
                  title="Open full Terms & Conditions page"
                  className="text-grey-500 transition-colors hover:text-grey-100"
                >
                  ↗
                </Link>
              </div>
            </div>
            <p>{SITE.brand.copyright}</p>
          </div>
        </div>
      </footer>

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </>
  );
}
