/**
 * ============================================================================
 * ASCENT HOUR PRODUCTIONS — BOUTIQUE WORKS CONFIGURATION (/data/boutique.js)
 * ============================================================================
 * Central config for the Boutique Works (#boutique) showcase & portfolio:
 * - BOUTIQUE_FOLDER: Public directory scanned automatically for sorted
 *   videos, /thumbnail cover image, and the portfolio PDF.
 * - BOUTIQUE_PDF: Single config constant for the boutique PDF portfolio path.
 * - OPEN_IN_NEW_TAB: Open /boutique/portfolio in a new tab (true) or current tab.
 * - BG_SCROLL_DIRECTION: "up" (scrolls visually down through PDF pages) or "down".
 */

export const BOUTIQUE_FOLDER = "/boutique";
export const BOUTIQUE_PDF = "/boutique/boutique-portfolio.pdf";
export const OPEN_IN_NEW_TAB = true;
export const BG_SCROLL_DIRECTION = "up"; // "up" | "down"

// Explicit filename order for the stacked reels (any unlisted video appends alphabetically)
export const BOUTIQUE_VIDEO_ORDER = [
  "C1662_2.mp4",
  "anila.mp4",
  "0410(1).mp4",
  "Final export 2.mp4",
  "VID_20250501_043821_652.mp4",
];

export const BOUTIQUE_DATA = {
  eyebrow: "FASHION EDITORIALS & COMMERCIALS",
  titleLines: ["Fashion &", "Lifestyle"],
  description:
    "A curated collection of fashion and lifestyle productions that translate brand identity into compelling visual experiences. Through refined aesthetics, distinctive creative direction and cinematic execution, we showcase the character, craftsmanship and individuality of every collection, creating commercially driven content that elevates brand presence.",
  imagesCard: {
    label: "IMAGES · LOOKBOOK",
    cardTitle: "Boutique Portfolio",
    buttonText: "VIEW PORTFOLIO",
    comingSoonText: "Portfolio coming soon",
    modalTitle: "Boutique Portfolio",
    downloadLabel: "Download PDF",
    downloadFilename: "Ascent-Hour-Boutique-Portfolio.pdf",
    backToSiteLabel: "Back to site",
  },
  featuredFilm: {
    matchPattern: "scarlet|reverie|kadha|vasthra",
    scarletTitle: "Scarlet Reverie",
    scarletSeries: "KADHA — THE VASTHRA EDIT",
    scarletDescription:
      "A festive expression of Kadha's distinctive identity, where traditional saree elegance meets contemporary visual aesthetics. Rich colour palettes and fluid movement celebrate the warmth and vibrancy of the festive season.",
  },
};
