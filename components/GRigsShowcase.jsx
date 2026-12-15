"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { GRIGS_DATA, YT_LINKS } from "@/data/grigs";
import YouTubeMontageBackground from "@/components/YouTubeMontageBackground";
import ReelCardStack from "@/components/ReelCardStack";
import VideoLightbox from "@/components/VideoLightbox";
import SectionFooter from "@/components/SectionFooter";
import { useIntro } from "@/components/IntroContext";

/**
 * YouTube Thumbnail with resilient fallback:
 * Switches smoothly from maxresdefault.jpg to hqdefault.jpg on error
 * or when YouTube serves its tiny 120x90 placeholder graphic.
 */
function FeaturedThumbImage({ item }) {
  const [src, setSrc] = useState(item.thumbMax);
  const imgRef = useRef(null);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0 && el.naturalWidth <= 120) {
      setSrc(item.thumbFallback);
    }
  }, [item.thumbFallback]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src={src}
      alt={`${item.title} preview thumbnail`}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (src !== item.thumbFallback) setSrc(item.thumbFallback);
      }}
      onLoad={(e) => {
        if (e.currentTarget.naturalWidth <= 120 && src !== item.thumbFallback) {
          setSrc(item.thumbFallback);
        }
      }}
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
  );
}

/**
 * Clean human-readable label derived automatically from a reel filename in /Georix.
 */
