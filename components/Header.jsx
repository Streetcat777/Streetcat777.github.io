"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { SITE } from "@/data/site";
import GlowButton from "@/components/GlowButton";
import WaveLayers from "@/components/WaveLayers";
import BrandLogo from "@/components/BrandLogo";
import { useIntro } from "@/components/IntroContext";

/**
 * Translucent frosted minimal top bar (official logo left with clear space,
 * uppercase nav with diamond glyph + hamburger button right) and full-screen menu.
 */
export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { introActive } = useIntro();
  const pathname = usePathname();

  const overlayRef = useRef(null);
  const menuBtnRef = useRef(null);
  const firstLinkRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduced && overlayRef.current) {
        const ctx = gsap.context(() => {
          gsap.from(".menu-stagger-item", {
            y: 18,
            duration: 0.4,
            stagger: 0.04,
            ease: "power3.out",
            clearProps: "transform",
          });
        }, overlayRef);
        const t = window.setTimeout(() => firstLinkRef.current?.focus(), 60);
        return () => {
          window.clearTimeout(t);
          ctx.revert();
          document.body.style.overflow = "";
        };
      }
      firstLinkRef.current?.focus();
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [menuOpen]);

  const handleNavClick = (e, href) => {
    setMenuOpen(false);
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
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-500 ${
          scrolled
            ? "bg-grey-950/80 backdrop-blur-xl border-b border-white/12 shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
            : "bg-gradient-to-r from-grey-980/75 via-grey-950/50 to-grey-950/40 backdrop-blur-md border-b border-white/8"
        }`}
      >
        <div className="mx-auto flex h-[68px] sm:h-[78px] max-w-[1440px] items-center justify-between px-5 sm:px-10 lg:px-14">
          {/* Left: Official Logo with clear space >= H-height & glide anchor */}
          <Link
            href="/#hero"
            onClick={(e) => handleNavClick(e, "/#hero")}
            aria-label={`${SITE.brand.fullName} — Home`}
            className="group relative flex items-center py-2.5 pr-4 focus-visible:rounded-sm"
          >
            <div
              data-header-logo
              className={`w-[116px] sm:w-[138px] ${
                introActive ? "opacity-0" : "opacity-100"
              }`}
            >
              <BrandLogo variant="full" priority className="w-full" />
            </div>
          </Link>

          {/* Right: Subtle uppercase tracked links with ✧ glyph (desktop) + Hamburger */}
          <div className="flex items-center gap-6 lg:gap-8">
            <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
              {SITE.navigation.map((item, idx) => {
                const isActiveRoute = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className={`inline-flex items-center gap-2 text-[11px] font-light uppercase tracking-[0.22em] transition-colors hover:text-white ${
                      isActiveRoute ? "text-white" : "text-grey-200"
                    }`}
                  >
                    <span>{item.label}</span>
                    {idx < SITE.navigation.length - 1 && (
                      <span aria-hidden="true" className="text-grey-400 text-[10px]">
                        ✧
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="fullscreen-menu"
              className="group inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 backdrop-blur-md transition-all hover:border-white/40 hover:bg-white/[0.09] cursor-pointer"
            >
              <span className="hidden sm:inline text-[10px] font-light uppercase tracking-[0.24em] text-grey-200 group-hover:text-white">
                {menuOpen ? "Close" : "Menu"}
              </span>
              <span className="flex flex-col items-end justify-center gap-[5px] w-5 h-3.5">
                <span
                  className={`h-[1.5px] bg-grey-50 transition-all duration-300 ${
                    menuOpen ? "w-5 rotate-45 translate-y-[3.25px]" : "w-5 group-hover:w-4"
                  }`}
                />
                <span
                  className={`h-[1.5px] bg-grey-200 transition-all duration-300 ${
                    menuOpen ? "w-5 -rotate-45 -translate-y-[3.25px]" : "w-3.5 group-hover:w-5"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Overlay Navigation */}
      <div
        id="fullscreen-menu"
        ref={overlayRef}
        role="dialog"
        aria-modal="true"
        aria-label="Full screen navigation menu"
        hidden={!menuOpen}
        className={`fixed inset-0 z-50 flex flex-col justify-between bg-grey-980/96 backdrop-blur-2xl transition-opacity duration-400 ${
          menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <WaveLayers variant="menu" />

        {/* Overlay Top Bar with Logo */}
        <div className="relative z-10 mx-auto flex h-[68px] sm:h-[78px] w-full max-w-[1440px] items-center justify-between px-5 sm:px-10 lg:px-14 border-b border-white/10">
          <div className="w-[116px] sm:w-[138px] py-2">
            <BrandLogo variant="full" className="w-full" />
          </div>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              menuBtnRef.current?.focus();
            }}
            aria-label="Close navigation menu"
            className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/[0.06] px-4 py-2 text-[11px] font-light uppercase tracking-[0.24em] text-grey-100 transition-colors hover:border-white hover:text-white cursor-pointer"
          >
            <span>Close</span>
            <span aria-hidden="true" className="text-xs">
              ✕
            </span>
          </button>
        </div>

        {/* Overlay Main Links */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-6 sm:px-12 lg:px-20 py-8">
          <nav aria-label="Full screen menu navigation" className="flex flex-col gap-3 sm:gap-4">
            {SITE.navigation.map((item, idx) => (
              <Link
                key={item.href}
                ref={idx === 0 ? firstLinkRef : undefined}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="menu-stagger-item group inline-flex items-baseline gap-4 sm:gap-6 w-fit py-1"
              >
                <span className="text-[11px] font-light tracking-[0.22em] text-grey-400">
                  {item.index} ✧
                </span>
                <span className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-tight text-grey-100 transition-all duration-300 group-hover:translate-x-2 group-hover:text-white">
                  {item.label}
                </span>
              </Link>
            ))}
          </nav>

          <div className="menu-stagger-item mt-9 sm:mt-12">
            <GlowButton
              as={Link}
              href="/#contact"
              onClick={(e) => handleNavClick(e, "/#contact")}
              className="px-8 py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-grey-50"
            >
              <span>Start a Project</span>
              <span aria-hidden="true">→</span>
            </GlowButton>
          </div>
        </div>

        {/* Overlay Footer Info */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 px-6 sm:px-12 lg:px-20 py-6 text-xs tracking-wider text-grey-300">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
            <a
              href={SITE.contact.emailHref}
              className="hover:text-white transition-colors"
            >
              {SITE.contact.email}
            </a>
            <a
              href={SITE.contact.instagramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Instagram: {SITE.contact.instagramLabel}
            </a>
          </div>
          <span className="text-grey-400 uppercase tracking-[0.18em] text-[11px]">
            {SITE.brand.location}
          </span>
        </div>
      </div>
    </>
  );
}
