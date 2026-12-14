"use client";

import { useEffect, useRef } from "react";
import { resolveEmbedUrl } from "@/data/projects";

/**
 * Fullscreen cinema lightbox supporting local MP4 films or YouTube/Vimeo embeds.
 * Handles Escape key closing, body scroll lock, and clean playback teardown.
 */
export default function VideoLightbox({ project, onClose }) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!project) return;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [project, onClose]);

  if (!project) return null;

  const isEmbed = project.lightboxType === "embed" && Boolean(project.embedUrl);
  const embedSrc = isEmbed ? resolveEmbedUrl(project.embedUrl) : "";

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
        <div className="flex flex-col">
          <span className="text-[10px] sm:text-xs font-light uppercase tracking-[0.26em] text-grey-300">
            {project.number} ✧ {project.category}
            {project.duration ? ` · ${project.duration}` : ""}
          </span>
          <h3 className="font-display text-2xl sm:text-3xl text-grey-50">
            {project.title}
          </h3>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close video lightbox"
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.06] px-4 py-2 text-[11px] font-light uppercase tracking-[0.22em] text-grey-100 transition-colors hover:border-white hover:bg-white/[0.14] hover:text-white cursor-pointer"
        >
          <span>Close</span>
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      {/* Main Cinema Frame (adapts smoothly to 9:16 portrait reels or 16:9 widescreen films) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center min-h-0"
      >
        <div
          className={`relative overflow-hidden rounded-xl border border-white/15 bg-black shadow-[0_30px_90px_rgba(0,0,0,0.9)] ${
            project.aspectRatio === "portrait"
              ? "aspect-[9/16] h-[64vh] sm:h-[70vh] max-w-full"
              : "aspect-video w-full max-w-[min(100%,calc(68vh*16/9))] max-h-[68vh]"
          }`}
        >
          {isEmbed ? (
            <iframe
              src={embedSrc}
              title={project.title}
              className="h-full w-full"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              key={project.id}
              src={project.filmVideo}
              poster={
                project.aspectRatio === "portrait"
                  ? project.thumbA
                  : project.backgroundPoster
              }
              controls
              autoPlay
              playsInline
              className={`h-full w-full bg-black ${
                project.aspectRatio === "portrait"
                  ? "object-cover"
                  : "object-contain"
              }`}
            />
          )}
        </div>
      </div>

      {/* Lightbox Footer Metadata */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 pt-4 text-xs text-grey-300">
        <p className="max-w-2xl font-light text-grey-200">{project.blurb}</p>
        <span className="text-[11px] uppercase tracking-[0.2em] text-grey-400">
          {project.client} · {project.year}
        </span>
      </div>
    </div>
  );
}
