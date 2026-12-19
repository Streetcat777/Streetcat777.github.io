"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/data/site";
import BrandLogo from "@/components/BrandLogo";
import { useIntro } from "@/components/IntroContext";

/**
 * Translucent frosted minimal top bar:
 * - Official Ascent Hour logo anchored left (also target for OpeningIntro glide)
 * - Direct uppercase navigation links with diamond separators (no expandable menu)
 */
export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const { introActive } = useIntro();
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (e, href) => {
    if (href.startsWith("/#") && pathname === "/") {
      e.preventDefault();
      const target = document.querySelector(href.slice(1));
      if (target) {
        if (window.__ascentLenis) {
          window.__ascentLenis.scrollTo(target, { duration: 1.1 });
        } else {
          target.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-500 ${
        scrolled
          ? "bg-grey-950/80 backdrop-blur-xl border-b border-white/12 shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
          : "bg-gradient-to-r from-grey-980/75 via-grey-950/50 to-grey-950/40 backdrop-blur-md border-b border-white/8"
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] flex-col md:h-[78px] md:flex-row md:items-center md:justify-between px-4 sm:px-10 lg:px-14">
        {/* Left: Official Logo with clear space & OpeningIntro FLIP glide target */}
        <div className="flex h-[54px] md:h-auto items-center justify-between">
          <Link
            href="/#hero"
            onClick={(e) => handleNavClick(e, "/#hero")}
            aria-label={`${SITE.brand.fullName} — Home`}
            className="group relative flex items-center py-2 pr-4 focus-visible:rounded-sm"
          >
            <div
              data-header-logo
              className={`w-[106px] sm:w-[122px] lg:w-[138px] ${
                introActive ? "opacity-0" : "opacity-100"
              }`}
            >
              <BrandLogo variant="full" priority className="w-full" />
            </div>
          </Link>
        </div>

        {/* Navigation: Compact second row on mobile (< md), aligned right on tablet/desktop (md+) */}
        <nav
          aria-label="Primary navigation"
          className="flex h-[40px] md:h-auto w-full md:w-auto items-center justify-between md:justify-end gap-1.5 sm:gap-3.5 md:gap-4 lg:gap-5 border-t border-white/[0.08] md:border-t-0"
        >
          {SITE.navigation.map((item, idx) => {
            const isActiveRoute = pathname === item.href;
            const isLast = idx === SITE.navigation.length - 1;
            return (
              <Fragment key={item.href}>
                <Link
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`inline-flex min-h-[38px] md:min-h-0 items-center py-1 text-[10px] sm:text-[10.5px] lg:text-[11px] font-light uppercase tracking-[0.14em] sm:tracking-[0.2em] lg:tracking-[0.22em] whitespace-nowrap transition-colors duration-200 hover:text-white ${
                    isActiveRoute ? "text-white" : "text-grey-200"
                  } ${isLast ? "md:-mr-[0.2em] lg:-mr-[0.22em]" : ""}`}
                >
                  {item.label}
                </Link>
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="text-grey-400 text-[9px] sm:text-[10px] select-none shrink-0"
                  >
                    ✧
                  </span>
                )}
              </Fragment>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
