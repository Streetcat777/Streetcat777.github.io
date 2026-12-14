"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { SITE } from "@/data/site";
import WaveLayers from "@/components/WaveLayers";
import SectionFooter from "@/components/SectionFooter";

/**
 * About Section:
 * - Layered drifting organic grey wave backdrop
 * - Brand narrative broken into rhythmic lines that reveal smoothly with blur/slide
 * - Frosted studio frame placeholder + 3 editable glass metric blocks
 */
export default function AboutSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    gsap.ticker.lagSmoothing(0);

    const lines = el.querySelectorAll(".about-line-reveal");
    const stats = el.querySelectorAll(".about-stat-card");
    gsap.set(lines, { y: 18, opacity: 0, filter: "blur(3px)" });
    gsap.set(stats, { y: 18, opacity: 0 });

    let linesDone = false;
    let statsDone = false;

    const linesWrap = el.querySelector(".about-lines-wrap");
    const statsWrap = el.querySelector(".about-stats-grid");

    const linesObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !linesDone) {
          linesDone = true;
          gsap.to(lines, {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.48,
            stagger: 0.05,
            ease: "power3.out",
            clearProps: "opacity,transform,filter",
          });
          linesObserver.disconnect();
        }
      },
      { rootMargin: "80px 0px", threshold: 0.01 }
    );

    const statsObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !statsDone) {
          statsDone = true;
          gsap.to(stats, {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.06,
            ease: "power3.out",
            clearProps: "opacity,transform",
          });
          statsObserver.disconnect();
        }
      },
      { rootMargin: "80px 0px", threshold: 0.01 }
    );

    if (linesWrap) linesObserver.observe(linesWrap);
    if (statsWrap) statsObserver.observe(statsWrap);

    return () => {
      linesObserver.disconnect();
      statsObserver.disconnect();
    };
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-label="About Ascent Hour Productions"
      className="relative overflow-hidden bg-grey-950 py-28 sm:py-36 lg:py-44"
    >
      <WaveLayers variant="about" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left 7 cols: Heading + Animated Line-by-Line Story */}
          <div className="lg:col-span-7">
            <p className="mb-4 text-[10px] sm:text-[11px] font-light uppercase tracking-[0.28em] text-grey-300">
              {SITE.about.eyebrow} <span aria-hidden="true">✧</span>
            </p>

            <h2 className="font-display font-normal text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-[-0.015em] chrome-text">
              {SITE.about.heading}
            </h2>

            <div className="about-lines-wrap mt-8 sm:mt-10 space-y-5">
              {SITE.about.lines.map((line, index) => (
                <p
                  key={index}
                  className={`about-line-reveal font-light leading-relaxed ${
                    index === 0
                      ? "text-lg sm:text-xl lg:text-2xl text-grey-50"
                      : "text-sm sm:text-base lg:text-[17px] text-grey-200"
                  }`}
                >
                  {line}
                </p>
              ))}
            </div>
          </div>

          {/* Right 5 cols: Editorial Studio Frame Placeholder */}
          <div className="lg:col-span-5 lg:pt-6">
            <div className="glass-panel relative overflow-hidden rounded-2xl p-3 sm:p-4">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-grey-900">
                <Image
                  src={SITE.about.media.still}
                  alt={SITE.about.media.alt}
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
              <div className="mt-3 flex items-center justify-between px-1 text-[10px] font-light uppercase tracking-[0.24em] text-grey-300">
                <span>{SITE.about.media.caption}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats Row */}
        <div className="about-stats-grid mt-16 sm:mt-20 grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6">
          {SITE.about.stats.map((stat) => (
            <div
              key={stat.label}
              className="about-stat-card glass-panel flex flex-col justify-between rounded-2xl px-7 py-7 sm:px-8 sm:py-8"
            >
              <span className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight chrome-text-subtle">
                {stat.value}
              </span>
              <div className="mt-4 border-t border-white/10 pt-3">
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-grey-100">
                  {stat.label}
                </p>
                <p className="mt-1 text-xs font-light text-grey-400">
                  {stat.note}
                </p>
              </div>
            </div>
          ))}
        </div>

        <SectionFooter
          pageNumber="04"
          sectionName="ABOUT"
          nextLabel="SERVICES"
          nextTargetId="services"
          className="mt-14 sm:mt-16"
        />
      </div>
    </section>
  );
}
