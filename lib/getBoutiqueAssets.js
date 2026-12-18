import fs from "node:fs";
import path from "node:path";
import {
  BOUTIQUE_DATA,
  BOUTIQUE_FOLDER,
  BOUTIQUE_PDF,
  BOUTIQUE_VIDEO_ORDER,
} from "@/data/boutique";

const VIDEO_EXTS = new Set([".mp4", ".mov", ".webm", ".m4v"]);

function formatFallbackTitle(filename, index) {
  const withoutExt = filename.replace(/\.[^.]+$/, "");
  const cleaned = withoutExt
    .replace(/[_]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  return cleaned || `Boutique Film ${String(index + 1).padStart(2, "0")}`;
}

function readVideosMetadataMap(root) {
  const jsonPath = path.join(root, "data", "boutique-videos.json");
  try {
    return JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  } catch {
    return {};
  }
}

/**
 * Loads sorted boutique videos (joined with editable boutique-videos.json),
 * the resolved PDF pages/background strip/collections manifest, and the
 * card thumbnail cover (from /thumbnail if populated, otherwise PDF page 1).
 */
export function loadBoutiqueAssets() {
  const root = process.cwd();
  const folderRel = BOUTIQUE_FOLDER.replace(/^\/+/, "");
  const fullDir = path.join(root, "public", folderRel);

  let videoFiles = [];
  try {
    videoFiles = fs
      .readdirSync(fullDir, { withFileTypes: true })
      .filter(
        (entry) =>
          entry.isFile() && VIDEO_EXTS.has(path.extname(entry.name).toLowerCase())
      )
      .map((entry) => entry.name)
      .sort((a, b) => {
        const idxA = BOUTIQUE_VIDEO_ORDER.indexOf(a);
        const idxB = BOUTIQUE_VIDEO_ORDER.indexOf(b);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return a.localeCompare(b);
      });
  } catch {
    videoFiles = [];
  }

  const videoMetaMap = readVideosMetadataMap(root);
  const featuredPattern = new RegExp(BOUTIQUE_DATA.featuredFilm.matchPattern, "i");
  const filenameMatchIdx = videoFiles.findIndex((file) => featuredPattern.test(file));

  const videos = videoFiles.map((filename, idx) => {
    const entry = videoMetaMap[filename] || null;
    const isMatchedByName = idx === filenameMatchIdx;

    const title =
      entry?.title ||
      (isMatchedByName
        ? BOUTIQUE_DATA.featuredFilm.scarletTitle
        : formatFallbackTitle(filename, idx));

    const series =
      entry?.series ||
      (isMatchedByName ? BOUTIQUE_DATA.featuredFilm.scarletSeries : null);

    const description =
      entry?.description ||
      (isMatchedByName ? BOUTIQUE_DATA.featuredFilm.scarletDescription : null);

    const posterFile = `${path.basename(filename, path.extname(filename))}.webp`;
    const hasPoster = fs.existsSync(path.join(fullDir, "posters", posterFile));

    return {
      filename,
      src: `/${folderRel}/${encodeURIComponent(filename)}`,
      poster: hasPoster
        ? `/${folderRel}/posters/${encodeURIComponent(posterFile)}`
        : null,
      number: String(idx + 1).padStart(2, "0"),
      title,
      series: series || null,
      description: description || null,
    };
  });

  // Resolve PDF file and pre-rendered pages/background/collections manifest safely
  let pdf = null;
  try {
    const configuredRel = BOUTIQUE_PDF.replace(/^\/+/, "");
    const configuredAbs = path.join(root, "public", configuredRel);
    let pdfFilename = null;
    let pdfUrl = null;

    if (
      configuredRel.toLowerCase().endsWith(".pdf") &&
      fs.existsSync(configuredAbs) &&
      fs.statSync(configuredAbs).isFile()
    ) {
      pdfFilename = path.basename(configuredAbs);
      pdfUrl = `/${configuredRel.replace(/\\/g, "/")}`;
    } else if (fs.existsSync(fullDir)) {
      const firstPdf = fs
        .readdirSync(fullDir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".pdf"))
        .map((entry) => entry.name)
        .sort((a, b) => a.localeCompare(b))[0];

      if (firstPdf) {
        pdfFilename = firstPdf;
        pdfUrl = `/${folderRel}/${encodeURIComponent(firstPdf)}`;
      }
    }

    const manifestPath = path.join(fullDir, "pages-manifest.json");
    if (pdfFilename && fs.existsSync(manifestPath)) {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
      if (
        Array.isArray(manifest.pages) &&
        manifest.pages.length > 0 &&
        fs.existsSync(path.join(root, "public", manifest.cover.replace(/^\/+/, "")))
      ) {
        const pdfVersion = manifest.sha256
          ? String(manifest.sha256).slice(0, 10)
          : String(manifest.size || "1");
        const withVersion = (assetPath, ver) =>
          assetPath && ver ? `${assetPath}?v=${encodeURIComponent(ver)}` : assetPath;

        // Resolve card thumbnail cover: custom /thumbnail image first, fallback to PDF page 1
        let cardCover = withVersion(manifest.cover, pdfVersion);
        let cardCoverWidth = manifest.coverWidth || 1600;
        let cardCoverHeight = manifest.coverHeight || 1131;
        let thumbnailSource = "pdf-page-1";
        let thumbnailFilename = null;

        const thumbManifestPath = path.join(fullDir, "thumbnail-manifest.json");
        if (fs.existsSync(thumbManifestPath)) {
          try {
            const tm = JSON.parse(fs.readFileSync(thumbManifestPath, "utf8"));
            if (
              tm.cover &&
              fs.existsSync(path.join(root, "public", tm.cover.replace(/^\/+/, "")))
            ) {
              const thumbVersion = tm.sha256
                ? String(tm.sha256).slice(0, 10)
                : String(tm.size || pdfVersion);
              cardCover = withVersion(tm.cover, thumbVersion);
              cardCoverWidth = tm.width || 1000;
              cardCoverHeight = tm.height || 1500;
              thumbnailSource = "thumbnail";
              thumbnailFilename = tm.sourceFilename || null;
            }
          } catch {}
        }

        const versionedPages = manifest.pages.map((p) => ({
          ...p,
          src: withVersion(p.src, pdfVersion),
          links: Array.isArray(p.links) ? p.links : [],
        }));
        const rawBgPages = Array.isArray(manifest.bgPages)
          ? manifest.bgPages
          : manifest.pages;
        const versionedBgPages = rawBgPages.map((p) => ({
          ...p,
          src: withVersion(p.src, pdfVersion),
        }));

        pdf = {
          exists: true,
          filename: pdfFilename,
          downloadFilename:
            BOUTIQUE_DATA.imagesCard.downloadFilename || pdfFilename,
          downloadUrl: withVersion(manifest.pdfPath || pdfUrl, pdfVersion),
          version: pdfVersion,
          pageCount: manifest.pageCount,
          cover: withVersion(manifest.cover, pdfVersion),
          coverWidth: manifest.coverWidth || 1600,
          coverHeight: manifest.coverHeight || 1131,
          cardCover,
          cardCoverWidth,
          cardCoverHeight,
          thumbnailSource,
          thumbnailFilename,
          collections: Array.isArray(manifest.collections) ? manifest.collections : [],
          pages: versionedPages,
          bgPages: versionedBgPages,
        };
      }
    }
  } catch {
    pdf = null;
  }

  return {
    videos,
    pdf,
  };
}
