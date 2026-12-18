"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/data/site";
import PrivacyModal from "@/components/PrivacyModal";
import TermsModal from "@/components/TermsModal";
import BrandLogo from "@/components/BrandLogo";

/**
 * Minimalist Editorial Agency Footer:
 * 1. Closing Call to Action above navigation with smooth jump to #contact
 * 2. Three clean, well-spaced columns: Explore | Connect | Information
 * 3. Architectural full-width ASCENT HOUR / PRODUCTIONS brand wordmark
 * 4. Bottom Information Bar with auto-updating year, location, and Back to Top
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
    {
      label: "WhatsApp",
      href: SITE.contact.whatsappHref,
      external: true,
      ariaLabel: "Chat with Ascent Hour Productions on WhatsApp (opens in a new tab)",
    },
    {
      label: "Email",
      href: SITE.contact.emailHref,
      external: false,
      ariaLabel: `Email ${SITE.contact.email}`,
    },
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

  const handleBackToTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const heroEl = document.getElementById("hero");

    if (window.location.hash) {
      window.history.pushState(null, "", window.location.pathname);
    }

    if (window.__ascentLenis && !reduced) {
      window.__ascentLenis.resize();
      window.__ascentLenis.scrollTo(heroEl || 0, { duration: 1.0 });
    } else {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    }
  };

  return (
    <>
      <footer
        id="footer"
        className="border-t border-white/10 bg-[#060607] text-grey-100"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          {/* 1. Closing Call to Action */}
          <div className="pt-14 pb-12 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-16">
            <div className="flex items-center gap-3.5">
              <div className="w-5 sm:w-6 shrink-0 opacity-85" aria-hidden="true">
                <BrandLogo variant="mark" className="w-full" />
              </div>
              <p className="text-[10px] sm:text-[11px] font-light uppercase tracking-[0.28em] text-grey-400">
                {SITE.footer.cta.eyebrow}
              </p>
            </div>

            <h2 className="mt-5 max-w-4xl font-display font-normal text-[clamp(2.25rem,5.4vw,4.75rem)] leading-[1.02] tracking-[-0.02em] text-grey-50 sm:mt-6">
              {SITE.footer.cta.headline}
            </h2>

            <div className="mt-8 sm:mt-10">
              <Link
                href={SITE.footer.cta.href}
                prefetch={false}
                onClick={(e) => handleAnchorClick(e, SITE.footer.cta.href)}
                className="group inline-flex min-h-[46px] items-center gap-3 rounded-full border border-white/25 px-7 py-3 text-xs font-normal uppercase tracking-[0.22em] text-grey-50 transition-colors duration-300 motion-reduce:transition-none hover:border-white hover:bg-white hover:text-[#060607] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>{SITE.footer.cta.buttonLabel}</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-300 motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
              </Link>
            </div>
          </div>

          {/* 2. Footer Navigation — Three Well-Spaced Columns */}
          <div className="border-t border-white/10 py-11 sm:py-12 lg:py-14">
            <div className="grid grid-cols-1 gap-9 sm:grid-cols-3 sm:gap-8 lg:gap-16">
              {/* Column 1: Explore */}
              <nav aria-label="Explore links">
                <p className="mb-4 sm:mb-5 text-[10px] sm:text-[11px] font-light uppercase tracking-[0.26em] text-grey-500">
                  Explore
                </p>
                <ul className="flex flex-col gap-2.5 sm:gap-3">
                  {exploreLinks.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        prefetch={false}
                        onClick={(e) => handleAnchorClick(e, item.href)}
                        className="group relative inline-flex min-h-[36px] sm:min-h-0 items-center text-sm sm:text-[15px] font-light text-grey-300 transition-colors duration-200 hover:text-white"
                      >
                        <span className="relative pb-0.5 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-white/60 after:transition-all after:duration-300 motion-reduce:after:transition-none group-hover:after:w-full">
                          {item.label}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Column 2: Connect */}
              <nav aria-label="Connect links">
                <p className="mb-4 sm:mb-5 text-[10px] sm:text-[11px] font-light uppercase tracking-[0.26em] text-grey-500">
                  Connect
                </p>
                <ul className="flex flex-col gap-2.5 sm:gap-3">
                  {connectLinks.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noopener noreferrer" : undefined}
                        aria-label={item.ariaLabel}
                        className="group relative inline-flex min-h-[36px] sm:min-h-0 items-center gap-1.5 text-sm sm:text-[15px] font-light text-grey-300 transition-colors duration-200 hover:text-white"
                      >
                        <span className="relative pb-0.5 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-white/60 after:transition-all after:duration-300 motion-reduce:after:transition-none group-hover:after:w-full">
                          {item.label}
                        </span>
                        {item.external && (
                          <span
                            aria-hidden="true"
                            className="text-xs text-grey-600 transition-all duration-200 motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-grey-200"
                          >
                            ↗
                          </span>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Column 3: Information */}
              <div role="region" aria-label="Information and legal links">
                <p className="mb-4 sm:mb-5 text-[10px] sm:text-[11px] font-light uppercase tracking-[0.26em] text-grey-500">
                  Information
                </p>
                <ul className="flex flex-col gap-2.5 sm:gap-3">
                  {SITE.footer.companyProfileHref && (
                    <li>
                      <a
                        href={SITE.footer.companyProfileHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex min-h-[36px] sm:min-h-0 items-center gap-1.5 text-sm sm:text-[15px] font-light text-grey-300 transition-colors duration-200 hover:text-white"
                      >
                        <span className="relative pb-0.5 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-white/60 after:transition-all after:duration-300 motion-reduce:after:transition-none group-hover:after:w-full">
                          Company Profile
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-xs text-grey-600 transition-colors group-hover:text-grey-200"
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
                      className="group inline-flex min-h-[36px] sm:min-h-0 items-center text-left text-sm sm:text-[15px] font-light text-grey-300 transition-colors duration-200 hover:text-white cursor-pointer"
                    >
                      <span className="relative pb-0.5 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-white/60 after:transition-all after:duration-300 motion-reduce:after:transition-none group-hover:after:w-full">
                        Privacy Policy
                      </span>
                    </button>
                  </li>

                  <li className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTermsOpen(true)}
                      className="group inline-flex min-h-[36px] sm:min-h-0 items-center text-left text-sm sm:text-[15px] font-light text-grey-300 transition-colors duration-200 hover:text-white cursor-pointer"
                    >
                      <span className="relative pb-0.5 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-white/60 after:transition-all after:duration-300 motion-reduce:after:transition-none group-hover:after:w-full">
                        Terms &amp; Conditions
                      </span>
                    </button>
                    <Link
                      href="/terms/"
                      prefetch={false}
                      aria-label="Open full Terms and Conditions page"
                      title="Open full Terms & Conditions page"
                      className="inline-flex h-7 w-6 sm:h-5 sm:w-4 items-center justify-center text-xs text-grey-600 transition-colors hover:text-grey-100"
                    >
                      ↗
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* 3. Architectural Full-Width Brand Wordmark */}
          <div className="border-t border-white/[0.08] py-10 sm:py-12 lg:py-14 [container-type:inline-size]">
            <div className="flex flex-col items-center text-center select-none">
              <p className="w-full overflow-hidden whitespace-nowrap font-sans text-[clamp(2.25rem,13.4cqw,12.25rem)] font-semibold uppercase leading-[0.88] tracking-[-0.04em] text-grey-100/90">
                ASCENT HOUR
              </p>
              <p className="mt-2.5 sm:mt-3.5 pl-[0.55em] sm:pl-[0.85em] font-sans text-[10px] sm:text-xs font-light uppercase tracking-[0.55em] sm:tracking-[0.85em] text-grey-500">
                PRODUCTIONS
              </p>
            </div>
          </div>

          {/* 4. Bottom Information Bar */}
          <div className="border-t border-white/10 py-6 sm:py-7 flex flex-col items-start justify-between gap-4 text-[11px] sm:text-xs font-light tracking-[0.04em] text-grey-400 sm:flex-row sm:items-center">
            <p>
              © <span suppressHydrationWarning>{currentYear}</span>{" "}
              {SITE.brand.fullName}
            </p>

            <p className="text-grey-500">{SITE.brand.location}</p>

            <button
              type="button"
              onClick={handleBackToTop}
              className="group inline-flex min-h-[40px] sm:min-h-0 items-center gap-2 text-[11px] font-light uppercase tracking-[0.22em] text-grey-300 transition-colors duration-200 hover:text-white cursor-pointer"
            >
              <span>Back to Top</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-y-0.5"
              >
                ↑
              </span>
            </button>
          </div>
        </div>
      </footer>

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </>
  );
}
