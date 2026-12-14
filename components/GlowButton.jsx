"use client";

import { useCallback } from "react";

/**
 * Interactive pill or gradient button/link with cursor-following radial sheen.
 * Updates CSS custom properties (--mx, --my) without triggering React re-renders.
 */
export default function GlowButton({
  as = "button",
  href,
  variant = "pill",
  className = "",
  children,
  onClick,
  ...props
}) {
  const handleMouseMove = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--mx", `${x}px`);
    e.currentTarget.style.setProperty("--my", `${y}px`);
  }, []);

  const baseClass =
    variant === "gradient" ? "glossy-gradient-btn" : "glossy-pill-btn";

  if (as === "a") {
    return (
      <a
        href={href}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        className={`${baseClass} inline-flex items-center justify-center rounded-full ${className}`}
        {...props}
      >
        <span className="relative z-10 inline-flex items-center gap-2.5">
          {children}
        </span>
      </a>
    );
  }

  return (
    <button
      type={props.type || "button"}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      className={`${baseClass} inline-flex items-center justify-center rounded-full cursor-pointer ${className}`}
      {...props}
    >
      <span className="relative z-10 inline-flex items-center gap-2.5">
        {children}
      </span>
    </button>
  );
}
