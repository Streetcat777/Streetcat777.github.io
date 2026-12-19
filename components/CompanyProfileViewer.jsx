"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import { SITE } from "@/data/site";

const FALLBACK_PDF_PATH =
  "/company-profile/Ascent-Hour-Productions-Company-Profile.pdf";
const FALLBACK_PDF_NAME = "Ascent-Hour-Productions-Company-Profile.pdf";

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

function ProfileHeader({ pdfUrl, pdfFilename }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0A0A0B]/94 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:flex-nowrap sm:gap-4 sm:px-6 sm:py-3.5 lg:px-10">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-5">
          <Link
            href="/"
            aria-label="Ascent Hour Productions home"
            className="shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <BrandLogo
              variant="full"
              priority
              className="w-[68px] sm:w-[98px] lg:w-[106px]"
            />
          </Link>

          <span
            aria-hidden="true"
            className="hidden h-4 w-px shrink-0 bg-white/15 sm:block"
          />

          <Link
            href="/"
            className="inline-flex min-h-[36px] sm:min-h-[38px] items-center gap-1 rounded-full border border-white/20 bg-white/[0.04] px-2.5 sm:px-4 py-1.5 text-[9px] sm:text-[10.5px] font-light uppercase tracking-[0.09em] sm:tracking-[0.18em] text-grey-200 whitespace-nowrap transition-colors duration-200 hover:border-white/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Website</span>
          </Link>
        </div>

        <a
          href={pdfUrl}
          download={pdfFilename}
          className="inline-flex min-h-[36px] sm:min-h-[38px] shrink-0 items-center gap-1 rounded-full border border-white/30 bg-white/[0.08] px-2.5 sm:px-5 py-1.5 text-[9px] sm:text-[10.5px] font-medium uppercase tracking-[0.09em] sm:tracking-[0.2em] text-grey-100 whitespace-nowrap transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#0a0a0a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span>Download PDF</span>
          <span aria-hidden="true">↓</span>
        </a>
      </div>
    </header>
  );
}

function PdfFallbackCard({ reasonText, pdfUrl, pdfFilename }) {
  return (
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
}

const CompanyProfilePageCard = memo(function CompanyProfilePageCard({
  page,
  totalPages,
  isFirstPage,
  shouldRender,
  hasFailed,
  pdfUrl,
  pdfFilename,
  onRegisterRef,
  onImageError,
}) {
  return (
    <div
      ref={(el) => onRegisterRef(page.page, el)}
      data-page={page.page}
      style={{ aspectRatio: `${page.width || 1600} / ${page.height || 900}` }}
      className="relative w-full overflow-hidden bg-[#111113]"
    >
      {hasFailed ? (
        <PdfFallbackCard
          reasonText={`Unable to display page ${page.page}`}
          pdfUrl={pdfUrl}
          pdfFilename={pdfFilename}
        />
      ) : shouldRender ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={page.src}
            alt={`Ascent Hour Productions Company Profile — Page ${page.page} of ${totalPages}`}
            width={page.width}
            height={page.height}
            loading="eager"
            decoding={isFirstPage ? "sync" : "async"}
            fetchPriority={isFirstPage ? "high" : page.page <= 3 ? "low" : "auto"}
            onError={() => onImageError(page.page)}
            className="block h-full w-full select-none object-contain"
          />

          {Array.isArray(page.links) &&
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
                  className="absolute z-10 rounded-sm transition-colors hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85"
                />
              );
            })}
        </>
      ) : null}
    </div>
  );
});

function StartProjectFooter({ href, className = "" }) {
  return (
    <footer className={`flex justify-center text-center ${className}`}>
      <a
        href={href}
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
    </footer>
  );
}

/**
 * Seamless continuous vertical Company Profile viewer at /company-profile/:
 * - Sticky top navigation bar kept out of content overlap via normal sticky flow.
 * - All 6 landscape pages rendered vertically in native document scroll order.
 * - Pre-reserved aspect-ratio boxes eliminate CLS; IntersectionObserver progressively
 *   renders subsequent pages ahead of the viewport.
 * - Preserves embedded PDF links, native pinch-to-zoom, Download PDF, and Start a Project CTA.
 */
export default function CompanyProfileViewer({ profile }) {
  const pageRefs = useRef(new Map());

  const [renderedPages, setRenderedPages] = useState(() => new Set([1, 2, 3]));
  const [failedPages, setFailedPages] = useState(() => new Set());

  const pages = useMemo(() => profile?.pages || [], [profile]);
  const totalPages = pages.length || profile?.pageCount || 0;

  const pdfUrl = profile?.downloadUrl || FALLBACK_PDF_PATH;
  const pdfFilename = profile?.downloadFilename || FALLBACK_PDF_NAME;
  const startProjectHref = `${SITE.seo.siteUrl.replace(/\/$/, "")}/#contact`;

  const registerPageRef = useCallback((pageNum, el) => {
    if (el) {
      pageRefs.current.set(pageNum, el);
    } else {
      pageRefs.current.delete(pageNum);
    }
  }, []);

  const handleImageError = useCallback((pageNumber) => {
    setFailedPages((prev) => {
      if (prev.has(pageNumber)) return prev;
      const next = new Set(prev);
      next.add(pageNumber);
      return next;
    });
  }, []);

  useEffect(() => {
    if (!pages.length) return;

    const marginPx = Math.max(480, Math.round(window.innerHeight * 0.65));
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
          setRenderedPages((prev) => {
            if (revealed.every((p) => prev.has(p))) return prev;
            const next = new Set(prev);
            revealed.forEach((p) => next.add(p));
            return next;
          });
        }
      },
      { rootMargin: `${marginPx}px 0px` }
    );

    pageRefs.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pages]);

  if (!profile?.exists || !pages.length) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#0A0A0B] text-grey-50">
        <ProfileHeader pdfUrl={pdfUrl} pdfFilename={pdfFilename} />

        <main className="mx-auto flex w-full max-w-[960px] flex-1 items-center justify-center px-4 py-12">
          <div className="aspect-video w-full bg-[#111113]">
            <PdfFallbackCard
              reasonText="Preview unavailable — access the official PDF directly"
              pdfUrl={pdfUrl}
              pdfFilename={pdfFilename}
            />
          </div>
        </main>

        <StartProjectFooter href={startProjectHref} className="pb-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-grey-50">
      <ProfileHeader pdfUrl={pdfUrl} pdfFilename={pdfFilename} />

      <main
        aria-label="Ascent Hour Productions Company Profile"
        className="mx-auto w-full max-w-[1600px] px-2 pt-2.5 pb-8 sm:px-6 sm:pt-5 sm:pb-12 lg:px-10 lg:pt-6"
      >
        <div className="flex w-full flex-col items-center gap-2.5 sm:gap-5">
          {pages.map((page, idx) => (
            <CompanyProfilePageCard
              key={page.src}
              page={page}
              totalPages={totalPages}
              isFirstPage={idx === 0}
              shouldRender={idx === 0 || renderedPages.has(page.page)}
              hasFailed={failedPages.has(page.page)}
              pdfUrl={pdfUrl}
              pdfFilename={pdfFilename}
              onRegisterRef={registerPageRef}
              onImageError={handleImageError}
            />
          ))}
        </div>

        <StartProjectFooter href={startProjectHref} className="mt-8 sm:mt-10" />
      </main>
    </div>
  );
}
