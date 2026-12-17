"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  BG_SCROLL_DIRECTION,
  BOUTIQUE_DATA,
  OPEN_IN_NEW_TAB,
} from "@/data/boutique";
import ReelCardStack from "@/components/ReelCardStack";
import BoutiqueVideoModal from "@/components/BoutiqueVideoModal";
import SectionFooter from "@/components/SectionFooter";
import { useIntro } from "@/components/IntroContext";

const BG_SCROLL_SPEED_PX_PER_SEC = 24; // ~20-30 px/sec continuous vertical drift

/**
 * Formats video metadata duration in seconds into MM:SS.
 */
function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * Boutique Works Section (#boutique):
 * - Deep-black (#0A0A0B) editorial section placed between #g-rigs and #about.
 * - Background: Heavily blurred, low-opacity 600px PDF pages stacked vertically
 *   into a seamless looping vertical strip scrolling continuously while visible.
 * - Left (Desktop): Portrait Portfolio card (/thumbnail cover first, else PDF page 1)
 *   showing "IMAGES · LOOKBOOK", "Boutique Portfolio", dynamic PDF page count,
 *   and "VIEW PORTFOLIO" opening /boutique/portfolio in a new tab.
 * - Right (Desktop): ~25% enlarged stacked 9:16 video reel deck reusing
 *   ReelCardStack, pagination pills/arrows, and a single small-caps #9A9A9D title
 *   under the pills synced to the active reel.
 */
export default function BoutiqueShowcase({ videos = [], pdf = null }) {
  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const bodyRef = useRef(null);
  const bgHalfStripRef = useRef(null);
  const revealedRef = useRef(false);

  const { introDone } = useIntro();
  const [inView, setInView] = useState(false);
  const [nearView, setNearView] = useState(false);
  const [coverWarm, setCoverWarm] = useState(false);
  const [tabVisible, setTabVisible] = useState(
    () => typeof document === "undefined" || document.visibilityState === "visible"
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [durations, setDurations] = useState({});
  const [selectedVideoModal, setSelectedVideoModal] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [bgScrollDurationSec, setBgScrollDurationSec] = useState(320);

  const hasPdf = Boolean(pdf?.exists && pdf?.pages?.length);
  const bgPages = useMemo(() => (hasPdf ? pdf.bgPages || [] : []), [hasPdf, pdf]);
  const safeActiveIdx =
    videos.length > 0 ? Math.min(activeIndex, videos.length - 1) : 0;
  const activeVideo = videos[safeActiveIdx] || null;

  const deckItems = useMemo(
    () =>
      videos.map((video) => ({
        src: video.src,
        poster: video.poster || null,
        number: video.number,
        label: video.title,
        badge: "BOUTIQUE",
        raw: video,
      })),
    [videos]
  );

  // Track prefers-reduced-motion & document visibility
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mq.matches);
    const syncVisibility = () =>
      setTabVisible(document.visibilityState === "visible");

    syncMotion();
    syncVisibility();

    mq.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      mq.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  // Track section viewport intersection to pause offscreen deck & BG scroll,
  // and defer blurred PDF strip + reel preloading until within 250px of viewport.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.04 }
    );
    const warmObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearView(true);
          warmObserver.disconnect();
        }
      },
      { rootMargin: "250px 0px", threshold: 0.01 }
    );
    const coverObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCoverWarm(true);
          coverObserver.disconnect();
        }
      },
      { rootMargin: "900px 0px", threshold: 0.01 }
    );
    observer.observe(el);
    warmObserver.observe(el);
    coverObserver.observe(el);
    return () => {
      observer.disconnect();
      warmObserver.disconnect();
      coverObserver.disconnect();
    };
  }, []);

  // Compute exact CSS animation duration from one half-strip height for constant ~24px/s pace
  useEffect(() => {
    if (!nearView) return;
    const halfEl = bgHalfStripRef.current;
    if (!halfEl || !bgPages.length) return;

    const updateDuration = () => {
      const h = halfEl.getBoundingClientRect().height;
      if (h > 100) {
        setBgScrollDurationSec(
          Math.max(40, Math.round(h / BG_SCROLL_SPEED_PX_PER_SEC))
        );
      }
    };

    updateDuration();
    const ro = new ResizeObserver(updateDuration);
    ro.observe(halfEl);
    return () => ro.disconnect();
  }, [bgPages.length, nearView]);

  // 2s cinematic film-title fade & slow letter-spacing settle on view
  useEffect(() => {
    if (!introDone) return;
    const sectionEl = sectionRef.current;
    const titleEl = titleRef.current;
    const bodyEl = bodyRef.current;
    if (!sectionEl || !titleEl) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || revealedRef.current) {
      gsap.set(titleEl, { opacity: 1, clearProps: "letterSpacing,transform" });
      if (bodyEl) gsap.set(bodyEl.children, { opacity: 1, clearProps: "transform" });
      return;
    }

    gsap.set(titleEl, { opacity: 0, letterSpacing: "0.09em", y: 12 });
    if (bodyEl) gsap.set(bodyEl.children, { opacity: 0, y: 14 });

    let ctx;
    const playReveal = () => {
      if (revealedRef.current) return;
      revealedRef.current = true;
      ctx = gsap.context(() => {
        gsap.to(titleEl, {
          opacity: 1,
          letterSpacing: "-0.025em",
          y: 0,
          duration: 2.0,
          ease: "power2.out",
          clearProps: "letterSpacing,transform",
        });

        if (bodyEl) {
          gsap.to(bodyEl.children, {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.12,
            delay: 0.22,
            ease: "power3.out",
            clearProps: "opacity,transform",
          });
        }
      }, sectionRef);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          playReveal();
          observer.disconnect();
        }
      },
      { threshold: 0.04 }
    );
    observer.observe(sectionEl);

    return () => {
      observer.disconnect();
      if (!revealedRef.current) {
        ctx?.revert();
      }
    };
  }, [introDone]);

  const handleVideoDuration = useCallback((idx, seconds) => {
    const formatted = formatDuration(seconds);
    if (!formatted) return;
    setDurations((prev) =>
      prev[idx] === formatted ? prev : { ...prev, [idx]: formatted }
    );
  }, []);

  const openVideoLightbox = useCallback(
    (videoObj, idx) => {
      const target = videoObj?.raw || videoObj;
      if (!target) return;
      setSelectedVideoModal({
        id: `boutique-video-${idx}`,
        number: target.number,
        title: target.title,
        series: target.series || null,
        description: target.description || null,
        duration: durations[idx] || null,
        filmVideo: target.src,
      });
    },
    [durations]
  );

  const coverSrc = hasPdf ? pdf.cardCover || pdf.cover : null;
  const coverWidth = hasPdf ? pdf.cardCoverWidth || 1000 : 1000;
  const coverHeight = hasPdf ? pdf.cardCoverHeight || 1500 : 1500;
  const coverIsLandscape = hasPdf && coverWidth > coverHeight * 1.05;
  const bgPaused = !inView || !tabVisible || reducedMotion;

  const imagesCardContent = (
    <div className="relative aspect-[3/4] w-full max-w-[400px] mx-auto lg:mx-0 overflow-hidden rounded-xl border border-white/20 bg-[#0d0d0f] shadow-[0_28px_80px_rgba(0,0,0,0.82)] transition-all duration-500 ease-out group-hover:-translate-y-1.5 group-hover:border-white/55">
      {hasPdf && coverSrc && coverWarm ? (
        coverIsLandscape ? (
          <>
            {/* Soft ambient fill when using uncropped landscape Page 1 cover */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverSrc}
              alt=""
              aria-hidden="true"
              decoding="async"
              className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-25 blur-2xl"
            />
            <div className="relative z-10 flex h-full w-full items-center justify-center p-5 sm:p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverSrc}
                alt="Boutique Portfolio lookbook cover"
                width={coverWidth}
                height={coverHeight}
                decoding="async"
                className="max-h-full w-full rounded-sm border border-white/15 object-contain shadow-[0_20px_50px_rgba(0,0,0,0.85)] transition-[filter,transform] duration-500 ease-out group-hover:brightness-110 group-hover:scale-[1.015]"
              />
            </div>
          </>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverSrc}
            alt="Boutique Portfolio lookbook cover"
            width={coverWidth}
            height={coverHeight}
            decoding="async"
            className="h-full w-full object-cover transition-[filter,transform] duration-500 ease-out group-hover:brightness-110 group-hover:scale-[1.015]"
          />
        )
      ) : hasPdf && coverSrc ? (
        <div className="h-full w-full bg-[#0d0d0f]" />
      ) : (
        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#1b1b1d] via-[#101012] to-[#080809] px-6 text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(65%_55%_at_50%_40%,rgba(255,255,255,0.08),transparent_70%)]"
          />
          <span
            aria-hidden="true"
            className="mb-3 text-xs tracking-[0.35em] text-grey-500"
          >
            ✧
          </span>
          <p className="relative z-10 font-display text-2xl sm:text-3xl font-normal text-grey-200">
            {BOUTIQUE_DATA.imagesCard.comingSoonText}
          </p>
        </div>
      )}

      {/* Subtle top & bottom gradient scrims keeping text razor sharp over imagery */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-black/80 via-black/30 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-48 bg-gradient-to-t from-black/92 via-black/58 to-transparent"
      />

      {/* Top-Left Eyebrow Label */}
      <div className="pointer-events-none absolute inset-x-5 top-5 z-20 flex items-center justify-between gap-2">
        <span className="text-[10px] font-light uppercase tracking-[0.24em] text-grey-200">
          {BOUTIQUE_DATA.imagesCard.label}
        </span>
      </div>

      {/* Bottom Title, Page Count & VIEW PORTFOLIO Button */}
      <div className="pointer-events-none absolute inset-x-5 bottom-5 z-20 flex flex-col items-start gap-2.5">
        {hasPdf && (
          <div>
            <h3 className="font-display text-2xl sm:text-[1.75rem] font-normal leading-tight text-grey-50">
              {BOUTIQUE_DATA.imagesCard.cardTitle}
            </h3>
            <p className="mt-1 text-[10px] font-light uppercase tracking-[0.22em] text-grey-300">
              {pdf.pageCount} {pdf.pageCount === 1 ? "Page" : "Pages"} · Lookbook
            </p>
          </div>
        )}

        {hasPdf ? (
          <span className="inline-flex items-center gap-2.5 rounded-full border border-white/45 bg-white/[0.08] px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.22em] text-grey-50 backdrop-blur-md transition-all duration-300 group-hover:border-white group-hover:bg-white/[0.18] group-hover:text-white">
            <span>{BOUTIQUE_DATA.imagesCard.buttonText}</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-0.5"
            >
              →
            </span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-4 py-2 text-[10px] font-light uppercase tracking-[0.22em] text-grey-500">
            <span>{BOUTIQUE_DATA.imagesCard.buttonText}</span>
          </span>
        )}
      </div>
    </div>
  );

  return (
    <section
      id="boutique"
      ref={sectionRef}
      aria-label="Fashion & Lifestyle — Fashion Editorials & Commercials"
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#0A0A0B] pt-24 pb-20 sm:pt-28 sm:pb-24 lg:pt-24 lg:pb-24"
    >
      {/* BACKGROUND LAYER: Blurred Slowly Scrolling Vertical Strip of PDF Pages */}
      {nearView && bgPages.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
        >
          <div
            className="mx-auto w-[92%] sm:w-[86%] max-w-[1240px] opacity-[0.34] will-change-transform"
            style={{
              filter: "blur(21px)",
              transform: "scale(1.06)",
            }}
          >
            <div
              className="boutique-bg-track flex flex-col will-change-transform"
              style={{
                animationName: reducedMotion ? "none" : "boutique-pdf-scroll",
                animationDuration: `${bgScrollDurationSec}s`,
                animationTimingFunction: "linear",
                animationIterationCount: "infinite",
                animationDirection:
                  BG_SCROLL_DIRECTION === "down" ? "reverse" : "normal",
                animationPlayState: bgPaused ? "paused" : "running",
              }}
            >
              {/* Strip Pass 1 */}
              <div
                ref={bgHalfStripRef}
                className="flex flex-col gap-5 pb-5 sm:gap-7 sm:pb-7"
              >
                {bgPages.map((p) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={`bg-a-${p.page}`}
                    src={p.src}
                    alt=""
                    width={p.width}
                    height={p.height}
                    decoding="async"
                    className="block h-auto w-full rounded-sm opacity-95"
                  />
                ))}
              </div>

              {/* Duplicated Strip Pass 2 for Seamless Infinite Wrap */}
              <div
                aria-hidden="true"
                className="flex flex-col gap-5 pb-5 sm:gap-7 sm:pb-7"
              >
                {bgPages.map((p) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={`bg-b-${p.page}`}
                    src={p.src}
                    alt=""
                    width={p.width}
                    height={p.height}
                    decoding="async"
                    className="block h-auto w-full rounded-sm opacity-95"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Dark protective wash so soft pages read purely as atmospheric light & tone */}
          <div className="absolute inset-0 bg-[#0A0A0B]/36" />

          {/* Top & bottom gradient fade into deep black #0A0A0B */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, #0A0A0B 0%, rgba(10,10,11,0.12) 18%, rgba(10,10,11,0.12) 82%, #0A0A0B 100%)",
            }}
          />
        </div>
      )}

      {/* FOREGROUND CONTENT */}
      <div className="relative z-10 mx-auto w-full max-w-[1620px] px-6 sm:px-10 lg:px-12 xl:px-16">
        {/* Section Header */}
        <div className="max-w-3xl">
          <p className="mb-2 text-[10px] sm:text-[11px] font-light uppercase tracking-[0.26em] text-grey-300">
            {BOUTIQUE_DATA.eyebrow} <span aria-hidden="true">✧</span>
          </p>

          <h2
            ref={titleRef}
            className="font-display font-normal leading-[0.9] tracking-[-0.025em] text-[clamp(2.5rem,10vw,4rem)] lg:text-[clamp(3rem,4.8vw,4.8rem)] chrome-text select-none"
          >
            {BOUTIQUE_DATA.titleLines.join(" ")}
          </h2>

          <div ref={bodyRef}>
            <p className="mt-3 max-w-[65ch] text-xs sm:text-[13px] xl:text-sm font-light leading-[1.55] text-grey-200/90">
              {BOUTIQUE_DATA.description}
            </p>
          </div>
        </div>

        {/* Two Options Side-by-Side (Desktop: Images Left, Enlarged Videos Right | Mobile: Videos First, Images Second) */}
        <div className="mt-8 sm:mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-[36%_minmax(0,64%)] lg:gap-10 xl:gap-14">
          {/* LEFT CARD: Left on Desktop (lg:order-1), Second on Mobile (order-2) */}
          <div className="order-2 lg:order-1 flex flex-col items-center lg:items-start w-full">
            {hasPdf ? (
              <Link
                href="/boutique/portfolio"
                prefetch={false}
                target={OPEN_IN_NEW_TAB ? "_blank" : undefined}
                rel={OPEN_IN_NEW_TAB ? "noopener noreferrer" : undefined}
                aria-label={
                  OPEN_IN_NEW_TAB
                    ? "Open Boutique Portfolio in a new tab"
                    : "Open Boutique Portfolio"
                }
                className="group block w-full max-w-[400px] text-left rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                {imagesCardContent}
              </Link>
            ) : (
              <div
                aria-disabled="true"
                className="w-full max-w-[400px] select-none"
              >
                {imagesCardContent}
              </div>
            )}
          </div>

          {/* RIGHT SIDE: Enlarged (+25%) Stacked Reels + Pills/Arrows + Single Small-Caps Title */}
          <div className="order-1 lg:order-2 flex flex-col items-center lg:items-end w-full min-w-0 lg:[container-type:inline-size]">
            <ReelCardStack
              items={deckItems}
              badgeLabel="BOUTIQUE"
              reelNoun="boutique film"
              frontActionLabel="Watch Film ✧"
              stageClassName="boutique-reel-stage"
              align="end"
              inView={inView}
              nearView={nearView}
              pausedByExternal={Boolean(selectedVideoModal)}
              onSelectFrontItem={openVideoLightbox}
              onActiveIndexChange={setActiveIndex}
              onVideoDuration={handleVideoDuration}
            />

            {activeVideo && (
              <p
                key={activeVideo.filename}
                style={{
                  animation: reducedMotion
                    ? "boutique-fade 300ms ease"
                    : "boutique-fade 520ms cubic-bezier(0.22, 0.61, 0.36, 1)",
                }}
                className="mt-3 max-w-full truncate text-center lg:text-right text-[10.5px] sm:text-[11px] font-light uppercase tracking-[0.26em] text-[#9A9A9D] lg:mr-2"
              >
                {activeVideo.title}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Section Cue */}
        <SectionFooter
          pageNumber="03"
          sectionName="FASHION & LIFESTYLE"
          nextLabel="ABOUT"
          nextTargetId="about"
          labelClassName="text-grey-300"
          className="mt-12 sm:mt-14"
        />
      </div>

      {/* Component-scoped animations + 25% enlarged Boutique reel stack sizing (keeps global CSS untouched) */}
      <style jsx>{`
        @keyframes boutique-fade {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes boutique-pdf-scroll {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(0, -50%, 0);
          }
        }
        :global(#boutique .boutique-reel-stage) {
          --reel-h: clamp(275px, 48vh, 440px);
        }
        @media (min-width: 640px) {
          :global(#boutique .boutique-reel-stage) {
            --reel-h: clamp(350px, 55vh, 540px);
          }
        }
        @media (min-width: 1024px) {
          :global(#boutique .boutique-reel-stage) {
            --reel-h: clamp(320px, min(68vh, 72cqi), 740px);
          }
        }
      `}</style>

      {/* Fullscreen Boutique Video Lightbox (displays title, optional series, duration & description) */}
      <BoutiqueVideoModal
        project={selectedVideoModal}
        onClose={() => setSelectedVideoModal(null)}
      />
    </section>
  );
}
