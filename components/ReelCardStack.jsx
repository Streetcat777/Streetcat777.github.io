"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const DWELL_MS = 5000;
export const TRANSITION_MS = 1200;
export const HOVER_RESUME_DELAY_MS = 600;
export const TOUCH_RESUME_DELAY_MS = 3000;
export const REDUCED_MOTION_TRANSITION_MS = 300;
export const DECK_EASE = "cubic-bezier(0.22, 0.61, 0.36, 1)";

/**
 * Compute staggered stack transform, opacity & depth styling for N vertical 9:16 cards.
 * Uses only transform (translate3d, scale, rotateY) and opacity for GPU-smooth motion.
 */
function getDeckSlotStyle(depth, total, dragOffsetPx = 0) {
  if (depth === 0) {
    const rotateYDeg = (dragOffsetPx * 0.045).toFixed(2);
    return {
      transform: `translate3d(${dragOffsetPx}px, 38px, 0) scale(1) rotateY(${rotateYDeg}deg)`,
      opacity: 1,
      videoOpacity: 1,
      zIndex: 60,
    };
  }

  if (total <= 2) {
    return {
      transform: "translate3d(56%, 0px, 0) scale(0.92) rotateY(-4deg)",
      opacity: 0.88,
      videoOpacity: 0.62,
      zIndex: 50,
    };
  }

  const slotPresets = [
    { xPct: 24, yPx: 30, scale: 0.955, rotateY: -3, opacity: 0.92, videoOpacity: 0.68 },
    { xPct: 39, yPx: 22, scale: 0.91, rotateY: -5, opacity: 0.84, videoOpacity: 0.56 },
    { xPct: 51, yPx: 15, scale: 0.87, rotateY: -6.5, opacity: 0.76, videoOpacity: 0.46 },
    { xPct: 62, yPx: 8, scale: 0.835, rotateY: -8, opacity: 0.68, videoOpacity: 0.38 },
    { xPct: 71, yPx: 0, scale: 0.8, rotateY: -9.5, opacity: 0.6, videoOpacity: 0.32 },
  ];

  const presetIndex = Math.min(depth - 1, slotPresets.length - 1);
  const preset = slotPresets[presetIndex];

  return {
    transform: `translate3d(${preset.xPct}%, ${preset.yPx}px, 0) scale(${preset.scale}) rotateY(${preset.rotateY}deg)`,
    opacity: preset.opacity,
    videoOpacity: preset.videoOpacity,
    zIndex: Math.max(10, 60 - depth * 10),
  };
}

/**
 * Reusable Stacked-Card 9:16 Reel Deck used by G-RIGS and Boutique Works:
 * - Auto-advances every DWELL_MS with slow soft 2-phase deck tuck + crossfade.
 * - Pauses on hover, focus-within, touch, hidden tab, off-screen, or external modal.
 * - Strictly plays only the front reel and preloads only active & next reel.
 */
