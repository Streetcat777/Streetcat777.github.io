/**
 * ============================================================================
 * ASCENT HOUR PRODUCTIONS — PAGE 02: G-RIGS CONFIGURATION (/data/grigs.js)
 * ============================================================================
 * - YT_LINKS: Full pool of unique G-Rigs YouTube video IDs powering the blurred montage.
 * - FEATURED: Indexes into YT_LINKS surfaced in the interactive left row.
 * - REELS_FOLDER: Public directory holding the vertical 9:16 reels
 *   (all .mp4 files sorted alphabetically are loaded automatically).
 */

export const YT_LINKS = [
  "Xhr4rP8R9Ag",
  "WupB_GV9ynM",
  "TQ4niYqhJ8U",
  "2rnivna-HCU",
  "o656Ky77qSw",
  "evZ15UVbtrY",
  "PX7JSKblzkU",
  "eXnao4Wb8tA",
  "Dej_jzDlig0",
  "CTWvb-H0ANU",
];

// Indexes into YT_LINKS shown in Featured Builds (reuses existing index 4 for o656Ky77qSw without duplicating)
export const FEATURED = [0, 1, 2, 3, 7, 8, 4, 9];

export const REELS_FOLDER = "/Georix"; // contains the vertical reels (9:16)

// YouTube videos known to lack maxresdefault.jpg (avoid 404 fallback noise)
const NO_MAXRES_YT_IDS = new Set(["WupB_GV9ynM"]);

export const GRIGS_DATA = {
  eyebrow: "TECHNOLOGY & CRAFTSMANSHIP",
  titleLines: ["From Components", "to Creation"],
  description:
    "A collection of technology-driven productions celebrating the precision, innovation and craftsmanship behind custom PC building. As official partners of NVIDIA and AMD, we bring industry-leading technology to life through dynamic visuals, distinctive creative direction and seamless editing, transforming technical excellence into compelling visual experiences.",
  featuredVideos: FEATURED.map((index, pos) => {
    const id = YT_LINKS[index];
    const fallbackThumb = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    return {
      index,
      number: String(pos + 1).padStart(2, "0"),
      id,
      title: `G-Rigs Showcase ${String(pos + 1).padStart(2, "0")}`,
      client: "G-RIGS",
      category: "TECHNOLOGY & CRAFTSMANSHIP",
      year: "2026",
      aspectRatio: "landscape",
      lightboxType: "embed",
      embedUrl: `https://www.youtube.com/watch?v=${id}`,
      thumbMax: NO_MAXRES_YT_IDS.has(id)
        ? fallbackThumb
        : `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
      thumbFallback: fallbackThumb,
      blurb:
        "Custom PC architecture, thermal engineering, and precision craft brought to life in motion for G-Rigs.",
    };
  }),
};
