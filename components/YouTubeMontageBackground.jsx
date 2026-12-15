"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/**
 * Global queue/loader for the official YouTube IFrame Player API.
 * Safe against strict mode double mounts and multiple callers.
 */
let ytApiPromise = null;
function loadYouTubeIframeApi() {
  if (typeof window === "undefined") return Promise.reject();
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === "function") prevReady();
      resolve(window.YT);
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

/**
 * Pick the next valid non-failed video index from the pool.
 */
function pickNextIndex(currentIndex, videoIds, failedSet) {
  for (let offset = 1; offset <= videoIds.length; offset++) {
    const candidate = (currentIndex + offset) % videoIds.length;
    if (!failedSet.has(videoIds[candidate])) {
      return candidate;
    }
  }
  return currentIndex;
}

/**
 * Full-bleed blurred YouTube montage background:
 * - Desktop: Dual YT.Player slots (one playing muted from mid-video start,
 *   second hidden slot preloading the next ID, seamless 1.2s crossfade ~9s loop).
 * - Hover override: Switches seamlessly to hovered Featured YouTube ID.
 * - Mobile / Reduced Motion / Fallback: Static blurred poster with subtle Ken Burns
 *   (no YT script overhead on mobile devices).
 * - Pauses automatically when #g-rigs leaves the viewport or modal opens.
 */
