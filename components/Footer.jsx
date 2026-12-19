"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/data/site";
import PrivacyModal from "@/components/PrivacyModal";
import TermsModal from "@/components/TermsModal";

/**
 * Compact Editorial Footer aligned with minimalist creative studio proportions:
 * - Deep charcoal (#141414) background with thin dividers
 * - Compact closing CTA with minimal "Start a Project ↗" text link
 * - Three balanced columns (Explore, Connect, Information) with verified links only
 * - Centered compact ASCENT HOUR / PRODUCTIONS wordmark
 * - Bottom bar with copyright left and "Kochi, India" right
 */
export default function Footer() {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const pathname = usePathname();

  const currentYear = new Date().getFullYear();

  const exploreLinks = [...SITE.footer.exploreLinks];
  if (SITE.footer.journalHref) {
    exploreLinks.push({ label: "Journal", href: SITE.footer.journalHref });
  }

  const connectLinks = [
    {
      label: "Instagram",
      href: SITE.contact.instagramHref,
      external: true,
      ariaLabel: "Ascent Hour Productions on Instagram (opens in a new tab)",
    },
    ...(SITE.footer.linkedinHref
      ? [
          {
            label: "LinkedIn",
            href: SITE.footer.linkedinHref,
            external: true,
            ariaLabel: "Ascent Hour Productions on LinkedIn (opens in a new tab)",
          },
        ]
      : []),
  ];

  const handleAnchorClick = (e, href) => {
    if (!href?.startsWith("/#") || pathname !== "/") return;
    const hash = href.slice(1);
    const target = document.querySelector(hash);
    if (!target) return;

    e.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (window.location.hash !== hash) {
      window.history.pushState(null, "", hash);
    }

    if (window.__ascentLenis && !reduced) {
      window.__ascentLenis.resize();
      window.__ascentLenis.scrollTo(target, { duration: 1.0 });
    } else {
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }
  };

  return (
    <>
      <footer
        id="footer"
        className="border-t border-white/[0.08] bg-[#141414] text-grey-100"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          {/* 1. Compact Closing Call to Action */}
          <div className="pt-10 pb-8 sm:pt-12 sm:pb-9">
            <p className="text-[11px] font-normal uppercase tracking-[0.14em] text-[#9A9A9A]">
              {SITE.footer.cta.eyebrow}
            </p>

            <h2 className="mt-3.5 font-sans font-semibold text-[24px] sm:text-[28px] lg:text-[32px] leading-[1.18] tracking-[-0.02em] text-white">
              Let’s Create
              <br />
              Something Remarkable.
            </h2>

            <div className="mt-4 sm:mt-5">
              <Link
                href={SITE.footer.cta.href}
                prefetch={false}
                onClick={(e) => handleAnchorClick(e, SITE.footer.cta.href)}
                className="group inline-flex min-h-[36px] sm:min-h-0 items-center gap-1.5 text-[13px] sm:text-[13.5px] font-normal text-[#E5E5E5] transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                <span>{SITE.footer.cta.buttonLabel}</span>
                <span
                  aria-hidden="true"
                  className="inline-block text-xs transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
              </Link>
            </div>
          </div>

          {/* 2. Footer Navigation — Three Balanced Columns */}
          <div className="border-t border-white/[0.1] py-7 sm:py-8">
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-3 sm:gap-8">
              {/* Column 1: Explore */}
              <nav aria-label="Explore links">
                <p className="mb-3 text-[13.5px] sm:text-[14px] font-semibold text-white">
                  Explore
                </p>
                <ul className="flex flex-col gap-1.5">
                  {exploreLinks.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        prefetch={false}
                        onClick={(e) => handleAnchorClick(e, item.href)}
                        className="inline-flex min-h-[32px] sm:min-h-0 items-center text-[13px] sm:text-[13.5px] font-normal text-[#B0B0B0] transition-colors duration-200 hover:text-white"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Column 2: Connect */}
              <nav aria-label="Connect links">
                <p className="mb-3 text-[13.5px] sm:text-[14px] font-semibold text-white">
                  Connect
                </p>
                <ul className="flex flex-col gap-1.5">
                  {connectLinks.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noopener noreferrer" : undefined}
                        aria-label={item.ariaLabel}
                        className="inline-flex min-h-[32px] sm:min-h-0 items-center text-[13px] sm:text-[13.5px] font-normal text-[#B0B0B0] transition-colors duration-200 hover:text-white"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Column 3: Information */}
              <div role="region" aria-label="Information and legal links">
                <p className="mb-3 text-[13.5px] sm:text-[14px] font-semibold text-white">
                  Information
                </p>
                <ul className="flex flex-col gap-1.5">
                  {SITE.footer.companyProfileHref && (
                    <li>
                      <a
                        href={SITE.footer.companyProfileHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Company Profile (opens in a new tab)"
                        className="group inline-flex min-h-[32px] sm:min-h-0 items-center gap-1.5 text-[13px] sm:text-[13.5px] font-normal text-[#B0B0B0] transition-colors duration-200 hover:text-white"
                      >
                        <span>Company Profile</span>
                        <span
                          aria-hidden="true"
                          className="inline-block text-xs text-[#737373] transition-[color,transform] duration-200 motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                        >
                          ↗
                        </span>
                      </a>
                    </li>
                  )}

                  <li>
                    <button
                      type="button"
                      onClick={() => setPrivacyOpen(true)}
                      className="inline-flex min-h-[32px] sm:min-h-0 items-center text-left text-[13px] sm:text-[13.5px] font-normal text-[#B0B0B0] transition-colors duration-200 hover:text-white cursor-pointer"
                    >
                      Privacy Policy
                    </button>
                  </li>

                  <li className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTermsOpen(true)}
                      className="inline-flex min-h-[32px] sm:min-h-0 items-center text-left text-[13px] sm:text-[13.5px] font-normal text-[#B0B0B0] transition-colors duration-200 hover:text-white cursor-pointer"
                    >
                      Terms &amp; Conditions
                    </button>
                    <Link
                      href="/terms/"
                      prefetch={false}
                      aria-label="Open full Terms and Conditions page"
                      title="Open full Terms & Conditions page"
                      className="inline-flex h-7 w-6 sm:h-5 sm:w-4 items-center justify-center text-xs text-[#737373] transition-colors hover:text-white"
                    >
                      ↗
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* 3. Centered Compact Brand Lockup */}
          <div className="border-t border-white/[0.1] pt-9 pb-7 sm:pt-11 sm:pb-8">
            <div className="flex flex-col items-center text-center select-none">
              <p className="font-sans text-[22px] sm:text-[26px] font-medium uppercase leading-tight tracking-[0.04em] text-white">
                ASCENT HOUR
              </p>
              <p className="mt-1.5 pl-[0.38em] font-sans text-[10px] sm:text-[11px] font-normal uppercase tracking-[0.38em] text-[#9A9A9A]">
                PRODUCTIONS
              </p>
            </div>
          </div>

          {/* 4. Bottom Copyright & Location Bar */}
          <div className="pb-6 sm:pb-7 flex flex-col items-start justify-between gap-2 text-[12px] font-normal text-[#A3A3A3] sm:flex-row sm:items-center">
            <p>
              © <span suppressHydrationWarning>{currentYear}</span>{" "}
              {SITE.brand.fullName}
            </p>
            <p>Kochi, India</p>
          </div>
        </div>
      </footer>

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </>
  );
}
