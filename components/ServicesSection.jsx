"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SITE } from "@/data/site";
import WaveLayers from "@/components/WaveLayers";
import SectionFooter from "@/components/SectionFooter";

function ServiceIcon({ name }) {
  const common = {
    className: "h-6 w-6 text-grey-100",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.4",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };

  switch (name) {
    case "aperture":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M14.31 8l5.74 9.94M9.69 8h11.48M7.38 12l5.74-9.94M9.69 16L3.95 6.06M14.31 16H2.83M16.62 12l-5.74 9.94" />
        </svg>
      );
    case "cinema":
      return (
        <svg {...common}>
          <rect x="2" y="6" width="14" height="12" rx="2" />
          <path d="M16 10l6-3v10l-6-3z" />
          <circle cx="7" cy="12" r="2" />
        </svg>
      );
    case "lens":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2" />
        </svg>
      );
    case "frame":
      return (
        <svg {...common}>
          <path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3" />
          <rect x="7" y="8" width="10" height="8" rx="1" />
        </svg>
      );
    case "motion":
      return (
        <svg {...common}>
          <rect x="7" y="3" width="10" height="18" rx="2" />
          <path d="M10.5 9.5l4 2.5-4 2.5v-5z" />
        </svg>
      );
    case "waveform":
    default:
      return (
        <svg {...common}>
          <path d="M3 12h3l2-6 4 12 3-9 2 3h4" />
        </svg>
      );
  }
}

/**
 * Services Section:
 * 6 monochrome frosted glass cards over soft drifting wave shapes.
 */
export default function ServicesSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const cards = el.querySelectorAll(".service-card");
    const grid = el.querySelector(".services-grid");
    let ctx;
    let done = false;

    const triggerReveal = () => {
      if (done) return;
      done = true;
      ctx = gsap.context(() => {
        gsap.to(cards, {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.04,
          ease: "power3.out",
          clearProps: "opacity,transform",
        });
      }, sectionRef);
      observer.disconnect();
      window.removeEventListener("scroll", onScrollSafety);
    };

    gsap.set(cards, { y: 16, opacity: 0 });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
          triggerReveal();
        }
      },
      { rootMargin: "200px 0px", threshold: 0.01 }
    );

    const onScrollSafety = () => {
      if (!done && grid && grid.getBoundingClientRect().top <= window.innerHeight + 200) {
        triggerReveal();
      }
    };

    if (grid) observer.observe(grid);
    window.addEventListener("scroll", onScrollSafety, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScrollSafety);
      ctx?.revert();
    };
  }, []);

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-label="Production services"
      className="relative overflow-hidden bg-grey-900 py-28 sm:py-36"
      style={{
        background: "linear-gradient(180deg, #111111 0%, #202020 50%, #141414 100%)",
      }}
    >
      <WaveLayers variant="services" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-4 text-[10px] sm:text-[11px] font-light uppercase tracking-[0.28em] text-grey-300">
            {SITE.services.eyebrow} <span aria-hidden="true">✧</span>
          </p>
          <h2 className="font-display font-normal text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-[-0.015em] chrome-text">
            {SITE.services.heading}
          </h2>
          <p className="mt-5 text-sm sm:text-base font-light leading-relaxed text-grey-300">
            {SITE.services.intro}
          </p>
        </div>

        <div className="services-grid mt-14 sm:mt-16 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {SITE.services.items.map((service, idx) => (
            <div
              key={service.id}
              className="service-card glass-panel group relative flex flex-col justify-between rounded-2xl p-7 sm:p-8 transition-[border-color,box-shadow] duration-300 hover:border-white/28"
            >
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] transition-colors group-hover:border-white/35 group-hover:bg-white/[0.08]">
                    <ServiceIcon name={service.icon} />
                  </div>
                  <span className="text-[10px] font-light uppercase tracking-[0.24em] text-grey-400">
                    0{idx + 1} ✧
                  </span>
                </div>

                <h3 className="font-display text-2xl sm:text-[1.65rem] font-normal tracking-tight text-grey-50">
                  {service.title}
                </h3>

                <p className="mt-3 text-sm font-light leading-relaxed text-grey-300">
                  {service.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <SectionFooter
          pageNumber="05"
          sectionName="SERVICES"
          nextLabel="CONTACT"
          nextTargetId="contact"
          labelClassName="text-grey-300"
          className="mt-14 sm:mt-16"
        />
      </div>
    </section>
  );
}