export default function YouTubeMontageBackground({
  videoIds,
  overrideId = null,
  inView = true,
  pausedByModal = false,
}) {
  const [isDesktop, setIsDesktop] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeSlot, setActiveSlot] = useState(0);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [apiReady, setApiReady] = useState(false);
  const [hasPlayingFrame, setHasPlayingFrame] = useState(false);

  const slot0Ref = useRef(null);
  const slot1Ref = useRef(null);
  const playersRef = useRef([null, null]);
  const slotIdsRef = useRef(["", ""]);
  const activeSlotRef = useRef(0);
  const activeIdxRef = useRef(0);
  const failedIdsRef = useRef(new Set());
  const soughtRef = useRef([false, false]);
  const inViewRef = useRef(inView && !pausedByModal);

  useEffect(() => {
    inViewRef.current = inView && !pausedByModal && document.visibilityState === "visible";
  }, [inView, pausedByModal]);

  useEffect(() => {
    const desktopMq = window.matchMedia("(min-width: 768px)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      setIsDesktop(desktopMq.matches && window.innerWidth >= 768);
      setReducedMotion(motionMq.matches);
    };
    sync();

    desktopMq.addEventListener("change", sync);
    motionMq.addEventListener("change", sync);
    window.addEventListener("resize", sync);
    return () => {
      desktopMq.removeEventListener("change", sync);
      motionMq.removeEventListener("change", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  const fallbackPosterId = useMemo(
    () => overrideId || videoIds[activeVideoIndex] || videoIds[0],
    [overrideId, videoIds, activeVideoIndex]
  );

  // Initialize dual YT.Player instances once on desktop (skip when reduced motion)
  useEffect(() => {
    if (!isDesktop || reducedMotion || !videoIds.length) return;
    let cancelled = false;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !slot0Ref.current || !slot1Ref.current) return;

        const makePlayer = (el, slotIdx) =>
          new YT.Player(el, {
            videoId: videoIds[slotIdx % videoIds.length],
            playerVars: {
              autoplay: slotIdx === 0 && inViewRef.current ? 1 : 0,
              mute: 1,
              controls: 0,
              playsinline: 1,
              rel: 0,
              iv_load_policy: 3,
              modestbranding: 1,
              disablekb: 1,
              fs: 0,
              origin: window.location.origin,
            },
            events: {
              onReady: (e) => {
                if (cancelled) return;
                e.target.mute();
                if (slotIdx === 0) {
                  slotIdsRef.current[0] = videoIds[0];
                  soughtRef.current[0] = false;
                  if (inViewRef.current) {
                    e.target.loadVideoById({ videoId: videoIds[0], startSeconds: 18 });
                  }
                  const nextIdx = pickNextIndex(0, videoIds, failedIdsRef.current);
                  const nextId = videoIds[nextIdx];
                  const p1 = playersRef.current[1];
                  if (p1 && typeof p1.cueVideoById === "function") {
                    slotIdsRef.current[1] = nextId;
                    soughtRef.current[1] = false;
                    p1.cueVideoById({ videoId: nextId, startSeconds: 18 });
                  }
                  setApiReady(true);
                } else {
                  const nextIdx = pickNextIndex(0, videoIds, failedIdsRef.current);
                  slotIdsRef.current[1] = videoIds[nextIdx];
                  e.target.cueVideoById({ videoId: videoIds[nextIdx], startSeconds: 18 });
                }
              },
              onStateChange: (e) => {
                if (cancelled) return;
                const state = e.data;
                if (state === YT.PlayerState.PLAYING) {
                  // Only keep the currently active slot playing; keep standby paused
                  if (slotIdx !== activeSlotRef.current || !inViewRef.current) {
                    e.target.pauseVideo();
                    return;
                  }
                  setHasPlayingFrame(true);
                  // Adjust once to dynamic mid-video timestamp if video duration is long enough
                  if (!soughtRef.current[slotIdx]) {
                    soughtRef.current[slotIdx] = true;
                    const dur = e.target.getDuration?.() || 0;
                    if (dur > 35 && (e.target.getCurrentTime?.() || 0) < dur * 0.25) {
                      e.target.seekTo(Math.floor(dur * 0.36), true);
                    }
                  }
                } else if (state === YT.PlayerState.ENDED && slotIdx === activeSlotRef.current) {
                  // Restart from early mid-point so clip never stalls before crossfade
                  e.target.seekTo(8, true);
                  e.target.playVideo();
                }
              },
              onError: () => {
                if (cancelled) return;
                const badId = slotIdsRef.current[slotIdx];
                if (badId) failedIdsRef.current.add(badId);

                const safeNextIdx = pickNextIndex(
                  activeIdxRef.current,
                  videoIds,
                  failedIdsRef.current
                );
                const safeId = videoIds[safeNextIdx];
                if (!safeId || failedIdsRef.current.has(safeId)) return;

                if (slotIdx === activeSlotRef.current) {
                  activeIdxRef.current = safeNextIdx;
                  setActiveVideoIndex(safeNextIdx);
                  slotIdsRef.current[slotIdx] = safeId;
                  soughtRef.current[slotIdx] = false;
                  e.target.loadVideoById({ videoId: safeId, startSeconds: 14 });
                } else {
                  slotIdsRef.current[slotIdx] = safeId;
                  e.target.cueVideoById({ videoId: safeId, startSeconds: 14 });
                }
              },
            },
          });

        playersRef.current[0] = makePlayer(slot0Ref.current, 0);
        playersRef.current[1] = makePlayer(slot1Ref.current, 1);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      playersRef.current.forEach((p) => {
        try {
          p?.destroy?.();
        } catch {}
      });
      playersRef.current = [null, null];
      setApiReady(false);
    };
  }, [isDesktop, reducedMotion, videoIds]);

  // Pause/Resume active YouTube player when section view, modal, or tab visibility changes
  useEffect(() => {
    if (!apiReady) return;

    const syncVisibility = () => {
      const shouldPlay =
        inView && !pausedByModal && document.visibilityState === "visible";
      const curSlot = activeSlotRef.current;
      const curPlayer = playersRef.current[curSlot];
      const otherPlayer = playersRef.current[1 - curSlot];

      try {
        otherPlayer?.pauseVideo?.();
        if (shouldPlay) {
          curPlayer?.mute?.();
          curPlayer?.playVideo?.();
        } else {
          curPlayer?.pauseVideo?.();
        }
      } catch {}
    };

    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, [apiReady, inView, pausedByModal]);

  // Handle hover thumbnail override OR automatic ~9s cycling with 1.2s crossfade
  useEffect(() => {
    if (!apiReady || !inView || pausedByModal) return;

    const switchToVideo = (targetId, nextIdxIfAuto = null) => {
      const fromSlot = activeSlotRef.current;
      const toSlot = 1 - fromSlot;
      const toPlayer = playersRef.current[toSlot];
      const fromPlayer = playersRef.current[fromSlot];
      if (!toPlayer || failedIdsRef.current.has(targetId)) return;

      activeSlotRef.current = toSlot;
      setActiveSlot(toSlot);
      if (nextIdxIfAuto !== null) {
        activeIdxRef.current = nextIdxIfAuto;
        setActiveVideoIndex(nextIdxIfAuto);
      }

      try {
        soughtRef.current[toSlot] = false;
        if (slotIdsRef.current[toSlot] !== targetId) {
          slotIdsRef.current[toSlot] = targetId;
          toPlayer.loadVideoById({ videoId: targetId, startSeconds: 18 });
        } else {
          toPlayer.playVideo();
        }
      } catch {}

      // After 1.2s opacity crossfade finishes, pause outgoing iframe & preload next one
      return window.setTimeout(() => {
        try {
          fromPlayer?.pauseVideo?.();
          const upcomingIdx = pickNextIndex(
            activeIdxRef.current,
            videoIds,
            failedIdsRef.current
          );
          const upcomingId = videoIds[upcomingIdx];
          if (upcomingId && upcomingId !== targetId) {
            slotIdsRef.current[fromSlot] = upcomingId;
            soughtRef.current[fromSlot] = false;
            fromPlayer?.cueVideoById?.({ videoId: upcomingId, startSeconds: 18 });
          }
        } catch {}
      }, 1250);
    };

    if (overrideId) {
      if (slotIdsRef.current[activeSlotRef.current] === overrideId) {
        try {
          playersRef.current[activeSlotRef.current]?.playVideo?.();
        } catch {}
        return;
      }
      const fadeTimer = switchToVideo(overrideId);
      return () => {
        if (fadeTimer) window.clearTimeout(fadeTimer);
      };
    }

    let pendingFadeCleanup;
    const cycleTimer = window.setInterval(() => {
      const nextIdx = pickNextIndex(
        activeIdxRef.current,
        videoIds,
        failedIdsRef.current
      );
      const nextId = videoIds[nextIdx];
      if (nextId) {
        pendingFadeCleanup = switchToVideo(nextId, nextIdx);
      }
    }, 9000);

    return () => {
      window.clearInterval(cycleTimer);
      if (pendingFadeCleanup) window.clearTimeout(pendingFadeCleanup);
    };
  }, [apiReady, inView, pausedByModal, overrideId, videoIds]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none bg-[#0a0a0a]"
    >
      {/* Blurred YouTube Poster + Dual Crossfade Layer with Ken Burns & Cinematic Grade */}
      <div
        className={`absolute inset-0 ${reducedMotion ? "" : "kenburns-montage"}`}
        style={{
          filter: "blur(18px) brightness(0.45) saturate(1.1)",
          transform: "scale(1.15)",
        }}
      >
        {/* Static blurred poster fallback (mobile always + desktop instant pre-YT backdrop) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://i.ytimg.com/vi/${fallbackPosterId}/hqdefault.jpg`}
          alt=""
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            isDesktop && hasPlayingFrame ? "opacity-65" : "opacity-100"
          }`}
        />

        {/* Desktop-only Dual YouTube Players (1 playing at a time, 1.2s opacity crossfade) */}
        {isDesktop && !reducedMotion && (
          <div key="yt-desktop-wrapper" className="absolute inset-0">
            <div
              className={`absolute inset-0 flex items-center justify-center overflow-hidden transition-opacity duration-[1200ms] ease-in-out ${
                activeSlot === 0 ? "opacity-100" : "opacity-0"
              }`}
            >
              <div className="aspect-video min-h-full min-w-full w-[177.78vh] h-[56.25vw] shrink-0">
                <div ref={slot0Ref} className="h-full w-full" />
              </div>
            </div>

            <div
              className={`absolute inset-0 flex items-center justify-center overflow-hidden transition-opacity duration-[1200ms] ease-in-out ${
                activeSlot === 1 ? "opacity-100" : "opacity-0"
              }`}
            >
              <div className="aspect-video min-h-full min-w-full w-[177.78vh] h-[56.25vw] shrink-0">
                <div ref={slot1Ref} className="h-full w-full" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Dark Vignette & Contrast Veil guaranteeing white serif/sans readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 70% at 50% 48%, rgba(10,10,10,0.18) 0%, rgba(10,10,10,0.62) 72%, rgba(8,8,8,0.88) 100%)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-black/35" />

      {/* Subtle Film Grain */}
      <div className="film-grain absolute inset-0" />
    </div>
  );
}