function formatReelLabel(filename, index) {
  const withoutExt = filename.replace(/\.mp4$/i, "");
  const withoutTags = withoutExt.replace(/#\S+/g, "").replace(/\s{2,}/g, " ").trim();
  return withoutTags || `G-Rigs Reel ${String(index + 1).padStart(2, "0")}`;
}

/**
 * Page 02 — G-Rigs Showcase (100vh desktop screen, standalone route /g-rigs):
 * - Background: Blurred YouTube IFrame montage cycling all YT_LINKS cleanly.
 * - Left (~44-45%): Label, "From Components to Creation" 2s serif reveal,
 *   NVIDIA & AMD craftsmanship copy, and interactive Featured YouTube thumbnails.
 * - Right (~55%): Interactive auto-playing stacked 9:16 reels deck (drag or select
 *   any card to bring it forward; click the active front reel to watch with sound).
 */
export default function GRigsShowcase({ reels, asH1 = false }) {
  const HeadingTag = asH1 ? "h1" : "h2";
  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const bodyRef = useRef(null);
  const revealedRef = useRef(false);

  const { introDone } = useIntro();
  const [inView, setInView] = useState(false);
  const [nearView, setNearView] = useState(false);
  const [hoveredYtId, setHoveredYtId] = useState(null);
  const [selectedModal, setSelectedModal] = useState(null);

  const deckItems = useMemo(
    () =>
      reels.map((reel, idx) => ({
        ...reel,
        number: String(idx + 1).padStart(2, "0"),
        label: formatReelLabel(reel.filename, idx),
      })),
    [reels]
  );

  // Track viewport visibility to pause offscreen YT montage & reel deck cleanly,
  // plus a 250px pre-warm zone for deck video preloading without eager page-load spikes.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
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
    observer.observe(el);
    warmObserver.observe(el);
    return () => {
      observer.disconnect();
      warmObserver.disconnect();
    };
  }, []);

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

  const openReelModal = (reel, idx) => {
    const num = String(idx + 1).padStart(2, "0");
    const title = formatReelLabel(reel.filename, idx);
    setSelectedModal({
      id: `grigs-reel-${idx}`,
      number: num,
      category: GRIGS_DATA.eyebrow,
      title,
      client: "G-RIGS",
      year: "2026",
      duration: "Reel",
      aspectRatio: "portrait",
      blurb: GRIGS_DATA.description,
      lightboxType: "video",
      filmVideo: reel.src,
    });
  };

  return (
    <section
      id="g-rigs"
      ref={sectionRef}
      aria-label="G-Rigs Showcase — Technology & Craftsmanship"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0a0a0a]"
    >
      {/* Full-bleed Blurred YouTube Montage Atmospheric Backdrop */}
      <YouTubeMontageBackground
        videoIds={YT_LINKS}
        overrideId={hoveredYtId}
        inView={inView}
        pausedByModal={Boolean(selectedModal)}
      />

      {/* Main 100vh Responsive Split Grid: Left ~44% Copy + YT Row | Right ~56% Reels Deck */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1620px] grid-cols-1 items-center gap-8 px-6 pb-4 pt-24 sm:px-10 lg:grid-cols-[44%_minmax(0,56%)] lg:gap-8 xl:gap-12 lg:px-12 xl:px-16 lg:pb-1 lg:pt-[76px]">
        {/* LEFT COLUMN: Eyebrow, Title, Paragraph, Featured YouTube Thumbnails */}
        <div className="flex flex-col justify-center w-full min-w-0 [container-type:inline-size] order-1">
          <p className="mb-2 text-[10px] sm:text-[11px] font-light uppercase tracking-[0.26em] text-grey-300">
            {GRIGS_DATA.eyebrow}
          </p>

          <HeadingTag
            ref={titleRef}
            className="font-display font-normal leading-[0.9] tracking-[-0.025em] text-[clamp(2.4rem,10.5vw,3.9rem)] lg:text-[clamp(3.5rem,min(11.4cqi,8.2vh),8rem)] chrome-text select-none max-w-full"
          >
            {GRIGS_DATA.titleLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </HeadingTag>

          <div ref={bodyRef} className="flex flex-col">
            <p className="mt-3.5 max-w-xl text-xs sm:text-[13px] xl:text-sm font-light leading-[1.52] text-grey-200/95">
              {GRIGS_DATA.description}
            </p>

            {/* Featured YouTube Row (4 thumbnails, hover switches blurred BG, click opens iframe modal) */}
            <div className="mt-5 xl:mt-6">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="text-[10px] font-light uppercase tracking-[0.24em] text-grey-300">
                  Featured Builds · Click to Watch ✧
                </span>
                <span className="hidden sm:inline text-[9.5px] font-light uppercase tracking-[0.2em] text-grey-400">
                  Hover previews backdrop
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                {GRIGS_DATA.featuredVideos.map((item) => {
                  const isHovered = hoveredYtId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedModal(item)}
                      onMouseEnter={() => setHoveredYtId(item.id)}
                      onMouseLeave={() => setHoveredYtId(null)}
                      onFocus={() => setHoveredYtId(item.id)}
                      onBlur={() => setHoveredYtId(null)}
                      aria-label={`Play ${item.title} on YouTube`}
                      className={`group relative aspect-video overflow-hidden rounded-md border bg-grey-950 transition-all duration-300 cursor-pointer text-left ${
                        isHovered
                          ? "border-white/80 -translate-y-0.5 shadow-[0_12px_28px_rgba(0,0,0,0.65)]"
                          : "border-white/20 hover:border-white/55"
                      }`}
                    >
                      <FeaturedThumbImage item={item} />

                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                      />

                      <div
                        aria-hidden="true"
                        className="absolute inset-x-2 bottom-1.5 flex items-center justify-between"
                      >
                        <span className="text-[9px] font-light tracking-[0.2em] text-grey-200">
                          {item.number}
                        </span>
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/40 bg-black/60 text-[8px] text-white backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
                          ▶
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (~56%): Interactive Auto-Playing Stacked 9:16 Reels Deck */}
        <div className="w-full min-w-0 lg:[container-type:inline-size] order-2 py-2">
          <ReelCardStack
            items={deckItems}
            badgeLabel="G-RIGS"
            reelNoun="reel"
            frontActionLabel="Watch With Sound ✧"
            stageClassName="grigs-reel-stage"
            align="end"
            inView={inView}
            nearView={nearView}
            pausedByExternal={Boolean(selectedModal)}
            onSelectFrontItem={openReelModal}
          />
        </div>
      </div>

      {/* Bottom Section Cue */}
      <SectionFooter
        pageNumber="02"
        sectionName="G-RIGS"
        nextLabel="FASHION & LIFESTYLE"
        nextTargetId="boutique"
        className="mx-auto max-w-[1620px] px-6 pb-5 pt-4 sm:px-10 lg:px-12 xl:px-16 lg:pb-4 lg:pt-2"
      />

      {/* Lightbox Modal: YouTube IFrame OR 9:16 Local Reel (iframe mounted ONLY on click) */}
      <VideoLightbox
        project={selectedModal}
        onClose={() => setSelectedModal(null)}
      />
    </section>
  );
}
