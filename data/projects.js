/**
 * ============================================================================
 * ASCENT HOUR PRODUCTIONS — VISUAL NARRATIVES PORTFOLIO (/data/projects.js)
 * ============================================================================
 * Page 1 Visual Narratives split panel: Video 01 (Carbon Fitness) & Video 02
 * (Greenmeat) shown side-by-side inside one 100vh composition.
 */

export const PORTFOLIO_INTRO = {
  titleLines: ["VISUAL", "NARRATIVES"],
  eyebrow: "HUMAN INTEREST · CREATIVE DOCUMENTARY",
  description:
    "A collection of compelling visual experiences where creativity meets purpose. From human-interest documentaries to commercial campaigns, we bring ideas, identities and experiences to life through cinematic aesthetics, authentic storytelling and distinctive creative direction.",
};

export const PROJECTS = [
  {
    id: "project-01",
    number: "01",
    category: "HUMAN INTEREST · CREATIVE DOCUMENTARY",
    title: "Strength Beyond Limits",
    client: "CARBON FITNESS",
    year: "2026",
    duration: "01:04",
    aspectRatio: "portrait",
    blurb:
      "An intimate exploration of personal transformation, resilience and the pursuit of well-being. Through authentic conversations, expressive visuals and purposeful creative direction, this film captures an individual's journey towards renewed confidence, physical strength and emotional well-being.",
    thumbA: "/media/work/project-01/thumb-a.webp",
    thumbAAlt: "Sandra sharing her fitness transformation story at Carbon Fitness",
    lightboxType: "video",
    filmVideo: "/media/work/project-01/film.mp4",
    embedUrl: "",
  },
  {
    id: "project-02",
    number: "02",
    category: "COMMERCIAL FILMMAKING · BRAND STORYTELLING",
    title: "Comfort in Two Minutes",
    client: "GREENMEAT",
    year: "2026",
    duration: "00:48",
    aspectRatio: "portrait",
    blurb:
      "A relatable commercial film crafted for Greenmeat Chilly Roast, following a busy day on the road to a warm, two-minute meal at home. Through grounded lighting, appetizing culinary close-ups and playful everyday pacing, it transforms plant-powered convenience into an engaging brand narrative.",
    thumbA: "/media/work/project-02/thumb-a.webp",
    thumbAAlt: "Unboxing the Greenmeat Chilly Roast pack in the kitchen",
    lightboxType: "video",
    filmVideo: "/media/work/project-02/film.mp4",
    embedUrl: "",
  },
];

/**
 * Helper to normalize YouTube or Vimeo watch URLs into clean embed iframe URLs.
 */
export function resolveEmbedUrl(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com")) {
      const vid = parsed.searchParams.get("v");
      if (vid) return `https://www.youtube.com/embed/${vid}?autoplay=1&rel=0`;
      if (parsed.pathname.startsWith("/embed/")) return url;
    }
    if (parsed.hostname === "youtu.be") {
      const vid = parsed.pathname.slice(1);
      if (vid) return `https://www.youtube.com/embed/${vid}?autoplay=1&rel=0`;
    }
    if (parsed.hostname.includes("vimeo.com") && !parsed.hostname.includes("player.")) {
      const parts = parsed.pathname.split("/").filter(Boolean);
      const id = parts[0];
      if (id) return `https://player.vimeo.com/video/${id}?autoplay=1`;
    }
  } catch {
    return url;
  }
  return url;
}
