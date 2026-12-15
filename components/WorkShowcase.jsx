"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { PORTFOLIO_INTRO, PROJECTS } from "@/data/projects";
import VideoLightbox from "@/components/VideoLightbox";
import SectionFooter from "@/components/SectionFooter";
import { initHeroGlow } from "@/components/glow-bg";
import { useIntro } from "@/components/IntroContext";

/**
 * First Portfolio Panel ("Visual Narratives" — 100vh Desktop Split):
 * - Container-query constraints keep left text and right 9:16 reels separated.
 * - Restores the luminous monochrome silver studio spotlight in the background.
 * - Smooth-scrolls cleanly down to #g-rigs via the bottom "NEXT: G-RIGS" cue.
 */
function VisualNarrativesHero({ projects, onSelectProject }) {
  const panelRef = useRef(null);
  const titleRef = useRef(null);
  const introBodyRef = useRef(null);
  const videoRefs = useRef([]);
  const titleAnimatedRef = useRef(false);

  const { introDone } = useIntro();
  const [activeId, setActiveId] = useState(null);
  const [nearView, setNearView] = useState(false);

  const [videoOne, videoTwo] = projects;

  // 2s cinematic fade-in + slow letter-spacing reveal on "VISUAL NARRATIVES"
  useEffect(() => {
    if (!introDone) return;
    const panelEl = panelRef.current;
    const titleEl = titleRef.current;
    const bodyEl = introBodyRef.current;
    if (!panelEl || !titleEl) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || titleAnimatedRef.current) {
      gsap.set(titleEl, { opacity: 1, clearProps: "letterSpacing,transform" });
      if (bodyEl) gsap.set(bodyEl.children, { opacity: 1, clearProps: "transform" });
      return;
    }

    gsap.set(titleEl, { opacity: 0, letterSpacing: "0.11em", y: 12 });
    if (bodyEl) gsap.set(bodyEl.children, { opacity: 0, y: 14 });

    let ctx;
    const playReveal = () => {
      if (titleAnimatedRef.current) return;
      titleAnimatedRef.current = true;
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
            delay: 0.25,
            ease: "power3.out",
            clearProps: "opacity,transform",
          });
        }
      }, panelRef);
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
    observer.observe(panelEl);

    return () => {
      observer.disconnect();
      if (!titleAnimatedRef.current) {
        ctx?.revert();
      }
    };
  }, [introDone]);

  // Defer video download until user scrolls toward Visual Narratives or it enters view;
  // pause offscreen decoders when scrolled away or tab hidden.
  useEffect(() => {
    const panelEl = panelRef.current;
    if (!panelEl) return;

    let isPanelVisible = false;

    const syncVideos = () => {
      const canPlay = isPanelVisible && document.visibilityState === "visible";
      videoRefs.current.forEach((vid) => {
        if (!vid) return;
        if (canPlay && vid.paused) {
          vid.play().catch(() => {});
        } else if (!canPlay && !vid.paused) {
          vid.pause();
        }
      });
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isPanelVisible = Boolean(entry?.isIntersecting);
        if (isPanelVisible) {
          setNearView(true);
        }
        syncVideos();
      },
      { threshold: 0.01 }
    );
    observer.observe(panelEl);

    let warmRafId = 0;
    const onScrollWarm = () => {
      if (window.scrollY > 100) {
        setNearView(true);
        window.removeEventListener("scroll", onScrollWarm);
      }
    };
    if (window.scrollY > 100) {
      warmRafId = window.requestAnimationFrame(() => setNearView(true));
    } else {
      window.addEventListener("scroll", onScrollWarm, { passive: true });
    }

    document.addEventListener("visibilitychange", syncVideos);
    return () => {
      observer.disconnect();
      if (warmRafId) window.cancelAnimationFrame(warmRafId);
      window.removeEventListener("scroll", onScrollWarm);
      document.removeEventListener("visibilitychange", syncVideos);
    };
  }, []);

  useEffect(() => {
    if (!nearView) return;
    return initHeroGlow(panelRef.current);
  }, [nearView]);

  return (
    <div
      ref={panelRef}
      className="relative flex min-h-[100svh] lg:h-[100svh] lg:min-h-[620px] w-full flex-col justify-center overflow-hidden bg-black"
    >
      {/* Monochrome "Focus Mat" WebGL1 ambient glow background */}
      <canvas
        id="hero-glow"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />

      {/* Overlap-Proof Responsive Split Grid: Left ~44% | Right ~56% */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1620px] grid-cols-1 items-center gap-6 px-6 pb-4 pt-20 sm:px-10 lg:grid-cols-[44%_minmax(0,56%)] lg:gap-8 xl:gap-12 lg:px-12 xl:px-16 lg:pb-1 lg:pt-[76px]">
        {/* LEFT COLUMN (~44%) */}
        <div className="flex flex-col justify-center w-full min-w-0 overflow-hidden [container-type:inline-size] order-1">
          <h2
            ref={titleRef}
            className="font-display font-normal uppercase leading-[0.87] tracking-[-0.025em] text-[clamp(2.5rem,11.5vw,4.3rem)] lg:text-[clamp(3.1rem,min(12.2cqi,8.6vh),6.8rem)] chrome-text select-none max-w-full"
          >
            {PORTFOLIO_INTRO.titleLines.map((line) => (
              <span key={line} className="block whitespace-nowrap">
                {line}
              </span>
            ))}
          </h2>

          <div ref={introBodyRef} className="flex flex-col">
            <p className="mt-2.5 text-[10px] sm:text-[11px] font-light uppercase tracking-[0.24em] text-grey-300">
              {PORTFOLIO_INTRO.eyebrow}
            </p>

            <p className="mt-2 max-w-xl text-xs sm:text-[13px] xl:text-sm font-light leading-[1.46] text-grey-200/95">
              {PORTFOLIO_INTRO.description}
            </p>

            {/* Stacked Film Description Blocks */}
            <div className="mt-4 flex flex-col gap-2.5 xl:gap-3">
              {projects.map((project) => {
                const isActive = activeId === project.id;
                const isDimmed = activeId !== null && !isActive;

                return (
                  <article
                    key={project.id}
                    onMouseEnter={() => setActiveId(project.id)}
                    onMouseLeave={() => setActiveId(null)}
                    onFocusCapture={() => setActiveId(project.id)}
                    onBlurCapture={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget)) {
                        setActiveId(null);
                      }
                    }}
                    className={`group rounded-xl border px-3.5 py-2.5 xl:px-4 xl:py-3 transition-all duration-300 ${
                      isActive
                        ? "border-white/45 bg-white/[0.08]"
                        : "border-white/12 bg-white/[0.03] hover:border-white/25"
                    } ${isDimmed ? "opacity-65" : "opacity-100"}`}
                  >
                    <p className="text-[9.5px] sm:text-[10px] font-light uppercase tracking-[0.18em] text-grey-300 leading-relaxed">
                      {project.number} · {project.category} · {project.client}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display font-normal text-xl sm:text-2xl xl:text-[1.65rem] leading-tight text-grey-50 transition-colors group-hover:text-white">
                        {project.title}
                      </h3>

                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        aria-label={`Watch ${project.title} film (${project.duration})`}
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] transition-all cursor-pointer shrink-0 ${
                          isActive
                            ? "border-white bg-white/15 text-white"
                            : "border-white/35 bg-white/[0.05] text-grey-100 hover:border-white hover:bg-white/15 hover:text-white"
                        }`}
                      >
                        <span>Watch Film ({project.duration})</span>
                        <span
                          aria-hidden="true"
                          className="transition-transform duration-300 group-hover:translate-x-0.5"
                        >
                          →
                        </span>
                      </button>
                    </div>

                    <p className="mt-1.5 text-[11.5px] sm:text-xs xl:text-[13px] font-light leading-[1.44] text-grey-200/90">
                      {project.blurb}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (~56%) */}
        <div className="flex items-center justify-center lg:justify-end w-full min-w-0 lg:[container-type:inline-size] order-2 py-2">
          <div className="relative flex items-end justify-center lg:justify-end w-full">
            {[videoOne, videoTwo].map((project, index) => {
              if (!project) return null;
              const isActive = activeId === project.id;
              const isDimmed = activeId !== null && !isActive;
              const isSecond = index === 1;

              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onSelectProject(project)}
                  onMouseEnter={() => setActiveId(project.id)}
                  onMouseLeave={() => setActiveId(null)}
                  onFocus={() => setActiveId(project.id)}
                  onBlur={() => setActiveId(null)}
                  aria-label={`Open fullscreen player for ${project.title} (${project.duration})`}
                  className={`group relative overflow-hidden rounded-lg border bg-grey-950 text-left transition-all duration-500 cursor-pointer aspect-[9/16] h-[38vh] min-h-[210px] sm:h-[50vh] lg:h-[clamp(260px,min(63vh,76cqi),720px)] shrink-0 ${
                    isSecond
                      ? "-ml-10 sm:-ml-12 lg:-ml-[5cqi] mb-8 sm:mb-12 lg:mb-12"
                      : "mb-0"
                  } ${
                    isActive
                      ? "z-30 scale-[1.025] border-white/80 shadow-[0_28px_72px_rgba(0,0,0,0.85)]"
                      : isSecond
                        ? "z-10 border-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.78)]"
                        : "z-20 border-white/30 shadow-[0_24px_60px_rgba(0,0,0,0.78)]"
                  }`}
                >
                  <video
                    ref={(el) => {
                      videoRefs.current[index] = el;
                    }}
                    src={nearView ? project.filmVideo : undefined}
                    poster={project.thumbA}
                    autoPlay={nearView}
                    muted
                    loop
                    playsInline
                    preload={nearView ? "auto" : "none"}
                    onLoadedData={(e) => {
                      if (nearView) e.currentTarget.play().catch(() => {});
                    }}
                    aria-label={`${project.title} continuous silent reel preview`}
                    className={`h-full w-full object-cover transition-all duration-700 group-hover:scale-[1.03] ${
                      isDimmed ? "opacity-55 brightness-75" : "opacity-100"
                    }`}
                  />

                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 flex items-center bg-gradient-to-b from-black/75 via-black/25 to-transparent px-3.5 py-3 ${
                      isSecond ? "justify-end gap-2.5" : "justify-between gap-2"
                    }`}
                  >
                    <span className="text-[9.5px] sm:text-[10px] font-light uppercase tracking-[0.22em] text-grey-100">
                      {project.number} · {project.client}
                    </span>
                    <span className="rounded-full border border-white/30 bg-black/50 px-2 py-0.5 text-[9.5px] font-light tracking-[0.16em] text-grey-100 backdrop-blur-sm">
                      {project.duration}
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-3 transition-opacity duration-300 ${
                      isSecond ? "right-3" : "left-3"
                    } ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                  >
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/40 bg-black/75 px-2.5 sm:px-3 py-1 text-[9px] sm:text-[9.5px] font-light uppercase tracking-[0.18em] sm:tracking-[0.2em] text-white backdrop-blur-md">
                      Watch With Sound ✧
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Cue: Smooth-scrolls directly down to #g-rigs */}
      <SectionFooter
        pageNumber="01"
        sectionName="VISUAL NARRATIVES"
        nextLabel="G-RIGS"
        nextTargetId="g-rigs"
        hideLabelOnMobile
        compactMobilePill
        className="mx-auto max-w-[1620px] px-6 pb-5 sm:px-10 lg:px-12 xl:px-16 lg:pb-4"
      />
    </div>
  );
}

/**
 * Page 01 Visual Narratives Showcase Container (zero Project 03-05 placeholders).
 */
export default function WorkShowcase() {
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <section id="work" aria-label="Visual Narratives portfolio showcase">
      <VisualNarrativesHero
        projects={PROJECTS}
        onSelectProject={setSelectedProject}
      />

      <VideoLightbox
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
