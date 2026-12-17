import Link from "next/link";
import { SITE } from "@/data/site";
import { IntroProvider } from "@/components/IntroContext";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WaveLayers from "@/components/WaveLayers";
import TermsContent from "@/components/TermsContent";

export const metadata = {
  title: `${SITE.termsAndConditions.title} — ${SITE.brand.fullName}`,
  description:
    "Terms & Conditions governing website access and video production engagements with Ascent Hour Productions, Kochi, Kerala, India.",
  alternates: {
    canonical: "/terms/",
  },
};

export default function TermsPage() {
  return (
    <IntroProvider defaultDone>
      <div className="relative min-h-screen bg-[#0a0a0a] text-grey-50">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-grey-50 focus:px-5 focus:py-2.5 focus:text-xs focus:font-medium focus:uppercase focus:tracking-widest focus:text-grey-980"
        >
          Skip to main content
        </a>

        <SmoothScroll />
        <Header />

        <main id="main-content" className="relative overflow-hidden pt-28 pb-24 sm:pt-36 sm:pb-32">
          <WaveLayers variant="about" />

          <div className="relative z-10 mx-auto max-w-4xl px-6 sm:px-10">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2 text-[10px] font-light uppercase tracking-[0.22em] text-grey-200 backdrop-blur-md transition-colors hover:border-white/50 hover:text-white"
              >
                <span aria-hidden="true">←</span>
                <span>Back to Studio</span>
              </Link>

              <span className="text-[10px] font-light uppercase tracking-[0.26em] text-grey-400">
                Updated {SITE.termsAndConditions.updated}
              </span>
            </div>

            <div className="glass-panel rounded-3xl p-7 sm:p-11 lg:p-14">
              <p className="text-[10px] sm:text-[11px] font-light uppercase tracking-[0.28em] text-grey-400">
                {SITE.brand.fullName} <span aria-hidden="true">✧</span> {SITE.brand.location}
              </p>

              <h1 className="mt-3 font-display font-normal text-4xl sm:text-5xl lg:text-6xl leading-[1.04] tracking-[-0.015em] chrome-text">
                {SITE.termsAndConditions.title}
              </h1>

              <div className="mt-8 border-t border-white/12 pt-8">
                <TermsContent headingLevel="h2" />
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-7 text-xs font-light text-grey-400">
                <Link
                  href="/#contact"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.05] px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.22em] text-grey-100 transition-colors hover:border-white hover:text-white"
                >
                  <span>Enquiry Form</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <span>{SITE.brand.location}</span>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </IntroProvider>
  );
}
