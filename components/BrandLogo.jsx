/* eslint-disable @next/next/no-img-element */
"use client";

import { SITE } from "@/data/site";

/**
 * Renders the transparent white Ascent Hour Productions brand logo
 * cleanly on dark surfaces without mix-blend-mode compositor overhead.
 */
export default function BrandLogo({
  variant = "full",
  className = "",
  priority = false,
  imgRef,
  ...props
}) {
  const isMark = variant === "mark";
  const src = isMark ? SITE.brandLogo.markSrc : SITE.brandLogo.src;

  return (
    <img
      ref={imgRef}
      src={src}
      alt={SITE.brandLogo.alt}
      width={isMark ? 512 : SITE.brandLogo.width}
      height={isMark ? 512 : SITE.brandLogo.height}
      decoding={priority ? "sync" : "async"}
      draggable={false}
      className={`block h-auto select-none object-contain ${className}`}
      {...props}
    />
  );
}
