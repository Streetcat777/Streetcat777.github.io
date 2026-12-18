"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SITE } from "@/data/site";
import { useIntro } from "@/components/IntroContext";

/**
 * Full-screen cinematic Hero section:
 * - Painted immediately underneath the intro using ocean-wave-soft.webp (zero flash on hand-off)
 * - Synchronized GSAP stagger reveal triggered immediately on intro completion
 * - Smooth anchor navigation to #work ("Explore Our Work ↗") and #contact ("Start a Project")
 * - Pauses 1080p background cloud timelapse automatically when off-screen, tab-hidden, or behind modals
 */
export default function Hero() {
  const scenes = SITE.hero.scenes;
  const { introDone } = useIntro();

  const [activeScene, setActiveScene] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(
    () => typeof document === "undefined" || document.visibilityState === "visible"
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [videoReady, setVideoReady] = useState({});
  const [videoDelayElapsed, setVideoDelayElapsed] = useState(false);

  const videoRefs = useRef([]);
  const heroRootRef = useRef(null);
  const heroBottomRef = useRef(null);
  const revealedRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const conn = navigator.connection;
    const isSaveData = Boolean(
      conn && (conn.saveData || conn.effectiveType === "slow-2g" || conn.effectiveType === "2g")
    );

    const syncBandwidthPreference = () => {
      const constrain = mq.matches || isSaveData;
      setLowBandwidth(constrain);
      if (constrain) setIsPaused(true);
    };

    const initTimer = window.setTimeout(syncBandwidthPreference, 0);
    mq.addEventListener("change", syncBandwidthPreference);

    const cacheCheckTimer = window.setTimeout(() => {
      videoRefs.current.forEach((vid, idx) => {
        if (vid && vid.readyState >= 2) {
          setVideoReady((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
        }
      });
    }, 80);

    return () => {
      window.clearTimeout(initTimer);
      window.clearTimeout(cacheCheckTimer);
      mq.removeEventListener("change", syncBandwidthPreference);
    };
  }, []);

  // Pause 1080p hero video immediately when scrolled off-screen, tab-hidden, or behind a modal
  useEffect(() => {
    const heroEl = heroRootRef.current;
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroInView(Boolean(entry?.isIntersecting));
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0.01 }
    );
    observer.observe(heroEl);

    const onVisibility = () => {
      setTabVisible(document.visibilityState === "visible");
    };
    const onModalChange = (e) => {
      setModalOpen(Boolean(e?.detail?.open));
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("ascent:modal-open", onModalChange);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("ascent:modal-open", onModalChange);
    };
  }, []);

  // Refined staggered opacity + transform reveal triggered on intro completion
  useLayoutEffect(() => {
    if (!introDone) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ctx;

    if (!revealedRef.current && heroRootRef.current) {
      revealedRef.current = true;
      if (reduced) {
        document.documentElement.dataset.heroRevealed = "1";
      } else {
        ctx = gsap.context(() => {
          const tl = gsap.timeline({
            onComplete: () => {
              document.documentElement.dataset.heroRevealed = "1";
            },
          });

          tl.fromTo(
            ".hero-eyebrow-reveal",
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, ease: "power3.out", clearProps: "transform" },
            0.02
          )
            .fromTo(
              ".hero-mask-word",
              { yPercent: 105, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.8,
                stagger: 0.12,
                ease: "power3.out",
                clearProps: "transform",
              },
              0.08
            )
            .fromTo(
              ".hero-fade-up",
              { y: 14, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.6,
                stagger: 0.1,
                ease: "power3.out",
                clearProps: "transform",
              },
              0.32
            )
            .fromTo(
              heroBottomRef.current,
              { y: 10, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.55,
                ease: "power3.out",
                clearProps: "transform",
              },
              0.46
            );
        }, heroRootRef);
      }
    }

    const fadeDelay = window.setTimeout(
      () => setVideoDelayElapsed(true),
      reduced ? 0 : SITE.hero.videoFadeDelayMs
    );

    return () => {
      window.clearTimeout(fadeDelay);
      ctx?.revert();
    };
  }, [introDone]);

  useEffect(() => {
    if (
      !introDone ||
      !videoDelayElapsed ||
      !heroInView ||
      !tabVisible ||
      modalOpen ||
      isPaused ||
      lowBandwidth ||
      scenes.length < 2
    ) {
      return;
    }
    const interval = window.setInterval(() => {
      setActiveScene((prev) => (prev + 1) % scenes.length);
    }, SITE.hero.sceneSwitchIntervalMs);
    return () => window.clearInterval(interval);
  }, [introDone, videoDelayElapsed, heroInView, tabVisible, modalOpen, isPaused, lowBandwidth, scenes.length]);

  useEffect(() => {
    const canPlayActive =
      videoDelayElapsed && heroInView && tabVisible && !modalOpen && !isPaused && !lowBandwidth;

    videoRefs.current.forEach((vid, index) => {
      if (!vid) return;
      if (!canPlayActive || index !== activeScene) {
        if (!vid.paused) vid.pause();
      } else if (vid.paused) {
        const playPromise = vid.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {});
        }
      }
    });
  }, [activeScene, videoDelayElapsed, heroInView, tabVisible, modalOpen, isPaused, lowBandwidth]);

  const handleSmoothScroll = (e, href) => {
    if (!href?.startsWith("#")) return;
    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (window.location.hash !== href) {
      window.history.pushState(null, "", href);
    }
    if (window.__ascentLenis && !reduced) {
      window.__ascentLenis.resize();
      window.__ascentLenis.scrollTo(target, { duration: 1.0 });
    } else {
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }
  };

  return (
    <section
      id="hero"
      ref={heroRootRef}
      aria-label="Hero showcase"
      style={{ contain: "layout paint" }}
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#0a0a0a] pt-16"
    >
      {/* Background Poster (carries ocean wave from intro) + Delayed Video Fade */}
      <div className="absolute inset-0 z-0">
        {scenes.map((scene, index) => {
          const isActive = index === activeScene;
          const showVideo =
            !lowBandwidth && introDone && videoDelayElapsed && Boolean(videoReady[index]);
          const targetVideoOpacity = showVideo ? (scene.videoMaxOpacity ?? 1) : 0;

          return (
            <div
              key={scene.id}
              aria-hidden="true"
              className={`absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-in-out ${
                isActive ? "opacity-100" : "opacity-0"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={scene.poster}
                alt=""
                fetchPriority={index === 0 ? "high" : "auto"}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              {!lowBandwidth && introDone && (
                <video
                  ref={(el) => {
                    videoRefs.current[index] = el;
                  }}
                  onLoadedData={() =>
                    setVideoReady((prev) => (prev[index] ? prev : { ...prev, [index]: true }))
                  }
                  onCanPlay={() =>
                    setVideoReady((prev) => (prev[index] ? prev : { ...prev, [index]: true }))
                  }
                  onPause={(e) => {
                    if (
                      videoDelayElapsed &&
                      heroInView &&
                      tabVisible &&
                      !modalOpen &&
                      !isPaused &&
                      !lowBandwidth &&
                      index === activeScene &&
                      document.visibilityState === "visible"
                    ) {
                      e.currentTarget.play().catch(() => {});
                    }
                  }}
                  style={{
                    opacity: targetVideoOpacity,
                    transition: "opacity 2000ms cubic-bezier(0.22, 1, 0.36, 1)",
                    willChange: showVideo ? "auto" : "opacity",
                  }}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                  src={scene.video}
                  poster={scene.poster}
                  muted
                  loop
                  playsInline
                  preload={index === 0 ? "auto" : "metadata"}
                />
              )}
            </div>
          );
        })}

        {/* Subtle Dark Contrast Overlay for Crisp Editorial Legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/75 via-[#0a0a0a]/45 to-[#0a0a0a]/92"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 58% at 50% 48%, rgba(8,8,10,0.52) 0%, rgba(10,10,10,0.22) 52%, rgba(10,10,10,0.78) 100%)",
          }}
        />
        <div aria-hidden="true" className="film-grain absolute inset-0" />
      </div>

      {/* Centered Editorial Lockup */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-6xl flex-col items-center px-6 text-center py-12 sm:py-16">
        <p className="hero-eyebrow-reveal hero-anim-initial mb-5 sm:mb-6 max-w-xs sm:max-w-none text-[10px] sm:text-[11px] font-light uppercase tracking-[0.22em] sm:tracking-[0.3em] text-grey-300/90 leading-relaxed">
          {SITE.hero.eyebrow}
        </p>

        <h1 className="font-display font-normal tracking-[-0.02em] text-[clamp(2.25rem,5.7vw,5.75rem)] leading-[0.98] text-grey-50 select-none max-w-full">
          {SITE.hero.titleLines.map((line) => (
            <span key={line} className="block overflow-hidden py-[0.06em] -my-[0.03em]">
              <span className="hero-mask-word hero-anim-initial block sm:whitespace-nowrap">
                {line}
              </span>
            </span>
          ))}
        </h1>

        <p className="hero-fade-up hero-anim-initial mt-5 sm:mt-7 text-[13px] sm:text-[15px] lg:text-base font-light tracking-[0.14em] text-grey-200/90">
          {SITE.hero.subtitle}
        </p>

        <div className="hero-fade-up hero-anim-initial mt-8 sm:mt-10 flex w-full max-w-[300px] sm:max-w-none flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4">
          <a
            href={SITE.hero.primaryCta.href}
            onClick={(e) => handleSmoothScroll(e, SITE.hero.primaryCta.href)}
            className="group inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-grey-50 bg-grey-50 px-7 py-3 text-[11px] sm:text-xs font-medium uppercase tracking-[0.2em] text-[#0a0a0a] transition-[background-color,border-color] duration-300 motion-reduce:transition-none hover:border-white hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>{SITE.hero.primaryCta.label}</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-300 motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          </a>

          <a
            href={SITE.hero.secondaryCta.href}
            onClick={(e) => handleSmoothScroll(e, SITE.hero.secondaryCta.href)}
            className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center rounded-full border border-white/30 bg-[#0a0a0a]/45 px-7 py-3 text-[11px] sm:text-xs font-normal uppercase tracking-[0.2em] text-grey-100 transition-[background-color,border-color,color] duration-300 motion-reduce:transition-none hover:border-white hover:bg-white/[0.1] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>{SITE.hero.secondaryCta.label}</span>
          </a>
        </div>
      </div>

      {/* Bottom Metadata & Controls */}
      <div
        ref={heroBottomRef}
        className="hero-anim-initial relative z-10 mt-auto flex w-full max-w-[1440px] flex-col sm:flex-row items-center sm:items-end justify-between gap-4 px-5 sm:px-10 lg:px-14 pb-6 sm:pb-9"
      >
        <div className="flex items-center text-[10px] font-light uppercase tracking-[0.22em] text-grey-300/90 sm:w-52 order-2 sm:order-1">
          <span>{SITE.hero.locationLabel}</span>
        </div>

        <div className="flex flex-col items-center gap-2.5 sm:mx-auto order-1 sm:order-2">
          <a
            href="#work"
            onClick={(e) => handleSmoothScroll(e, "#work")}
            className="group flex flex-col items-center gap-1.5 text-grey-200 transition-colors hover:text-white"
          >
            <span className="text-[10px] sm:text-[11px] font-light uppercase tracking-[0.24em]">
              {SITE.hero.scrollPrompt}
            </span>
            <span
              aria-hidden="true"
              style={{
                animationPlayState:
                  heroInView && tabVisible && !modalOpen ? "running" : "paused",
              }}
              className="animate-arrow-bob inline-flex items-center justify-center text-sm text-grey-100"
            >
              ↓
            </span>
          </a>

          {scenes.length > 1 && (
            <div className="flex items-center gap-2.5 pt-1" role="group" aria-label="Hero reel scene selector">
              {scenes.map((scene, idx) => {
                const active = idx === activeScene;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => setActiveScene(idx)}
                    aria-label={`Show ${scene.label}`}
                    aria-pressed={active}
                    className={`h-2.5 w-2.5 rounded-full border transition-colors cursor-pointer ${
                      active
                        ? "bg-grey-50 border-grey-50 scale-110"
                        : "bg-transparent border-grey-300/70 hover:border-white"
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end sm:w-52 order-3">
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-pressed={isPaused}
            aria-label={isPaused ? "Play background video" : "Pause background video"}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0a0a0a]/80 px-3.5 py-2 text-[10px] font-light uppercase tracking-[0.2em] text-grey-200 transition-colors hover:border-white/50 hover:text-white cursor-pointer"
          >
            {isPaused ? (
              <>
                <svg className="h-3 w-3" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M4 3l9 5-9 5V3z" />
                </svg>
                <span className="hidden xs:inline">Play</span>
              </>
            ) : (
              <>
                <svg className="h-3 w-3" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <rect x="4" y="3" width="2.8" height="10" />
                  <rect x="9.2" y="3" width="2.8" height="10" />
                </svg>
                <span className="hidden xs:inline">Pause</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
