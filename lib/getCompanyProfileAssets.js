import fs from "node:fs";
import path from "node:path";

const FOLDER_REL = "company-profile";
const PDF_FILENAME = "Ascent-Hour-Productions-Company-Profile.pdf";

/**
 * Loads pre-rendered Company Profile pages, cache-busted asset URLs,
 * clickable link overlays, and section jump anchors.
 */
export function loadCompanyProfileAssets() {
  const root = process.cwd();
  const fullDir = path.join(root, "public", FOLDER_REL);
  const manifestPath = path.join(fullDir, "pages-manifest.json");
  const pdfAbsPath = path.join(fullDir, PDF_FILENAME);

  try {
    if (!fs.existsSync(pdfAbsPath) || !fs.existsSync(manifestPath)) {
      return null;
    }

    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (
      !Array.isArray(manifest.pages) ||
      manifest.pages.length === 0 ||
      !manifest.cover ||
      !fs.existsSync(path.join(root, "public", manifest.cover.replace(/^\/+/, "")))
    ) {
      return null;
    }

    const version = manifest.sha256
      ? String(manifest.sha256).slice(0, 10)
      : String(manifest.size || "1");
    const withVersion = (assetPath) =>
      assetPath && version ? `${assetPath}?v=${encodeURIComponent(version)}` : assetPath;

    return {
      exists: true,
      title: "Company Profile",
      filename: PDF_FILENAME,
      downloadFilename: PDF_FILENAME,
      downloadUrl: withVersion(manifest.pdfPath || `/${FOLDER_REL}/${PDF_FILENAME}`),
      version,
      pageCount: manifest.pageCount || manifest.pages.length,
      sections: Array.isArray(manifest.sections) ? manifest.sections : [],
      pages: manifest.pages.map((page) => ({
        ...page,
        src: withVersion(page.src),
        links: Array.isArray(page.links) ? page.links : [],
      })),
    };
  } catch {
    return null;
  }
}
