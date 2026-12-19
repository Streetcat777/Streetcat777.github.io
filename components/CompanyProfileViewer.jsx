"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import { SITE } from "@/data/site";

const ZOOM_STEPS = [1, 1.35, 1.75];
const FALLBACK_PDF_PATH =
  "/company-profile/Ascent-Hour-Productions-Company-Profile.pdf";
const FALLBACK_PDF_NAME = "Ascent-Hour-Productions-Company-Profile.pdf";

function formatCounter(pageNum, total) {
  return `${String(pageNum).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
}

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
 * Lightweight, monochrome Company Profile deck viewer at /company-profile/:
 * - Minimal top bar with small BrandLogo, Back to Website, and Download PDF.
 * - Single-slide 16:9 presentation with preloaded, flicker-free crossfade across all 6 pages.
 * - Supports Prev/Next buttons, keyboard arrows, mobile horizontal swipe, accessible
 *   zoom + fullscreen theater mode, embedded hyperlinks, and a direct PDF fallback.
 */
export default function CompanyProfileViewer({ profile }) {
  const viewerRegionRef = useRef(null);
  const swipeRef = useRef(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadedIndices, setLoadedIndices] = useState(() => new Set([0, 1]));
  const [zoomIndex, setZoomIndex] = useState(0);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [failedPages, setFailedPages] = useState(() => new Set());

  const pages = useMemo(() => profile?.pages || [], [profile]);
  const totalPages = pages.length || profile?.pageCount || 0;
  const activePage = pages[currentIndex] || null;
  const activeZoom = ZOOM_STEPS[zoomIndex] || 1;
  const isFullscreen = isNativeFullscreen || isTheaterMode;

  const pdfUrl = profile?.downloadUrl || FALLBACK_PDF_PATH;
  const pdfFilename = profile?.downloadFilename || FALLBACK_PDF_NAME;
  const startProjectHref = `${SITE.seo.siteUrl.replace(/\/$/, "")}/#contact`;

  const goToPage = useCallback(
    (idx) => {
      if (!totalPages) return;
      const clamped = Math.max(0, Math.min(totalPages - 1, idx));
      setCurrentIndex(clamped);
      setLoadedIndices((prev) => {
        const needed = [clamped];
        if (clamped > 0) needed.push(clamped - 1);
        if (clamped + 1 < totalPages) needed.push(clamped + 1);
        if (needed.every((i) => prev.has(i))) return prev;
        const next = new Set(prev);
        needed.forEach((i) => next.add(i));
        return next;
      });
    },
    [totalPages]
  );

  const goPrev = useCallback(() => {
    goToPage(currentIndex - 1);
  }, [currentIndex, goToPage]);

  const goNext = useCallback(() => {
    goToPage(currentIndex + 1);
  }, [currentIndex, goToPage]);

  const zoomIn = useCallback(() => {
    setZoomIndex((prev) => Math.min(ZOOM_STEPS.length - 1, prev + 1));
  }, []);

  const zoomOut = useCallback(() => {
    setZoomIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const resetZoom = useCallback(() => {
    setZoomIndex(0);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {}
      setIsTheaterMode(false);
      return;
    }

    if (isTheaterMode) {
      setIsTheaterMode(false);
      return;
    }

    const el = viewerRegionRef.current;
    if (el && typeof el.requestFullscreen === "function") {
      try {
        await el.requestFullscreen();
        return;
      } catch {
        // Fallback to accessible CSS theater fullscreen (e.g. iOS Safari)
      }
    }
    setIsTheaterMode(true);
  }, [isTheaterMode]);

  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsNativeFullscreen(active);
      if (active) setIsTheaterMode(false);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Home") {
        e.preventDefault();
        goToPage(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goToPage(totalPages - 1);
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        zoomIn();
      } else if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        zoomOut();
      } else if (e.key === "0") {
        e.preventDefault();
        resetZoom();
      } else if (e.key === "Escape" && isTheaterMode) {
        setIsTheaterMode(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, goToPage, isTheaterMode, resetZoom, totalPages, zoomIn, zoomOut]);

  const handleTouchStart = (e) => {
    // Allow native pinch-to-zoom and zoomed pan without triggering slide swipe
    if (e.touches.length !== 1 || activeZoom > 1) {
      swipeRef.current = null;
      return;
    }
    const touch = e.touches[0];
    swipeRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };
  };

  const handleTouchEnd = (e) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start || e.changedTouches.length !== 1 || activeZoom > 1) return;

    const touch = e.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const elapsed = Date.now() - start.time;

    if (elapsed < 700 && Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleImageError = (pageNumber) => {
    setFailedPages((prev) => {
      if (prev.has(pageNumber)) return prev;
      const next = new Set(prev);
      next.add(pageNumber);
      return next;
    });
  };

  const renderFallbackCard = (reasonText) => (
    <div className="flex h-full w-full flex-col items-center justify-center px-6 py-10 text-center">
      <p className="text-xs uppercase tracking-[0.22em] text-grey-300">
        {reasonText}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <a
          href={pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/30 bg-white/[0.06] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-grey-100 transition-colors hover:border-white hover:bg-white hover:text-[#0a0a0a]"
        >
          <span>Open PDF Directly</span>
          <span aria-hidden="true">↗</span>
        </a>
        <a
          href={pdfUrl}
          download={pdfFilename}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-[11px] font-light uppercase tracking-[0.2em] text-grey-200 transition-colors hover:border-white/60 hover:text-white"
        >
          <span>Download PDF</span>
          <span aria-hidden="true">↓</span>
        </a>
      </div>
    </div>
  );

  if (!profile?.exists || !pages.length) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#0A0A0B] text-grey-50">
        <header className="border-b border-white/10 bg-[#0A0A0B]/95">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-8 lg:px-12">
            <div className="flex items-center gap-4 sm:gap-6">
              <Link href="/" aria-label="Ascent Hour Productions home" className="shrink-0">
                <BrandLogo variant="full" priority className="w-[88px] sm:w-[110px]" />
              </Link>
              <Link
                href="/"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-3.5 py-2 text-[10px] sm:text-[10.5px] font-light uppercase tracking-[0.18em] text-grey-200 transition-colors hover:border-white/60 hover:text-white"
              >
                <span aria-hidden="true">←</span>
                <span>Back to Website</span>
              </Link>
            </div>
            <a
              href={pdfUrl}
              download={pdfFilename}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/30 bg-white/[0.08] px-4 py-2 text-[10px] sm:text-[10.5px] font-medium uppercase tracking-[0.2em] text-grey-100 transition-colors hover:border-white hover:bg-white hover:text-[#0a0a0a]"
            >
              <span>Download PDF</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[960px] flex-1 items-center justify-center px-4 py-12">
          <div className="aspect-video w-full rounded-lg border border-white/12 bg-[#111113]">
            {renderFallbackCard("Preview unavailable — access the official PDF directly")}
          </div>
        </main>

        <footer className="pb-8 text-center">
          <a
            href={startProjectHref}
            className="group inline-flex min-h-[44px] items-center gap-1.5 text-[13px] font-normal text-[#B0B0B0] transition-colors duration-200 hover:text-white"
          >
            <span>Start a Project</span>
            <span
              aria-hidden="true"
              className="inline-block text-xs transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          </a>
        </footer>
      </div>
    );
  }

  const aspectW = activePage?.width || 1600;
  const aspectH = activePage?.height || 900;
  const fitSlideWidthExpr = `min(100%, calc(max(210px, 100dvh - 265px) * (${aspectW} / ${aspectH})))`;
  const scaledWidthExpr =
    activeZoom > 1 ? `calc(${fitSlideWidthExpr} * ${activeZoom})` : fitSlideWidthExpr;

  return (
    <div className="flex min-h-screen flex-col bg-[#0A0A0B] text-grey-50">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0A0A0B]/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 px-4 py-3 sm:px-8 sm:py-3.5 lg:px-12">
          <Link
            href="/"
            aria-label="Ascent Hour Productions home"
            className="order-1 shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <BrandLogo variant="full" priority className="w-[86px] sm:w-[108px]" />
          </Link>

          <div className="order-3 flex w-full items-center sm:order-2 sm:w-auto sm:mr-auto sm:pl-4 sm:border-l sm:border-white/15">
            <Link
              href="/"
              className="inline-flex min-h-[40px] sm:min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-3.5 sm:px-4 py-2 text-[10px] sm:text-[10.5px] font-light uppercase tracking-[0.18em] text-grey-200 transition-colors duration-200 hover:border-white/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span aria-hidden="true">←</span>
              <span>Back to Website</span>
            </Link>
          </div>

          <a
            href={pdfUrl}
            download={pdfFilename}
            className="order-2 sm:order-3 inline-flex min-h-[40px] sm:min-h-[38px] items-center gap-1.5 rounded-full border border-white/30 bg-white/[0.08] px-3.5 sm:px-5 py-2 text-[10px] sm:text-[10.5px] font-medium uppercase tracking-[0.2em] text-grey-100 transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#0a0a0a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>Download PDF</span>
            <span aria-hidden="true">↓</span>
          </a>
        </div>
      </header>

      {/* Main Viewer Region (also target for Fullscreen / Theater Mode) */}
      <div
        ref={viewerRegionRef}
        className={
          isTheaterMode
            ? "fixed inset-0 z-50 flex flex-col justify-between bg-[#0A0A0B] p-3 sm:p-6 overflow-y-auto"
            : isNativeFullscreen
            ? "flex h-screen w-screen flex-col justify-between bg-[#0A0A0B] p-4 sm:p-8 overflow-y-auto"
            : "flex flex-1 flex-col justify-center px-3 py-4 sm:px-8 sm:py-5 lg:px-12"
        }
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center">
          {/* Landscape Slide Frame (horizontal scroll only when intentionally zoomed > 100%) */}
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={`w-full ${
              activeZoom > 1 ? "overflow-x-auto pb-2" : "overflow-x-hidden"
            }`}
          >
            <div
              role="region"
              aria-roledescription="carousel"
              aria-label={`Ascent Hour Productions Company Profile, page ${currentIndex + 1} of ${totalPages}`}
              style={{
                width: isFullscreen && activeZoom === 1 ? "min(100%, calc((100dvh - 130px) * 16 / 9))" : scaledWidthExpr,
                aspectRatio: `${aspectW} / ${aspectH}`,
              }}
              className={`relative mx-auto overflow-hidden rounded-lg border border-white/12 bg-[#111113] shadow-[0_24px_70px_rgba(0,0,0,0.8)] ${
                activeZoom > 1 ? "max-w-none shrink-0" : ""
              }`}
            >
              {pages.map((page, idx) => {
                const isActive = idx === currentIndex;
                const hasFailed = failedPages.has(page.page);
                const shouldMount = loadedIndices.has(idx);
                return (
                  <div
                    key={page.src}
                    data-slide-page={page.page}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 transition-opacity duration-300 ease-out motion-reduce:transition-none ${
                      isActive
                        ? "z-10 opacity-100 pointer-events-auto"
                        : "z-0 opacity-0 pointer-events-none"
                    }`}
                  >
                    {hasFailed ? (
                      renderFallbackCard(`Unable to display page ${page.page}`)
                    ) : shouldMount ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={page.src}
                          alt={`Ascent Hour Productions Company Profile — Page ${page.page} of ${totalPages}`}
                          width={page.width}
                          height={page.height}
                          loading="eager"
                          decoding="sync"
                          fetchPriority={idx === 0 ? "high" : "low"}
                          onError={() => handleImageError(page.page)}
                          className="block h-full w-full select-none object-contain"
                        />

                        {isActive &&
                          Array.isArray(page.links) &&
                          page.links.map((link) => {
                            const resolved = normalizePageLink(link.uri);
                            return (
                              <a
                                key={`${page.page}-${link.uri}-${link.leftPct}-${link.topPct}`}
                                href={resolved.href}
                                target={resolved.isExternal ? "_blank" : undefined}
                                rel={resolved.isExternal ? "noopener noreferrer" : undefined}
                                aria-label={`Open ${link.uri}`}
                                title={link.uri}
                                style={{
                                  left: `${link.leftPct}%`,
                                  top: `${link.topPct}%`,
                                  width: `${link.widthPct}%`,
                                  height: `${link.heightPct}%`,
                                }}
                                className="absolute z-20 rounded-sm transition-colors hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85"
                              />
                            );
                          })}
                      </>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Minimal Monochrome Controls Bar */}
          <div
            style={{
              width: isFullscreen
                ? `min(100%, calc((100dvh - 130px) * (${aspectW} / ${aspectH})))`
                : fitSlideWidthExpr,
            }}
            className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center sm:justify-between gap-3"
          >
            {/* Page Navigation + Minimal 01 / 06 Counter */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={goPrev}
                disabled={currentIndex === 0}
                aria-label="Previous page"
                className="inline-flex h-11 min-w-[44px] items-center justify-center rounded-full border border-white/20 bg-white/[0.04] px-3.5 text-xs font-light uppercase tracking-[0.16em] text-grey-200 transition-colors duration-200 hover:border-white/60 hover:text-white disabled:pointer-events-none disabled:opacity-35 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span aria-hidden="true">←</span>
                <span className="ml-1.5 hidden sm:inline">Prev</span>
              </button>

              <span
                aria-live="polite"
                className="min-w-[74px] text-center text-xs font-light tracking-[0.22em] text-grey-200 tabular-nums"
              >
                {formatCounter(currentIndex + 1, totalPages)}
              </span>

              <button
                type="button"
                onClick={goNext}
                disabled={currentIndex >= totalPages - 1}
                aria-label="Next page"
                className="inline-flex h-11 min-w-[44px] items-center justify-center rounded-full border border-white/20 bg-white/[0.04] px-3.5 text-xs font-light uppercase tracking-[0.16em] text-grey-200 transition-colors duration-200 hover:border-white/60 hover:text-white disabled:pointer-events-none disabled:opacity-35 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span className="mr-1.5 hidden sm:inline">Next</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>

            {/* Subtle Page Indicator Dots */}
            <nav
              aria-label="Select profile page"
              className="hidden md:flex items-center gap-1.5"
            >
              {pages.map((p, idx) => {
                const isSelected = idx === currentIndex;
                return (
                  <button
                    key={p.page}
                    type="button"
                    aria-current={isSelected ? "page" : undefined}
                    aria-label={`Go to page ${String(p.page).padStart(2, "0")}`}
                    onClick={() => goToPage(idx)}
                    className="group flex h-8 w-5 items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                        isSelected
                          ? "w-5 bg-white"
                          : "w-1.5 bg-white/30 group-hover:bg-white/65"
                      }`}
                    />
                  </button>
                );
              })}
            </nav>

            {/* Accessible Zoom & Fullscreen Controls */}
            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Zoom controls"
                className="inline-flex items-center rounded-full border border-white/20 bg-white/[0.04]"
              >
                <button
                  type="button"
                  onClick={zoomOut}
                  disabled={zoomIndex === 0}
                  aria-label="Zoom out"
                  className="inline-flex h-11 w-10 items-center justify-center rounded-l-full text-sm text-grey-200 transition-colors hover:text-white disabled:pointer-events-none disabled:opacity-35 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={resetZoom}
                  disabled={zoomIndex === 0}
                  aria-label={`Current zoom ${Math.round(activeZoom * 100)}%, reset to fit`}
                  className="inline-flex h-11 min-w-[54px] items-center justify-center px-1.5 text-[10.5px] font-light tracking-[0.14em] text-grey-200 tabular-nums transition-colors hover:text-white disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {Math.round(activeZoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={zoomIn}
                  disabled={zoomIndex >= ZOOM_STEPS.length - 1}
                  aria-label="Zoom in"
                  className="inline-flex h-11 w-10 items-center justify-center rounded-r-full text-sm text-grey-200 transition-colors hover:text-white disabled:pointer-events-none disabled:opacity-35 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-pressed={isFullscreen}
                aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-3.5 text-[10px] sm:text-[10.5px] font-light uppercase tracking-[0.18em] text-grey-200 transition-colors duration-200 hover:border-white/60 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <svg
                  className="h-3.5 w-3.5 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {isFullscreen ? (
                    <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                  ) : (
                    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                  )}
                </svg>
                <span className="hidden sm:inline">
                  {isFullscreen ? "Exit" : "Fullscreen"}
                </span>
              </button>
            </div>
          </div>

          {!isFullscreen && (
            <div className="mt-4 sm:mt-5 flex justify-center text-center">
              <a
                href={startProjectHref}
                className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-[13px] sm:text-[13.5px] font-normal text-[#B0B0B0] transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Start a Project</span>
                <span
                  aria-hidden="true"
                  className="inline-block text-xs text-[#737373] transition-[color,transform] duration-200 motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                >
                  ↗
                </span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
