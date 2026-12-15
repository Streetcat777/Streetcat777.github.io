import { SITE } from "@/data/site";
import { IntroProvider } from "@/components/IntroContext";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import GRigsShowcase from "@/components/GRigsShowcase";
import Footer from "@/components/Footer";
import { loadGeorixReels } from "@/lib/getReels";

export const metadata = {
  title: `G-Rigs Showcase — ${SITE.brand.fullName}`,
  description:
    "Technology-driven productions for G-Rigs celebrating custom PC craftsmanship, official NVIDIA and AMD partners.",
  alternates: {
    canonical: "/g-rigs/",
  },
};

export default function GRigsPage() {
  const reels = loadGeorixReels();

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

        <main id="main-content">
          <GRigsShowcase reels={reels} asH1 />
        </main>

        <Footer />
      </div>
    </IntroProvider>
  );
}
