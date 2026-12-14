/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SITE } from "@/data/site";
import { useIntro } from "@/components/IntroContext";

/**
 * Exact pixel-accurate clip-path slices for each letter of "PRODUCTIONS" in
 * /public/brand/ascent-hour-logo.png (1068x332), so letter-spacing eases open
 * using the authentic logo glyphs and settles at exact final coordinates with zero snap.
 */
const PRODUCTIONS_SLICES = [
  { inset: "inset(78% 89.14% 0% 7.58%)", startOffsetPct: 19.2 },
  { inset: "inset(78% 81.46% 0% 15.26%)", startOffsetPct: 15.5 },
  { inset: "inset(78% 72.94% 0% 22.75%)", startOffsetPct: 11.7 },
  { inset: "inset(78% 64.79% 0% 31.46%)", startOffsetPct: 7.7 },
  { inset: "inset(78% 56.93% 0% 39.51%)", startOffsetPct: 3.8 },
  { inset: "inset(78% 48.88% 0% 47.47%)", startOffsetPct: 0.0 },
  { inset: "inset(78% 41.20% 0% 55.43%)", startOffsetPct: -3.7 },
  { inset: "inset(78% 35.39% 0% 63.20%)", startOffsetPct: -7.0 },
  { inset: "inset(78% 26.59% 0% 69.19%)", startOffsetPct: -10.5 },
  { inset: "inset(78% 18.26% 0% 78.00%)", startOffsetPct: -14.6 },
  { inset: "inset(78% 10.49% 0% 86.42%)", startOffsetPct: -18.5 },
];

/**
 * Full-screen cinematic opening intro / loader sequence (3.6s, configurable in /data/site.js).
 * Zero-flicker architecture:
 * - No live CSS filter: blur() animation — crossfades two pre-rendered static images (blur -> soft)
 * - No CSS keyframes competing with GSAP on background layers
 * - No mix-blend-mode on the transparent logo
 * - Uses authentic clipped logo letter slices for PRODUCTIONS so tracking eases open with zero font jump
 */