export default function ReelCardStack({
  items = [],
  badgeLabel = "G-RIGS",
  reelNoun = "reel",
  frontActionLabel = "Watch With Sound ✧",
  stageClassName = "grigs-reel-stage",
  align = "end",
  inView = false,
  nearView = inView,
  pausedByExternal = false,
  onSelectFrontItem,
  onActiveIndexChange,
  onVideoDuration,
}) {
  const reelVideoRefs = useRef([]);
  const progressBarRef = useRef(null);
  const dragRef = useRef({
    active: false,
    horizontal: false,
    startX: 0,
    startY: 0,
    lastX: 0,
  });
  const suppressClickRef = useRef(false);
  const elapsedRef = useRef(0);
  const hoverTimerRef = useRef(null);
  const touchTimerRef = useRef(null);
  const fadeOutTimerRef = useRef(null);
  const transitionEndTimerRef = useRef(null);

  const [tabVisible, setTabVisible] = useState(
    () => typeof document === "undefined" || document.visibilityState === "visible"
  );
  const [reducedMotion, setReducedMotion] = useState(false);
  const [frontIndex, setFrontIndex] = useState(0);
  const [transitionPhase, setTransitionPhase] = useState(null);
  const [isHovering, setIsHovering] = useState(false);
  const [hoverCooldown, setHoverCooldown] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [touchPaused, setTouchPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffsetX, setDragOffsetX] = useState(0);

  const count = items.length;
  const safeFrontIndex = count > 0 ? Math.min(frontIndex, count - 1) : 0;

  const isPaused =
    count < 2 ||
    !inView ||
    !tabVisible ||
    pausedByExternal ||
    isHovering ||
    hoverCooldown ||
    isFocusWithin ||
    isDragging ||
    touchPaused;

  const syncProgressDom = useCallback((ms) => {
    if (!progressBarRef.current) return;
    const ratio = Math.min(1, Math.max(0, ms / DWELL_MS));
    progressBarRef.current.style.transform = `scaleX(${ratio})`;
  }, []);

  const triggerTouchPause = useCallback(() => {
    setTouchPaused(true);
    if (touchTimerRef.current) window.clearTimeout(touchTimerRef.current);
    touchTimerRef.current = window.setTimeout(() => {
      setTouchPaused(false);
      touchTimerRef.current = null;
    }, TOUCH_RESUME_DELAY_MS);
  }, []);

  const goToReel = useCallback(
    (targetIdx) => {
      if (!count) return;
      const normalized = ((targetIdx % count) + count) % count;

      elapsedRef.current = 0;
      syncProgressDom(0);

      if (normalized === safeFrontIndex) return;

      if (fadeOutTimerRef.current) window.clearTimeout(fadeOutTimerRef.current);
      if (transitionEndTimerRef.current) window.clearTimeout(transitionEndTimerRef.current);

      const outgoingIdx = safeFrontIndex;
      setFrontIndex(normalized);
      onActiveIndexChange?.(normalized);

      if (reducedMotion) {
        setTransitionPhase({ exitingIdx: outgoingIdx, stage: "fadeOut" });
        transitionEndTimerRef.current = window.setTimeout(() => {
          setTransitionPhase(null);
          transitionEndTimerRef.current = null;
        }, REDUCED_MOTION_TRANSITION_MS);
        return;
      }

      const fadeOutMs = Math.round(TRANSITION_MS * 0.58);
      setTransitionPhase({ exitingIdx: outgoingIdx, stage: "fadeOut" });

      fadeOutTimerRef.current = window.setTimeout(() => {
        setTransitionPhase({ exitingIdx: outgoingIdx, stage: "tuck" });
        fadeOutTimerRef.current = null;
      }, fadeOutMs);

      transitionEndTimerRef.current = window.setTimeout(() => {
        setTransitionPhase(null);
        transitionEndTimerRef.current = null;
      }, TRANSITION_MS);
    },
    [count, onActiveIndexChange, reducedMotion, safeFrontIndex, syncProgressDom]
  );

  const stepReel = useCallback(
    (delta) => {
      if (!count) return;
      goToReel(safeFrontIndex + delta);
    },
    [count, goToReel, safeFrontIndex]
  );

  useEffect(() => {
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => setReducedMotion(motionMq.matches);
    const onVisibilityChange = () =>
      setTabVisible(document.visibilityState === "visible");

    onMotionChange();
    onVisibilityChange();

    motionMq.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      motionMq.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
      if (touchTimerRef.current) window.clearTimeout(touchTimerRef.current);
      if (fadeOutTimerRef.current) window.clearTimeout(fadeOutTimerRef.current);
      if (transitionEndTimerRef.current) window.clearTimeout(transitionEndTimerRef.current);
    };
  }, []);

  // Play strictly the active front reel when visible; pause all non-front reels cleanly
  useEffect(() => {
    if (!count) return;
    const canPlayFront = inView && !pausedByExternal && tabVisible;

    reelVideoRefs.current.forEach((v, idx) => {
      if (!v) return;
      if (idx === safeFrontIndex && canPlayFront) {
        if (v.paused) v.play().catch(() => {});
      } else if (v.readyState >= 2 && !v.paused) {
        v.pause();
      }
    });
  }, [count, safeFrontIndex, inView, pausedByExternal, tabVisible]);

  // Smooth rAF auto-play loop with frozen elapsed resume & active pill progress bar
  useEffect(() => {
    syncProgressDom(elapsedRef.current);
    if (isPaused) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const delta = Math.min(200, Math.max(0, now - lastTime));
      lastTime = now;
      elapsedRef.current += delta;

      if (elapsedRef.current >= DWELL_MS) {
        elapsedRef.current = 0;
        syncProgressDom(0);
        goToReel(safeFrontIndex + 1);
        return;
      }

      syncProgressDom(elapsedRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isPaused, safeFrontIndex, goToReel, syncProgressDom]);

  const handleDeckPointerEnter = (e) => {
    if (e.pointerType === "touch") return;
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setHoverCooldown(false);
    setIsHovering(true);
  };

  const handleDeckPointerLeave = (e) => {
    if (e.pointerType === "touch") return;
    setIsHovering(false);
    setHoverCooldown(true);
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => {
      setHoverCooldown(false);
      hoverTimerRef.current = null;
    }, HOVER_RESUME_DELAY_MS);
  };

  const handleDeckFocusCapture = (e) => {
    try {
      if (e.target?.matches?.(":focus-visible")) {
        setIsFocusWithin(true);
      }
    } catch {}
  };

  const handleDeckBlurCapture = (e) => {
    const container = e.currentTarget;
    if (!e.relatedTarget || !container.contains(e.relatedTarget)) {
      setIsFocusWithin(false);
    }
  };

  const handleStagePointerDown = (e) => {
    if (e.pointerType === "touch") {
      triggerTouchPause();
    }
    if (count < 2) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    dragRef.current = {
      active: true,
      horizontal: false,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
    };

    const onMove = (moveEvt) => {
      if (!dragRef.current.active) return;
      const dx = moveEvt.clientX - dragRef.current.startX;
      const dy = moveEvt.clientY - dragRef.current.startY;
      dragRef.current.lastX = moveEvt.clientX;

      if (!dragRef.current.horizontal) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
          dragRef.current.horizontal = true;
          setIsDragging(true);
        } else if (Math.abs(dy) > 14) {
          dragRef.current.active = false;
          cleanup();
          return;
        }
      }

      if (dragRef.current.horizontal) {
        const clamped = Math.max(-110, Math.min(110, dx * 0.65));
        setDragOffsetX(clamped);
      }
    };

    const onEnd = (endEvt) => {
      const wasHorizontal = dragRef.current.horizontal;
      const dx = dragRef.current.lastX - dragRef.current.startX;
      dragRef.current.active = false;
      dragRef.current.horizontal = false;

      if (endEvt?.pointerType === "touch") {
        triggerTouchPause();
      }

      if (wasHorizontal) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 120);
        if (dx <= -40) {
          stepReel(1);
        } else if (dx >= 40) {
          stepReel(-1);
        }
      }

      setIsDragging(false);
      setDragOffsetX(0);
      cleanup();
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onEnd, { passive: true });
    window.addEventListener("pointercancel", onEnd, { passive: true });
  };

  const handleCardClick = (item, idx) => {
    if (suppressClickRef.current) return;
    if (idx === safeFrontIndex) {
      onSelectFrontItem?.(item, idx);
    } else {
      goToReel(idx);
    }
  };

  if (!count) return null;

  const isEnd = align === "end";

  return (
    <div
      onPointerEnter={handleDeckPointerEnter}
      onPointerLeave={handleDeckPointerLeave}
      onFocusCapture={handleDeckFocusCapture}
      onBlurCapture={handleDeckBlurCapture}
      className={`flex flex-col justify-center w-full min-w-0 ${
        isEnd ? "items-center lg:items-end" : "items-center"
      }`}
    >
      <div
        onPointerDown={handleStagePointerDown}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            stepReel(-1);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            stepReel(1);
          }
        }}
        className={`${stageClassName} relative select-none ${
          isEnd ? "mx-auto lg:mx-0 lg:mr-2" : "mx-auto"
        }`}
        style={{
          width: `calc(var(--reel-h) * 0.5625 * ${count > 2 ? 1.61 : 1.56})`,
          height: "calc(var(--reel-h) + 38px)",
          touchAction: "pan-y",
          perspective: "1200px",
        }}
      >
        {items.map((item, idx) => {
          const depth = (idx - safeFrontIndex + count) % count;
          const isFront = depth === 0;
          const isNext = depth === 1;
          const isExitingFadeOut =
            transitionPhase?.exitingIdx === idx &&
            transitionPhase.stage === "fadeOut";
          const reelNumber = item.number || String(idx + 1).padStart(2, "0");
          const label = item.label || item.title || `${badgeLabel} ${reelNumber}`;
          const itemBadge = item.badge || badgeLabel;
          const slot = getDeckSlotStyle(depth, count, isFront ? dragOffsetX : 0);

          let cardTransform = slot.transform;
          let cardOpacity = slot.opacity;
          let cardZ = slot.zIndex;
          let videoOpacity = slot.videoOpacity;
          let cardTransition = `transform ${TRANSITION_MS}ms ${DECK_EASE}, opacity ${TRANSITION_MS}ms ${DECK_EASE}`;
          let videoTransition = `opacity ${TRANSITION_MS}ms ${DECK_EASE}, transform 700ms ${DECK_EASE}`;

          if (reducedMotion) {
            cardTransform = "translate3d(0%, 38px, 0) scale(1)";
            cardOpacity = isFront ? 1 : 0;
            cardZ = isFront ? 60 : isExitingFadeOut ? 65 : 10;
            videoOpacity = isFront ? 1 : 0;
            cardTransition = `opacity ${REDUCED_MOTION_TRANSITION_MS}ms ease`;
            videoTransition = `opacity ${REDUCED_MOTION_TRANSITION_MS}ms ease`;
          } else if (isFront && isDragging) {
            cardTransition = "none";
          } else if (isExitingFadeOut) {
            const fadeOutMs = Math.round(TRANSITION_MS * 0.58);
            cardTransform =
              "translate3d(46%, 14px, 0) scale(0.86) rotateY(-7deg)";
            cardOpacity = 0;
            cardZ = 65;
            videoOpacity = 0.16;
            cardTransition = `transform ${fadeOutMs}ms ${DECK_EASE}, opacity ${fadeOutMs}ms ${DECK_EASE}`;
            videoTransition = `opacity ${fadeOutMs}ms ${DECK_EASE}`;
          } else if (
            transitionPhase?.exitingIdx === idx &&
            transitionPhase.stage === "tuck"
          ) {
            const tuckMs = Math.round(TRANSITION_MS * 0.42);
            cardTransition = `transform ${tuckMs}ms ${DECK_EASE}, opacity ${tuckMs}ms ${DECK_EASE}`;
            videoTransition = `opacity ${tuckMs}ms ${DECK_EASE}`;
          }

          const shouldAttachVideo =
            nearView &&
            (isFront || isNext || transitionPhase?.exitingIdx === idx);

          return (
            <button
              key={item.src}
              type="button"
              onClick={() => handleCardClick(item, idx)}
              aria-label={
                isFront
                  ? `Watch ${reelNumber} · ${itemBadge} (${label}) fullscreen with sound`
                  : `Bring ${reelNumber} · ${itemBadge} (${label}) to front`
              }
              style={{
                width: "calc(var(--reel-h) * 0.5625)",
                height: "var(--reel-h)",
                transform: cardTransform,
                opacity: cardOpacity,
                zIndex: cardZ,
                transition: cardTransition,
                pointerEvents:
                  reducedMotion && !isFront ? "none" : "auto",
              }}
              className={`group absolute left-0 top-0 origin-center overflow-hidden rounded-lg border bg-grey-950 text-left ${
                isFront
                  ? "border-white/60 shadow-[0_30px_84px_rgba(0,0,0,0.88)] cursor-grab active:cursor-grabbing"
                  : depth === 1
                    ? "border-white/30 shadow-[0_22px_54px_rgba(0,0,0,0.75)] cursor-pointer"
                    : "border-white/20 shadow-[0_18px_44px_rgba(0,0,0,0.7)] cursor-pointer"
              }`}
            >
              <video
                ref={(el) => {
                  reelVideoRefs.current[idx] = el;
                }}
                src={shouldAttachVideo ? `${item.src}#t=0.05` : undefined}
                poster={item.poster || undefined}
                muted
                loop
                playsInline
                preload={
                  shouldAttachVideo ? (isFront ? "auto" : "metadata") : "none"
                }
                onLoadedMetadata={(e) => {
                  if (Number.isFinite(e.currentTarget.duration)) {
                    onVideoDuration?.(idx, e.currentTarget.duration);
                  }
                }}
                onLoadedData={(e) => {
                  const vid = e.currentTarget;
                  if (Number.isFinite(vid.duration)) {
                    onVideoDuration?.(idx, vid.duration);
                  }
                  if (isFront && inView && !pausedByExternal && tabVisible) {
                    vid.play().catch(() => {});
                  } else if (!vid.paused) {
                    vid.pause();
                  }
                }}
                style={{
                  opacity: videoOpacity,
                  transition: videoTransition,
                }}
                aria-label={`${reelNumber} · ${itemBadge} (${label}) vertical showcase loop`}
                className="h-full w-full object-cover group-hover:scale-[1.025] pointer-events-none"
              />

              {/* Subtle outer top tag */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-0 flex items-center bg-gradient-to-b from-black/75 via-black/25 to-transparent ${
                  isFront
                    ? "justify-between gap-2 px-3.5 py-3"
                    : "justify-end px-2 py-2.5"
                }`}
              >
                <span className="text-[9.5px] sm:text-[10px] font-light uppercase tracking-[0.22em] text-grey-100 truncate">
                  {isFront || count <= 2 ? `${reelNumber} · ${itemBadge}` : reelNumber}
                </span>
              </div>

              {/* Clean hover prompt */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-3 transition-opacity duration-300 ${
                  isFront ? "left-3" : "right-2.5"
                } opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100`}
              >
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/40 bg-black/75 px-3 py-1 text-[9.5px] font-light uppercase tracking-[0.2em] text-white backdrop-blur-md">
                  {isFront ? frontActionLabel : `Select ${reelNumber} ✧`}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {count > 1 && (
        <div
          className={`mt-3 flex flex-wrap items-center gap-1.5 ${
            isEnd ? "justify-center lg:justify-end lg:mr-2" : "justify-center"
          }`}
        >
          <button
            type="button"
            onClick={(e) => {
              if (e.nativeEvent?.pointerType === "touch") triggerTouchPause();
              stepReel(-1);
            }}
            aria-label={`Previous ${reelNoun}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/50 text-xs text-grey-300 transition-colors hover:border-white/60 hover:text-white cursor-pointer"
          >
            ‹
          </button>

          {items.map((item, idx) => {
            const num = item.number || String(idx + 1).padStart(2, "0");
            const isSelected = idx === safeFrontIndex;
            const itemBadge = item.badge || badgeLabel;
            return (
              <button
                key={item.src}
                type="button"
                onClick={(e) => {
                  if (e.nativeEvent?.pointerType === "touch") triggerTouchPause();
                  goToReel(idx);
                }}
                aria-label={`Select ${reelNoun} ${num} · ${itemBadge}`}
                aria-pressed={isSelected}
                className={`relative overflow-hidden inline-flex h-7 items-center justify-center rounded-full border px-2.5 text-[10px] font-light tracking-[0.18em] transition-colors duration-300 cursor-pointer ${
                  isSelected
                    ? "border-white/75 bg-white/15 text-white shadow-[0_0_16px_rgba(255,255,255,0.16)]"
                    : "border-white/20 bg-black/45 text-grey-300 hover:border-white/50 hover:text-white"
                }`}
              >
                <span className="relative z-10">{num}</span>
                {isSelected && (
                  <span
                    ref={progressBarRef}
                    aria-hidden="true"
                    style={{ transform: "scaleX(0)" }}
                    className="pointer-events-none absolute inset-x-1.5 bottom-[3px] h-[2px] origin-left rounded-full bg-white/85"
                  />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={(e) => {
              if (e.nativeEvent?.pointerType === "touch") triggerTouchPause();
              stepReel(1);
            }}
            aria-label={`Next ${reelNoun}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/50 text-xs text-grey-300 transition-colors hover:border-white/60 hover:text-white cursor-pointer"
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
