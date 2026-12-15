"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SITE } from "@/data/site";
import GlowButton from "@/components/GlowButton";
import { useIntro } from "@/components/IntroContext";

/**
 * Full-screen cinematic Hero section:
 * - Painted immediately underneath the intro using ocean-wave-soft.jpg (zero flash on hand-off)
 * - Uses CSS .hero-anim-initial + synchronous useLayoutEffect so there is zero 1-frame flash
 *   when introDone triggers the masked line-by-line serif reveal
 * - Carries the ocean wave cleanly into the hero before gently fading hero.mp4 over it
 */
export default function Hero() {
  const scenes = SITE.hero.scenes;
  const { introDone } = useIntro();

  const [activeScene, setActiveScene] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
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

  // Run masked Hero text stagger synchronously via useLayoutEffect when introDone turns true (zero 1-frame pop)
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
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", clearProps: "transform" },
            0.02
          )
            .fromTo(
              ".hero-mask-word",
              { yPercent: 108, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.85,
                stagger: 0.13,
                ease: "power3.out",
                clearProps: "transform",
              },
              0.08
            )
            .fromTo(
              ".hero-fade-up",
              { y: 16, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.65,
                stagger: 0.1,
                ease: "power3.out",
                clearProps: "transform",
              },
              0.34
            )
            .fromTo(
              heroBottomRef.current,
              { y: 10, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.6,
                ease: "power3.out",
                clearProps: "transform",
              },
              0.5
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
    if (!introDone || !videoDelayElapsed || isPaused || lowBandwidth || scenes.length < 2) {
      return;
    }
    const interval = window.setInterval(() => {
      setActiveScene((prev) => (prev + 1) % scenes.length);
    }, SITE.hero.sceneSwitchIntervalMs);
    return () => window.clearInterval(interval);
  }, [introDone, videoDelayElapsed, isPaused, lowBandwidth, scenes.length]);

  useEffect(() => {
    const syncPlayback = () => {
      videoRefs.current.forEach((vid, index) => {
        if (!vid) return;
        if (!videoDelayElapsed || isPaused || lowBandwidth) {
          vid.pause();
        } else if (index === activeScene) {
          if (vid.paused) {
            const playPromise = vid.play();
            if (playPromise && typeof playPromise.catch === "function") {
              playPromise.catch(() => {});
            }
          }
        } else {
          vid.pause();
        }
      });
    };

    syncPlayback();

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        syncPlayback();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [activeScene, videoDelayElapsed, isPaused, lowBandwidth]);

  return (
    <section
      id="hero"
      ref={heroRootRef}
      aria-label="Hero showcase"
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#0a0a0a] pt-16"
    >
      {/* Background Poster (same soft wave copy as intro end-state) + Delayed Video Fade */}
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
                className="absolute inset-0 h-full w-full object-cover"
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
                  className="absolute inset-0 h-full w-full object-cover"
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

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-grey-980/60 via-grey-980/35 to-grey-950/90"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 70% at 50% 48%, transparent 30%, rgba(10,10,10,0.72) 100%)",
          }}
        />
        <div aria-hidden="true" className="film-grain absolute inset-0" />
      </div>

      {/* Centered Editorial Lockup — staggered & masked after hand-off */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center px-6 text-center py-16">
        <p className="hero-eyebrow-reveal hero-anim-initial mb-5 text-[10px] sm:text-xs font-light uppercase tracking-[0.34em] text-grey-200">
          {SITE.hero.eyebrow}
        </p>

        <h1 className="font-display font-normal tracking-[-0.02em] text-[clamp(2.35rem,7.8vw,7.4rem)] leading-[1.02] select-none">
          {SITE.hero.titleLines.map((line, index) => (
            <span key={line} className="block overflow-hidden py-[0.1em] -my-[0.04em]">
              <span
                className={`hero-mask-word hero-anim-initial block chrome-text ${
                  index === 0 ? "whitespace-nowrap" : ""
                }`}
              >
                {line}
              </span>
            </span>
          ))}
        </h1>

        <p className="hero-fade-up hero-anim-initial mt-6 sm:mt-8 max-w-xl text-sm sm:text-base lg:text-lg font-light tracking-wide text-grey-100/90">
          {SITE.hero.subtitle}
        </p>

        <div className="hero-fade-up hero-anim-initial mt-8 sm:mt-10">
          <GlowButton
            as="a"
            href={SITE.hero.primaryCta.href}
            className="px-8 py-3.5 text-[11px] sm:text-xs font-medium uppercase tracking-[0.24em] text-grey-50"
          >
            <span>{SITE.hero.primaryCta.label}</span>
          </GlowButton>
        </div>
      </div>

      {/* Bottom Bar */}
      <div
        ref={heroBottomRef}
        className="hero-anim-initial relative z-10 mt-auto flex w-full max-w-[1440px] items-end justify-between px-5 sm:px-10 lg:px-14 pb-7 sm:pb-9"
      >
        <div className="hidden sm:flex items-center gap-2 text-[10px] font-light uppercase tracking-[0.24em] text-grey-300 w-36">
          <span>KOCHI ✧ INDIA</span>
        </div>

        <div className="flex flex-col items-center gap-3 mx-auto">
          <a
            href="#work"
            className="group flex flex-col items-center gap-2 text-grey-200 transition-colors hover:text-white"
          >
            <span className="text-[10px] sm:text-[11px] font-light uppercase tracking-[0.26em]">
              {SITE.hero.scrollPrompt}
            </span>
            <span
              aria-hidden="true"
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
                    className={`h-2.5 w-2.5 rounded-full border transition-all cursor-pointer ${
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

        <div className="flex items-center justify-end sm:w-36">
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-pressed={isPaused}
            aria-label={isPaused ? "Play background video" : "Pause background video"}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-grey-950/60 px-3.5 py-2 text-[10px] font-light uppercase tracking-[0.2em] text-grey-200 backdrop-blur-md transition-all hover:border-white/50 hover:text-white cursor-pointer"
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
