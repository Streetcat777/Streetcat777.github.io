import { IntroProvider } from "@/components/IntroContext";
import OpeningIntro from "@/components/OpeningIntro";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import WorkShowcase from "@/components/WorkShowcase";
import GRigsShowcase from "@/components/GRigsShowcase";
import BoutiqueShowcase from "@/components/BoutiqueShowcase";
import AboutSection from "@/components/AboutSection";
import ServicesSection from "@/components/ServicesSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import { loadGeorixReels } from "@/lib/getReels";
import { loadBoutiqueAssets } from "@/lib/getBoutiqueAssets";

export const metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const reels = loadGeorixReels();
  const boutique = loadBoutiqueAssets();

  return (
    <IntroProvider>
      <div className="relative min-h-screen bg-[#0a0a0a] text-grey-50">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-grey-50 focus:px-5 focus:py-2.5 focus:text-xs focus:font-medium focus:uppercase focus:tracking-widest focus:text-grey-980"
        >
          Skip to main content
        </a>

        <OpeningIntro />
        <SmoothScroll />
        <Header />

        <main id="main-content">
          <Hero />
          <WorkShowcase />
          <GRigsShowcase reels={reels} />
          <BoutiqueShowcase videos={boutique.videos} pdf={boutique.pdf} />
          <AboutSection />
          <ServicesSection />
          <ContactSection />
        </main>

        <Footer />
      </div>
    </IntroProvider>
  );
}
