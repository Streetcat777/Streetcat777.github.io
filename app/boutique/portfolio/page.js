import { SITE } from "@/data/site";
import { BOUTIQUE_DATA } from "@/data/boutique";
import { loadBoutiqueAssets } from "@/lib/getBoutiqueAssets";
import BoutiquePortfolioViewer from "@/components/BoutiquePortfolioViewer";

export const metadata = {
  title: `${BOUTIQUE_DATA.imagesCard.modalTitle} — ${SITE.brand.fullName}`,
  description:
    "Editorial lookbook and fashion photography portfolio by Ascent Hour Productions, Kochi, Kerala.",
  alternates: {
    canonical: "/boutique/portfolio/",
  },
};

export default function BoutiquePortfolioPage() {
  const { pdf } = loadBoutiqueAssets();
  return <BoutiquePortfolioViewer pdf={pdf} />;
}
