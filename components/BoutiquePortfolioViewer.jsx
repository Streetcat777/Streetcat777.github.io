"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { BOUTIQUE_DATA } from "@/data/boutique";

/**
 * Full-page vertical PDF scroll viewer rendered at /boutique/portfolio:
 * - Zero iframe / embed elements; displays high-resolution WebP page images.
 * - Sticky top bar: "Boutique Portfolio", live scroll counter ("3 / 10"),
 *   auto-detected Collection tabs,
 *   Download PDF button, and "Back to site" link to /#boutique.
 * - First 3 pages load immediately; subsequent pages lazy-load near viewport.
 * - Click any page to toggle fit-width <-> 100% zoom; ArrowUp/Down & PageUp/Down scroll.
 */
export default function BoutiquePortfolioViewer({ pdf }) {
  const headerRef = useRef(null);
  const pageRefs = useRef([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [isZoomed100, setIsZoomed100] = useState(false);
  const [loadedPages, setLoadedPages] = useState(() => new Set([1, 2, 3]));
  const [headerHeight, setHeaderHeight] = useState(72);

  const pages = useMemo(() => pdf?.pages || [], [pdf]);
  const collections = useMemo(() => pdf?.collections || [], [pdf]);
  const totalPages = pages.length || pdf?.pageCount || 0;

  // Determine which collection is currently active while scrolling
  const activeCollectionId = useMemo(() => {
    if (!collections.length) return null;
    let active = null;
    for (const col of collections) {
      if (currentPage >= col.startPage) {
        active = col.id;
      }
    }
    return active;
  }, [collections, currentPage]);

  // Measure sticky top bar height so anchor jumps land cleanly below it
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

  // Track visible page counter continuously during window scroll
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

  // Lazy-load pages incrementally as they approach the viewport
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

  // Keyboard scroll support (ArrowUp/ArrowDown/PageUp/PageDown/Home/End)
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

  const scrollToCollectionPage = (startPage) => {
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

  if (!pdf?.exists || !pages.length) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A0A0B] px-6 text-center text-grey-100">
        <p className="font-display text-3xl sm:text-4xl text-grey-50">
          {BOUTIQUE_DATA.imagesCard.comingSoonText}
        </p>
        <Link
          href="/#boutique"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/[0.06] px-5 py-2.5 text-[11px] font-light uppercase tracking-[0.22em] text-grey-100 transition-colors hover:border-white hover:bg-white/[0.14]"
        >
          <span aria-hidden="true">←</span>
          <span>{BOUTIQUE_DATA.imagesCard.backToSiteLabel}</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-grey-50">
      {/* Sticky Viewer Top Bar */}
      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0B]/92 backdrop-blur-xl"
      >
        <div className="mx-auto flex max-w-[1620px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8 sm:py-3.5">
          {/* Left: Back to Site, Title, Page Counter */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 min-w-0">
            <Link
              href="/#boutique"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-3 py-1.5 text-[10px] font-light uppercase tracking-[0.2em] text-grey-200 transition-colors hover:border-white/55 hover:text-white"
            >
              <span aria-hidden="true">←</span>
              <span>{BOUTIQUE_DATA.imagesCard.backToSiteLabel}</span>
            </Link>

            <h1 className="font-display text-lg sm:text-2xl font-normal text-grey-50 truncate">
              {BOUTIQUE_DATA.imagesCard.modalTitle}
            </h1>

            <span
              aria-live="polite"
              className="shrink-0 rounded-full border border-white/20 bg-white/[0.05] px-3 py-1 text-[10px] sm:text-xs font-light tracking-[0.18em] text-grey-200 tabular-nums"
            >
              {currentPage} / {totalPages}
            </span>
          </div>

          {/* Center: Auto-detected Collection Navigation Tabs */}
          {collections.length > 0 && (
            <nav
              aria-label="Portfolio collections"
              className="order-3 lg:order-2 flex w-full lg:w-auto items-center justify-start sm:justify-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0"
            >
              {collections.map((col) => {
                const isActive = activeCollectionId === col.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => scrollToCollectionPage(col.startPage)}
                    aria-current={isActive ? "true" : undefined}
                    className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[10px] font-light uppercase tracking-[0.22em] transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "border-white/75 bg-white/15 text-white shadow-[0_0_16px_rgba(255,255,255,0.14)]"
                        : "border-white/15 bg-white/[0.03] text-grey-300 hover:border-white/45 hover:text-white"
                    }`}
                  >
                    {col.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right: Zoom Toggle & Download PDF */}
          <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsZoomed100((prev) => !prev)}
              aria-pressed={isZoomed100}
              className="hidden sm:inline-flex items-center rounded-full border border-white/20 bg-white/[0.04] px-3.5 py-1.5 text-[10px] font-light uppercase tracking-[0.2em] text-grey-200 transition-colors hover:border-white/55 hover:text-white cursor-pointer"
            >
              {isZoomed100 ? "Fit Page" : "Zoom 100%"}
            </button>

            <a
              href={pdf.downloadUrl}
              download={pdf.downloadFilename || pdf.filename}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/[0.08] px-3.5 sm:px-4 py-1.5 text-[10px] sm:text-[10.5px] font-medium uppercase tracking-[0.2em] text-grey-100 transition-colors hover:border-white hover:bg-white/[0.16] hover:text-white"
            >
              <span>{BOUTIQUE_DATA.imagesCard.downloadLabel}</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      </header>

      {/* Full Vertical Page Stack */}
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
                      ? `Fit Boutique Portfolio page ${page.page} to screen`
                      : `Zoom in Boutique Portfolio page ${page.page} to 100%`
                  }
                  className={`block h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                    isZoomed100 ? "cursor-zoom-out" : "cursor-zoom-in"
                  }`}
                >
                  {shouldRenderImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={page.src}
                      alt={`${BOUTIQUE_DATA.imagesCard.modalTitle} — Page ${page.page} of ${totalPages}`}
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
                    const isExternal = /^https?:\/\//i.test(link.uri);
                    return (
                      <a
                        key={`${page.page}-${link.uri}-${link.leftPct}-${link.topPct}`}
                        href={link.uri}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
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
