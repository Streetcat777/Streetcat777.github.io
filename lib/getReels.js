import fs from "node:fs";
import path from "node:path";
import { REELS_FOLDER } from "@/data/grigs";

/**
 * Automatically discovers all sorted .mp4 reels from /public/Georix
 * without hardcoding filenames, URL-encoding safely for special characters (#, spaces).
 */
export function loadGeorixReels() {
  const folderName = REELS_FOLDER.replace(/^\/+/, "");
  const fullDir = path.join(process.cwd(), "public", folderName);

  try {
    const entries = fs.readdirSync(fullDir, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".mp4"))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b))
      .map((filename) => {
        const posterFile = `${path.basename(filename, path.extname(filename))}.webp`;
        const hasPoster = fs.existsSync(path.join(fullDir, "posters", posterFile));
        return {
          filename,
          src: `${REELS_FOLDER}/${encodeURIComponent(filename)}`,
          poster: hasPoster
            ? `${REELS_FOLDER}/posters/${encodeURIComponent(posterFile)}`
            : null,
        };
      });
  } catch {
    return [];
  }
}
