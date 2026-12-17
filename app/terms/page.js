import Link from "next/link";
import { SITE } from "@/data/site";
import { IntroProvider } from "@/components/IntroContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TermsContent, { getTermSectionId } from "@/components/TermsContent";

export const metadata = {
  title: `${SITE.termsAndConditions.title} — ${SITE.brand.fullName}`,
  description:
    "Terms & Conditions governing website access and video production engagements with Ascent Hour Productions, Kochi, Kerala, India.",
  alternates: {
    canonical: "/terms/",
  },
};

/**
 * Clean, distraction-free editorial page for Terms & Conditions:
 * - Natural native browser vertical scrolling (no Lenis hijack, no parallax, no blur layers).
 * - Clickable Table of Contents (21 sections) + sticky desktop index & Back to Home navigation.
 */
export default function TermsPage() {
  const tocItems = SITE.termsAndConditions.sections.map((sec, index) => ({
    id: getTermSectionId(sec.heading, index),
    heading: sec.heading,
  }));

  return (
    <IntroProvider defaultDone>
      <div className="min-h-screen bg-[#0a0a0a] text-grey-50">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-grey-50 focus:px-5 focus:py-2.5 focus:text-xs focus:font-medium focus:uppercase focus:tracking-widest focus:text-grey-980"
        >
          Skip to main content
        </a>

        <Header />

        <main id="main-content" className="pt-28 pb-24 sm:pt-36 sm:pb-32">
          <div className="mx-auto max-w-6xl px-5 sm:px-10 lg:px-12">
            {/* Top Editorial Navigation & Header */}
            <div className="border-b border-white/12 pb-8 sm:pb-10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Link
                  href="/"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-4 py-2 text-[10px] font-light uppercase tracking-[0.22em] text-grey-100 transition-colors hover:border-white hover:bg-white/[0.09] hover:text-white"
                >
                  <span aria-hidden="true">←</span>
                  <span>Back to Home</span>
                </Link>

                <span className="text-[10px] font-light uppercase tracking-[0.26em] text-grey-400">
                  Updated {SITE.termsAndConditions.updated}
                </span>
              </div>

              <p className="mt-8 text-[10px] sm:text-[11px] font-light uppercase tracking-[0.28em] text-grey-400">
                {SITE.brand.fullName} <span aria-hidden="true">✧</span> {SITE.brand.location}
              </p>

              <h1 className="mt-3 font-display font-normal text-4xl sm:text-5xl lg:text-6xl leading-[1.04] tracking-[-0.015em] text-grey-50">
                {SITE.termsAndConditions.title}
              </h1>
            </div>

            {/* Mobile / Tablet Compact Table of Contents */}
            <nav
              aria-label="Table of contents"
              className="mt-8 rounded-2xl border border-white/12 bg-[#111113] p-5 lg:hidden"
            >
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-grey-300">
                Contents · {tocItems.length} Sections
              </p>
              <ol className="mt-3.5 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                {tocItems.map((item) => (
                  <li key={`m-${item.id}`}>
                    <a
                      href={`#${item.id}`}
                      className="block py-0.5 text-[13px] font-light text-grey-300 transition-colors hover:text-white"
                    >
                      {item.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            {/* Desktop Split: Sticky Table of Contents Left | Reading Column Right */}
            <div className="mt-8 lg:mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
              <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24">
                <nav
                  aria-label="Table of contents"
                  className="max-h-[calc(100dvh-7.5rem)] overflow-y-auto overscroll-contain rounded-2xl border border-white/12 bg-[#111113] p-5 terms-modal-scroll"
                >
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-grey-300">
                    Table of Contents
                  </p>
                  <ol className="mt-3 space-y-1 border-t border-white/10 pt-3">
                    {tocItems.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="block py-0.5 text-[12.5px] font-light leading-snug text-grey-300 transition-colors hover:text-white"
                        >
                          {item.heading}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </aside>

              <article className="lg:col-span-8 min-w-0">
                <div className="rounded-2xl sm:rounded-3xl border border-white/12 bg-[#111113] px-6 py-7 sm:px-10 sm:py-10">
                  <div className="max-w-[68ch]">
                    <TermsContent headingLevel="h2" variant="editorial" />
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-6 text-xs font-light text-grey-400">
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href="/"
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.22em] text-grey-100 transition-colors hover:border-white hover:text-white"
                    >
                      <span aria-hidden="true">←</span>
                      <span>Back to Home</span>
                    </Link>
                    <Link
                      href="/#contact"
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-[10px] font-light uppercase tracking-[0.22em] text-grey-300 transition-colors hover:border-white hover:text-white"
                    >
                      <span>Contact Studio</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>

                  <a
                    href="#main-content"
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-grey-300 transition-colors hover:text-white"
                  >
                    <span>Top</span>
                    <span aria-hidden="true">↑</span>
                  </a>
                </div>
              </article>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </IntroProvider>
  );
}
