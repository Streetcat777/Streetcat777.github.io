"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

function normalizePageLink(uri) {
  if (typeof uri !== "string") return { href: "#", isExternal: false };
  const trimmed = uri.trim();
  const siteMatch = trimmed.match(/^https?:\/\/(?:www\.)?ascenthour\.in(\/.*)?$/i);
  if (siteMatch) {
    return {
      href: siteMatch[1] || "/",
      isExternal: false,
    };
  }
  return {
    href: trimmed,
    isExternal: /^https?:\/\//i.test(trimmed),
  };
}

/**
 * Full-page vertical Company Profile viewer rendered at /company-profile/:
 * - Zero iframe / embed dependency; displays crisp 1600px monochrome WebP slides.
 * - Sticky top bar: "Back to Site", "Company Profile", live counter ("1 / 6"),
 *   section quick-jump pills, "Zoom 100%" / "Fit Page", and "Download PDF".
 * - Preserves clickable contact & social links embedded in the official PDF.
 */
export default function CompanyProfileViewer({ profile }) {
  const headerRef = useRef(null);
  const pageRefs = useRef([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [isZoomed100, setIsZoomed100] = useState(false);
  const [loadedPages, setLoadedPages] = useState(() => new Set([1, 2, 3]));
  const [headerHeight, setHeaderHeight] = useState(72);

  const pages = useMemo(() => profile?.pages || [], [profile]);
  const sections = useMemo(() => profile?.sections || [], [profile]);
  const totalPages = pages.length || profile?.pageCount || 0;

  const activeSectionId = useMemo(() => {
    if (!sections.length) return null;
    let active = null;
    for (const sec of sections) {
      if (currentPage >= sec.startPage) {
        active = sec.id;
      }
    }
    return active;
  }, [sections, currentPage]);

  useEffect(() => {
    const hdr = headerRef.current;
    if (!hdr) return;
    const syncHeight = () => {
      setHeaderHeight(Math.ceil(hdr.getBoundingClientRect().height) + 16);
    };
    syncHeight();
    const ro = new ResizeObserver(syncHeight);
    ro.observe(hdr);
    return () => ro.disconnect();
  }, []);

  const syncCurrentPage = useCallback(() => {
    if (!pages.length) return;
    const targetY = Math.min(window.innerHeight * 0.42, headerHeight + 220);

    let closestIdx = 0;
    let closestDist = Infinity;

    pageRefs.current.forEach((el, idx) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const dist = Math.abs(center - targetY);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });

    const pageNum = closestIdx + 1;
    setCurrentPage(pageNum);
    setLoadedPages((prev) => {
      if (
        prev.has(pageNum) &&
        (pageNum <= 1 || prev.has(pageNum - 1)) &&
        (pageNum >= pages.length || prev.has(pageNum + 1))
      ) {
        return prev;
      }
      const next = new Set(prev);
      if (pageNum > 1) next.add(pageNum - 1);
      next.add(pageNum);
      if (pageNum < pages.length) next.add(pageNum + 1);
      return next;
    });
  }, [headerHeight, pages.length]);

  useEffect(() => {
    if (!pages.length) return;
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        syncCurrentPage();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [pages.length, syncCurrentPage]);

  useEffect(() => {
    if (!pages.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const revealed = [];
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const pNum = Number(entry.target.getAttribute("data-page"));
            if (pNum) revealed.push(pNum);
            observer.unobserve(entry.target);
          }
        });
        if (revealed.length) {
          setLoadedPages((prev) => {
            const next = new Set(prev);
            revealed.forEach((p) => {
              next.add(p);
              if (p + 1 <= pages.length) next.add(p + 1);
            });
            return next;
          });
        }
      },
      { rootMargin: "900px 0px", threshold: 0.01 }
    );

    pageRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pages.length]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const smallStep = Math.round(window.innerHeight * 0.22);
      const pageStep = Math.round(window.innerHeight * 0.85);

      if (e.key === "ArrowDown") {
        e.preventDefault();
        window.scrollBy({ top: smallStep, behavior: "smooth" });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        window.scrollBy({ top: -smallStep, behavior: "smooth" });
      } else if (e.key === "PageDown") {
        e.preventDefault();
        window.scrollBy({ top: pageStep, behavior: "smooth" });
      } else if (e.key === "PageUp") {
        e.preventDefault();
        window.scrollBy({ top: -pageStep, behavior: "smooth" });
      } else if (e.key === "Home") {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (e.key === "End") {
        e.preventDefault();
        window.scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: "smooth",
        });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const scrollToSectionPage = (startPage) => {
    const idx = Math.max(0, startPage - 1);
    setLoadedPages((prev) => {
      const next = new Set(prev);
      next.add(startPage);
      if (startPage + 1 <= totalPages) next.add(startPage + 1);
      return next;
    });
    const targetEl = pageRefs.current[idx];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (!profile?.exists || !pages.length) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A0A0B] px-6 text-center text-grey-100">
        <p className="font-display text-3xl sm:text-4xl text-grey-50">
          Company Profile Unavailable
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/[0.06] px-5 py-2.5 text-[11px] font-light uppercase tracking-[0.22em] text-grey-100 transition-colors hover:border-white hover:bg-white/[0.14]"
        >
          <span aria-hidden="true">←</span>
          <span>Back to Site</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-grey-50">
      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0B]/92 backdrop-blur-xl"
      >
        <div className="mx-auto flex max-w-[1620px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8 sm:py-3.5">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-3 py-1.5 text-[10px] font-light uppercase tracking-[0.2em] text-grey-200 transition-colors hover:border-white/55 hover:text-white"
            >
              <span aria-hidden="true">←</span>
              <span>Back to Site</span>
            </Link>

            <h1 className="font-display text-lg sm:text-2xl font-normal text-grey-50 truncate">
              {profile.title}
            </h1>

            <span
              aria-live="polite"
              className="shrink-0 rounded-full border border-white/20 bg-white/[0.05] px-3 py-1 text-[10px] sm:text-xs font-light tracking-[0.18em] text-grey-200 tabular-nums"
            >
              {currentPage} / {totalPages}
            </span>
          </div>

          {sections.length > 0 && (
            <nav
              aria-label="Company Profile sections"
              className="order-3 xl:order-2 flex w-full xl:w-auto items-center justify-start sm:justify-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {sections.map((sec) => {
                const isActive = activeSectionId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSectionPage(sec.startPage)}
                    aria-current={isActive ? "true" : undefined}
                    className={`shrink-0 rounded-full border px-3 sm:px-3.5 py-1.5 text-[10px] font-light uppercase tracking-[0.2em] transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "border-white/75 bg-white/15 text-white shadow-[0_0_16px_rgba(255,255,255,0.14)]"
                        : "border-white/15 bg-white/[0.03] text-grey-300 hover:border-white/45 hover:text-white"
                    }`}
                  >
                    {sec.label}
                  </button>
                );
              })}
            </nav>
          )}

          <div className="order-2 xl:order-3 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsZoomed100((prev) => !prev)}
              aria-pressed={isZoomed100}
              className="hidden sm:inline-flex items-center rounded-full border border-white/20 bg-white/[0.04] px-3.5 py-1.5 text-[10px] font-light uppercase tracking-[0.2em] text-grey-200 transition-colors hover:border-white/55 hover:text-white cursor-pointer"
            >
              {isZoomed100 ? "Fit Page" : "Zoom 100%"}
            </button>

            <a
              href={profile.downloadUrl}
              download={profile.downloadFilename}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/[0.08] px-3.5 sm:px-4 py-1.5 text-[10px] sm:text-[10.5px] font-medium uppercase tracking-[0.2em] text-grey-100 transition-colors hover:border-white hover:bg-white/[0.16] hover:text-white"
            >
              <span>Download PDF</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      </header>

      <main
        style={{ "--viewer-header-h": `${headerHeight}px` }}
        className={`w-full px-3 py-4 sm:px-8 sm:py-6 ${
          isZoomed100 ? "overflow-x-auto" : "overflow-x-hidden"
        }`}
      >
        <div
          className={`mx-auto flex flex-col items-center gap-5 sm:gap-7 ${
            isZoomed100 ? "w-max min-w-full" : "w-full"
          }`}
        >
          {pages.map((page, idx) => {
            const shouldRenderImg = loadedPages.has(page.page) || idx < 3;
            const fitWidthExpr = `min(100%, calc((100dvh - var(--viewer-header-h, 72px) - 24px) * (${page.width} / ${page.height})))`;
            return (
              <div
                key={page.src}
                data-page={page.page}
                ref={(el) => {
                  pageRefs.current[idx] = el;
                }}
                style={{
                  scrollMarginTop: `${headerHeight}px`,
                  width: isZoomed100 ? `${page.width}px` : fitWidthExpr,
                  aspectRatio: `${page.width} / ${page.height}`,
                }}
                className={`group relative overflow-hidden rounded-lg border border-white/12 bg-[#111113] shadow-[0_24px_70px_rgba(0,0,0,0.82)] ${
                  isZoomed100 ? "max-w-none shrink-0" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => setIsZoomed100((prev) => !prev)}
                  aria-label={
                    isZoomed100
                      ? `Fit Company Profile page ${page.page} to screen`
                      : `Zoom in Company Profile page ${page.page} to 100%`
                  }
                  className={`block h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                    isZoomed100 ? "cursor-zoom-out" : "cursor-zoom-in"
                  }`}
                >
                  {shouldRenderImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={page.src}
                      alt={`Ascent Hour Productions Company Profile — Page ${page.page} of ${totalPages}`}
                      width={page.width}
                      height={page.height}
                      loading="eager"
                      decoding="async"
                      className="block h-full w-full object-contain select-none"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#111113] text-[10px] uppercase tracking-[0.24em] text-grey-500">
                      Loading page {page.page}…
                    </div>
                  )}

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 right-3 rounded-full border border-white/25 bg-black/75 px-2.5 py-1 text-[9.5px] font-light uppercase tracking-[0.18em] text-grey-100 opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    {isZoomed100 ? "Fit Page" : `Page ${page.page} · 100%`}
                  </span>
                </button>

                {Array.isArray(page.links) &&
                  page.links.map((link) => {
                    const resolved = normalizePageLink(link.uri);
                    return (
                      <a
                        key={`${page.page}-${link.uri}-${link.leftPct}-${link.topPct}`}
                        href={resolved.href}
                        target={resolved.isExternal ? "_blank" : undefined}
                        rel={resolved.isExternal ? "noopener noreferrer" : undefined}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Open ${link.uri}`}
                        title={link.uri}
                        style={{
                          left: `${link.leftPct}%`,
                          top: `${link.topPct}%`,
                          width: `${link.widthPct}%`,
                          height: `${link.heightPct}%`,
                        }}
                        className="absolute z-20 rounded-sm transition-colors hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                      />
                    );
                  })}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
