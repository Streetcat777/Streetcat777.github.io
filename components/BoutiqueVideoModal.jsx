"use client";

import { useEffect, useRef, useState } from "react";

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * Dedicated full-screen cinema modal for Boutique Works reels:
 * - Preserves exact 9:16 lightbox sizing (h-[64vh] sm:h-[70vh]).
 * - Displays small title, optional series line (only where provided),
 *   duration read dynamically from video metadata, and 1-2 sentence description.
 */
export default function BoutiqueVideoModal({ project, onClose }) {
  const closeBtnRef = useRef(null);
  const [liveMeta, setLiveMeta] = useState({ src: null, duration: null });

  useEffect(() => {
    if (!project) return;
    const prevFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    if (window.__ascentLenis) {
      window.__ascentLenis.stop();
    }
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      if (window.__ascentLenis) {
        window.__ascentLenis.start();
      }
      if (prevFocus && typeof prevFocus.focus === "function") {
        window.requestAnimationFrame(() => prevFocus.focus());
      }
    };
  }, [project, onClose]);

  if (!project) return null;

  const displayedDuration =
    project.duration ||
    (liveMeta.src === project.filmVideo ? liveMeta.duration : null);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} video player`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-grey-980/95 backdrop-blur-2xl p-4 sm:p-8 lg:p-12"
    >
      {/* Lightbox Top Bar */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 pb-4">
        <div className="flex flex-col min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 text-[10px] sm:text-xs font-light uppercase tracking-[0.24em] text-grey-300">
            <span>{project.number} ✧ BOUTIQUE</span>
            {project.series && (
              <>
                <span aria-hidden="true">·</span>
                <span>{project.series}</span>
              </>
            )}
            {displayedDuration && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{displayedDuration}</span>
              </>
            )}
          </div>
          <h3 className="mt-0.5 font-display text-2xl sm:text-3xl text-grey-50 truncate">
            {project.title}
          </h3>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close video player"
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/25 bg-white/[0.06] px-4 py-2 text-[11px] font-light uppercase tracking-[0.22em] text-grey-100 transition-colors hover:border-white hover:bg-white/[0.14] hover:text-white cursor-pointer"
        >
          <span>Close</span>
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      {/* Main Portrait 9:16 Video Frame (exact lightbox dimensions preserved) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center min-h-0"
      >
        <div className="relative aspect-[9/16] h-[64vh] sm:h-[70vh] max-w-full overflow-hidden rounded-xl border border-white/15 bg-black shadow-[0_30px_90px_rgba(0,0,0,0.9)]">
          <video
            key={project.id}
            src={project.filmVideo}
            controls
            autoPlay
            playsInline
            onLoadedMetadata={(e) => {
              const dur = formatDuration(e.currentTarget.duration);
              if (dur) {
                setLiveMeta({ src: project.filmVideo, duration: dur });
              }
            }}
            className="h-full w-full bg-black object-cover"
          />
        </div>
      </div>

      {/* Description & Metadata Footer (shown exclusively inside fullscreen player) */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 pt-4 text-xs text-grey-300">
        {project.description ? (
          <p className="max-w-2xl font-light leading-relaxed text-grey-200">
            {project.description}
          </p>
        ) : (
          <span />
        )}
        {displayedDuration && (
          <span className="text-[11px] uppercase tracking-[0.2em] text-grey-400 tabular-nums">
            Duration · {displayedDuration}
          </span>
        )}
      </div>
    </div>
  );
}
