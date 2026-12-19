"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SITE } from "@/data/site";
import WaveLayers from "@/components/WaveLayers";
import SectionFooter from "@/components/SectionFooter";

/**
 * About Section:
 * - Layered drifting organic grey wave backdrop
 * - Balanced asymmetric editorial layout with studio heading and animated narrative lines
 */
export default function AboutSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const lines = el.querySelectorAll(".about-line-reveal");
    gsap.set(lines, { y: 14, opacity: 0 });

    let linesCtx;
    let linesDone = false;

    const linesWrap = el.querySelector(".about-lines-wrap");

    const revealLines = () => {
      if (linesDone) return;
      linesDone = true;
      linesCtx = gsap.context(() => {
        gsap.to(lines, {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.05,
          ease: "power3.out",
          clearProps: "opacity,transform",
        });
      }, sectionRef);
      linesObserver.disconnect();
    };

    const linesObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
          revealLines();
        }
      },
      { rootMargin: "160px 0px", threshold: 0.01 }
    );

    if (linesWrap) linesObserver.observe(linesWrap);

    const onScrollSafety = () => {
      if (!linesDone && linesWrap && linesWrap.getBoundingClientRect().top <= window.innerHeight + 160) {
        revealLines();
      }
      if (linesDone) {
        window.removeEventListener("scroll", onScrollSafety);
      }
    };
    window.addEventListener("scroll", onScrollSafety, { passive: true });

    return () => {
      linesObserver.disconnect();
      window.removeEventListener("scroll", onScrollSafety);
      linesCtx?.revert();
    };
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-label="About Ascent Hour Productions"
      className="relative overflow-hidden bg-grey-950 py-24 sm:py-32 lg:py-36"
    >
      <WaveLayers variant="about" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-start gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left 5 cols: Eyebrow + Chrome Display Heading */}
          <div className="lg:col-span-5">
            <p className="mb-4 text-[10px] sm:text-[11px] font-light uppercase tracking-[0.28em] text-grey-300">
              {SITE.about.eyebrow} <span aria-hidden="true">✧</span>
            </p>

            <h2 className="font-display font-normal text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-[-0.015em] chrome-text">
              {SITE.about.heading}
            </h2>

            <div
              aria-hidden="true"
              className="mt-6 h-px w-16 bg-gradient-to-r from-white/30 to-transparent sm:mt-8"
            />
          </div>

          {/* Right 7 cols: Animated Line-by-Line Studio Narrative */}
          <div className="lg:col-span-7 lg:pt-8">
            <div className="about-lines-wrap max-w-2xl space-y-5 sm:space-y-6">
              {SITE.about.lines.map((line, index) => (
                <p
                  key={index}
                  className={`about-line-reveal font-light leading-relaxed ${
                    index === 0
                      ? "text-lg sm:text-xl lg:text-[22px] text-grey-50"
                      : "text-sm sm:text-base lg:text-[17px] text-grey-200"
                  }`}
                >
                  {line}
                </p>
              ))}
            </div>

            <div className="about-line-reveal mt-8 sm:mt-9">
              <a
                href={SITE.footer.companyProfileHref || "/company-profile/"}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-white/30 bg-transparent px-7 py-3 text-[11px] sm:text-xs font-normal uppercase tracking-[0.2em] text-grey-100 transition-[background-color,border-color,color] duration-300 ease-out motion-reduce:transition-none hover:border-white hover:bg-white hover:text-[#0a0a0a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]"
              >
                <span>View Company Profile</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-300 ease-out motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
              </a>
            </div>
          </div>
        </div>

        <SectionFooter
          pageNumber="04"
          sectionName="ABOUT"
          nextLabel="SERVICES"
          nextTargetId="services"
          className="mt-16 sm:mt-20 lg:mt-24"
        />
      </div>
    </section>
  );
}