export default function OpeningIntro() {
  const intro = SITE.intro;
  const { setIntroActive, setIntroDone } = useIntro();

  const [dismissed, setDismissed] = useState(false);

  const rootRef = useRef(null);
  const backdropRef = useRef(null);
  const waveScaleRef = useRef(null);
  const waveBlurRef = useRef(null);
  const waveSoftRef = useRef(null);
  const logoStageRef = useRef(null);
  const fullLogoRef = useRef(null);
  const ascentPartRef = useRef(null);
  const ahPartRef = useRef(null);
  const prodLetterRefs = useRef([]);
  const sweepBarRef = useRef(null);
  const progressRef = useRef(null);
  const uiControlsRef = useRef(null);

  const timelineRef = useRef(null);
  const startedRef = useRef(false);
  const finishedRef = useRef(false);

  const setIntroActiveRef = useRef(setIntroActive);
  const setIntroDoneRef = useRef(setIntroDone);
  useEffect(() => {
    setIntroActiveRef.current = setIntroActive;
    setIntroDoneRef.current = setIntroDone;
  }, [setIntroActive, setIntroDone]);

  const unlockScroll = useCallback(() => {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }, []);

  const clearWillChange = useCallback(() => {
    [
      waveScaleRef.current,
      waveSoftRef.current,
      logoStageRef.current,
      backdropRef.current,
      progressRef.current,
    ].forEach((el) => {
      if (el) el.style.willChange = "auto";
    });
  }, []);

  const finishIntro = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    timelineRef.current?.kill();
    try {
      sessionStorage.setItem(intro.sessionStorageKey, "1");
      document.documentElement.dataset.introSeen = "1";
    } catch {}
    clearWillChange();
    unlockScroll();
    setIntroActiveRef.current(false);
    setIntroDoneRef.current(true);
    setDismissed(true);
  }, [clearWillChange, intro.sessionStorageKey, unlockScroll]);

  useLayoutEffect(() => {
    let seen = false;
    try {
      seen =
        document.documentElement.dataset.introSeen === "1" ||
        sessionStorage.getItem(intro.sessionStorageKey) === "1";
    } catch {}

    if (!intro.enabled || seen) {
      if (rootRef.current) rootRef.current.style.display = "none";
      const t = window.setTimeout(() => {
        setIntroActiveRef.current(false);
        setIntroDoneRef.current(true);
        setDismissed(true);
      }, 0);
      return () => window.clearTimeout(t);
    }

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => setIntroActiveRef.current(true), 0);

    return () => {
      window.clearTimeout(t);
      unlockScroll();
    };
  }, [intro.enabled, intro.sessionStorageKey, unlockScroll]);

  useEffect(() => {
    if (dismissed || !intro.allowSkip) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        finishIntro();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dismissed, finishIntro, intro.allowSkip]);

  useEffect(() => {
    if (dismissed || !intro.enabled || !rootRef.current) return;

    let seen = false;
    try {
      seen =
        document.documentElement.dataset.introSeen === "1" ||
        sessionStorage.getItem(intro.sessionStorageKey) === "1";
    } catch {}
    if (seen) return;

    let cancelled = false;
    let ctx = null;

    const decodeImageUrl = (src, existingEl) =>
      new Promise((resolve) => {
        if (existingEl && existingEl.complete && existingEl.naturalWidth > 0) {
          if (typeof existingEl.decode === "function") {
            existingEl.decode().catch(() => {}).finally(resolve);
          } else {
            resolve();
          }
          return;
        }
        const img = new window.Image();
        img.onload = () => {
          if (typeof img.decode === "function") {
            img.decode().catch(() => {}).finally(resolve);
          } else {
            resolve();
          }
        };
        img.onerror = resolve;
        img.src = src;
      });

    const safetyTimeout = new Promise((resolve) => window.setTimeout(resolve, 1800));

    Promise.race([
      Promise.all([
        decodeImageUrl(intro.image, waveBlurRef.current),
        decodeImageUrl(intro.imageSoft, waveSoftRef.current),
        decodeImageUrl(intro.logo, fullLogoRef.current),
      ]),
      safetyTimeout,
    ]).then(() => {
      if (cancelled || startedRef.current || finishedRef.current || !rootRef.current) {
        return;
      }
      startedRef.current = true;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      gsap.ticker.lagSmoothing(0);

      if (reduced) {
        const totalSec = intro.reducedMotionDurationMs / 1000;
        ctx = gsap.context(() => {
          gsap.set(waveScaleRef.current, { scale: 1.0 });
          if (fullLogoRef.current) gsap.set(fullLogoRef.current, { opacity: 1 });
          const tl = gsap.timeline({ onComplete: finishIntro });
          timelineRef.current = tl;
          tl.fromTo(
            logoStageRef.current,
            { opacity: 0 },
            { opacity: 1, duration: totalSec * 0.45, ease: "power2.out" },
            0
          )
            .to(
              progressRef.current,
              { scaleX: 1, duration: totalSec * 0.7, ease: "none" },
              0
            )
            .to(
              rootRef.current,
              { opacity: 0, duration: totalSec * 0.35, ease: "power2.inOut" },
              totalSec * 0.65
            );
        }, rootRef);
        return;
      }

      const unit = intro.durationMs / 3600;

      ctx = gsap.context(() => {
        const tl = gsap.timeline({ onComplete: finishIntro });
        timelineRef.current = tl;

        gsap.set(waveScaleRef.current, { scale: intro.scaleStart });
        gsap.set(waveSoftRef.current, { opacity: 0 });
        gsap.set(logoStageRef.current, { opacity: 0 });
        gsap.set(progressRef.current, { scaleX: 0 });

        const letterEls = prodLetterRefs.current.filter(Boolean);

        if (intro.useSplitReveal) {
          gsap.set(fullLogoRef.current, { opacity: 0 });
          gsap.set(ascentPartRef.current, {
            opacity: 1,
            clipPath: "inset(0% 100% 22% 0%)",
          });
          gsap.set(ahPartRef.current, {
            opacity: 1,
            clipPath: "inset(0% 44.4% 22% 55.6%)",
          });
          letterEls.forEach((el, idx) => {
            gsap.set(el, {
              opacity: 0,
              xPercent: PRODUCTIONS_SLICES[idx].startOffsetPct,
            });
          });
        } else if (fullLogoRef.current) {
          gsap.set(fullLogoRef.current, { opacity: 1 });
        }

        if (sweepBarRef.current) {
          gsap.set(sweepBarRef.current, { xPercent: -130, opacity: 0 });
        }

        // 0.0s -> 2.85s: Steady push-in & focus-pull opacity crossfade
        tl.to(
          waveScaleRef.current,
          {
            scale: intro.scaleEnd,
            duration: 2.85 * unit,
            ease: "power1.inOut",
          },
          0
        );

        tl.to(
          waveSoftRef.current,
          {
            opacity: 1,
            duration: 2.55 * unit,
            ease: "power2.inOut",
          },
          0.15 * unit
        );

        tl.to(
          progressRef.current,
          {
            scaleX: 1,
            duration: 3.15 * unit,
            ease: "power1.inOut",
          },
          0
        );

        // 0.12s -> 0.50s: Logo stage fades in cleanly within 0.5s
        tl.to(
          logoStageRef.current,
          {
            opacity: 1,
            duration: 0.38 * unit,
            ease: "power3.out",
          },
          0.12 * unit
        );

        if (intro.useSplitReveal) {
          // Mask wipe of "Ascent Hour" left -> right
          tl.to(
            ascentPartRef.current,
            {
              clipPath: "inset(0% 44.4% 22% 0%)",
              duration: 0.72 * unit,
              ease: "power3.out",
            },
            0.14 * unit
          );

          // Mask wipe of "AH™" left -> right
          tl.to(
            ahPartRef.current,
            {
              clipPath: "inset(0% 0% 22% 55.6%)",
              duration: 0.72 * unit,
              ease: "power3.out",
            },
            0.34 * unit
          );

          // Authentic raster PRODUCTIONS slices glide from tight spacing to exact 0% coordinates
          tl.to(
            letterEls,
            {
              opacity: 1,
              xPercent: 0,
              duration: 0.95 * unit,
              ease: "power3.out",
            },
            0.25 * unit
          )
            // Pixel-identical swap to unified PNG at 1.25s (0.00px offset, zero snap)
            .set(fullLogoRef.current, { opacity: 1 }, 1.25 * unit)
            .set([ascentPartRef.current, ahPartRef.current, ...letterEls], { opacity: 0 }, 1.25 * unit);
        }

        // Single soft silver light sweep across logo silhouette (no repeat)
        if (sweepBarRef.current) {
          tl.to(
            sweepBarRef.current,
            {
              opacity: 0.85,
              duration: 0.18 * unit,
              ease: "power1.out",
            },
            0.9 * unit
          )
            .to(
              sweepBarRef.current,
              {
                xPercent: 185,
                duration: 0.95 * unit,
                ease: "power2.inOut",
              },
              0.9 * unit
            )
            .to(
              sweepBarRef.current,
              {
                opacity: 0,
                duration: 0.18 * unit,
                ease: "power1.in",
              },
              1.67 * unit
            );
        }

        // 2.85s -> 3.60s: Shared-element FLIP glide to Header top-left & overlay dissolve
        const computeFlip = () => {
          const logoEl = logoStageRef.current;
          const headerTarget = document.querySelector("[data-header-logo]");
          if (!logoEl || !headerTarget) return { dx: 0, dy: 0, scale: 1 };
          const fromRect = logoEl.getBoundingClientRect();
          const toRect = headerTarget.getBoundingClientRect();
          if (toRect.width <= 0 || fromRect.width <= 0) return { dx: 0, dy: 0, scale: 1 };
          return {
            dx: toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2),
            dy: toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2),
            scale: toRect.width / fromRect.width,
          };
        };

        tl.to(
          logoStageRef.current,
          {
            x: () => computeFlip().dx,
            y: () => computeFlip().dy,
            scale: () => computeFlip().scale,
            duration: 0.72 * unit,
            ease: "power2.inOut",
          },
          2.85 * unit
        );

        tl.to(
          [uiControlsRef.current, progressRef.current],
          {
            opacity: 0,
            duration: 0.25 * unit,
            ease: "power2.out",
          },
          2.82 * unit
        );

        tl.to(
          backdropRef.current,
          {
            opacity: 0,
            duration: 0.72 * unit,
            ease: "power2.inOut",
          },
          2.85 * unit
        );

        tl.add(() => {
          if (logoStageRef.current) logoStageRef.current.style.opacity = "0";
          setIntroActiveRef.current(false);
          setIntroDoneRef.current(true);
        }, 3.57 * unit);
      }, rootRef);
    });

    return () => {
      cancelled = true;
      startedRef.current = false;
      ctx?.revert();
    };
  }, [
    dismissed,
    finishIntro,
    intro.durationMs,
    intro.enabled,
    intro.image,
    intro.imageSoft,
    intro.logo,
    intro.reducedMotionDurationMs,
    intro.scaleEnd,
    intro.scaleStart,
    intro.sessionStorageKey,
    intro.useSplitReveal,
  ]);

  if (dismissed || !intro.enabled) return null;

  return (
    <div
      id="opening-intro"
      ref={rootRef}
      role="region"
      aria-label="Opening studio sequence"
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden"
    >
      {/* Full-Screen Dual Static Wave Backdrop (frame 0 is already opaque — zero black gap) */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        style={{ willChange: "opacity" }}
        className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0a0a0a]"
      >
        <div
          ref={waveScaleRef}
          style={{
            transform: `scale(${intro.scaleStart})`,
            willChange: "transform",
          }}
          className="absolute inset-0"
        >
          <img
            ref={waveBlurRef}
            src={intro.image}
            alt=""
            fetchPriority="high"
            decoding="sync"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <img
            ref={waveSoftRef}
            src={intro.imageSoft}
            alt=""
            fetchPriority="high"
            decoding="async"
            style={{ opacity: 0, willChange: "opacity" }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-grey-980/60 via-grey-980/35 to-grey-950/90" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 70% at 50% 48%, transparent 30%, rgba(10,10,10,0.72) 100%)",
          }}
        />
        <div className="film-grain absolute inset-0" />
      </div>

      {/* Centered Transparent Logo Stage */}
      <div
        ref={logoStageRef}
        style={{
          opacity: 0,
          willChange: "opacity, transform",
          aspectRatio: `${SITE.brandLogo.width} / ${SITE.brandLogo.height}`,
        }}
        className="relative z-10 w-[70vw] max-w-[340px] sm:w-[46vw] md:w-[34vw] md:max-w-[520px] select-none"
      >
        {intro.useSplitReveal ? (
          <>
            <img
              ref={fullLogoRef}
              src={intro.logo}
              alt={SITE.brandLogo.alt}
              style={{ opacity: 0 }}
              className="absolute inset-0 h-full w-full object-contain"
              draggable={false}
            />

            <img
              ref={ascentPartRef}
              src={intro.logo}
              alt=""
              aria-hidden="true"
              style={{
                clipPath: "inset(0% 100% 22% 0%)",
              }}
              className="absolute inset-0 h-full w-full object-contain"
              draggable={false}
            />

            <img
              ref={ahPartRef}
              src={intro.logo}
              alt=""
              aria-hidden="true"
              style={{
                clipPath: "inset(0% 44.4% 22% 55.6%)",
              }}
              className="absolute inset-0 h-full w-full object-contain"
              draggable={false}
            />

            {/* 11 exact clipped letter slices of PRODUCTIONS easing smoothly outward */}
            {PRODUCTIONS_SLICES.map((slice, idx) => (
              <img
                key={idx}
                ref={(el) => {
                  prodLetterRefs.current[idx] = el;
                }}
                src={intro.logo}
                alt=""
                aria-hidden="true"
                style={{
                  opacity: 0,
                  clipPath: slice.inset,
                }}
                className="absolute inset-0 h-full w-full object-contain"
                draggable={false}
              />
            ))}
          </>
        ) : (
          <img
            ref={fullLogoRef}
            src={intro.logo}
            alt={SITE.brandLogo.alt}
            style={{ opacity: 0 }}
            className="h-full w-full object-contain"
            draggable={false}
          />
        )}

        {/* Stationary Mask Container for Single Specular Light Sweep */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            WebkitMaskImage: `url(${intro.logo})`,
            maskImage: `url(${intro.logo})`,
            WebkitMaskSize: "contain",
            maskSize: "contain",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            maskPosition: "center",
          }}
        >
          <div
            ref={sweepBarRef}
            style={{
              opacity: 0,
              willChange: "transform, opacity",
              background:
                "linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.22) 25%, rgba(255,255,255,0.9) 50%, rgba(255,255,255,0.22) 75%, transparent 100%)",
            }}
            className="h-full w-1/2"
          />
        </div>
      </div>

      {/* Bottom-Right Skip Link */}
      {intro.allowSkip && (
        <div
          ref={uiControlsRef}
          className="absolute bottom-6 right-5 sm:bottom-8 sm:right-10 z-20"
        >
          <button
            type="button"
            onClick={finishIntro}
            aria-label="Skip opening intro"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-4 py-2 text-[10px] sm:text-[11px] font-light uppercase tracking-[0.26em] text-grey-200 backdrop-blur-md transition-colors hover:border-white/45 hover:text-white cursor-pointer"
          >
            <span>Skip</span>
            <span aria-hidden="true" className="text-[10px] text-grey-300">
              ✧
            </span>
          </button>
        </div>
      )}

      {/* Thin Silver Progress Line at Bottom */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 z-20 h-[2px] bg-white/10"
      >
        <div
          ref={progressRef}
          style={{ transform: "scaleX(0)", willChange: "transform" }}
          className="h-full w-full origin-left bg-gradient-to-r from-grey-500 via-grey-100 to-white"
        />
      </div>
    </div>
  );
}
