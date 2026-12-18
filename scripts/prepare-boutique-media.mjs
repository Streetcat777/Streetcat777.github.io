import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

const VIDEO_EXTS = new Set([".mp4", ".mov", ".webm", ".m4v"]);
const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const VIEWER_PAGE_WIDTH = 1600;
const VIEWER_WEBP_QUALITY = 92;
const BG_PAGE_WIDTH = 360;
const THUMB_COVER_WIDTH = 1000;
const ROOT = process.cwd();

function readBoutiqueConfig() {
  const cfgPath = path.join(ROOT, "data", "boutique.js");
  const fallback = {
    BOUTIQUE_FOLDER: "/boutique",
    BOUTIQUE_PDF: "/boutique/boutique-portfolio.pdf",
  };
  try {
    const src = fs.readFileSync(cfgPath, "utf8");
    const folderMatch = src.match(/BOUTIQUE_FOLDER\s*=\s*["']([^"']+)["']/);
    const pdfMatch = src.match(/BOUTIQUE_PDF\s*=\s*["']([^"']+)["']/);
    return {
      BOUTIQUE_FOLDER: folderMatch ? folderMatch[1] : fallback.BOUTIQUE_FOLDER,
      BOUTIQUE_PDF: pdfMatch ? pdfMatch[1] : fallback.BOUTIQUE_PDF,
    };
  } catch {
    return fallback;
  }
}

const { BOUTIQUE_FOLDER, BOUTIQUE_PDF } = readBoutiqueConfig();
const folderRel = BOUTIQUE_FOLDER.replace(/^\/+/, "");
const publicBoutiqueDir = path.join(ROOT, "public", folderRel);
const legacySourceDir = path.join(ROOT, "Website theme", "Portfolio folder", "Boutique Works");
const pagesDir = path.join(publicBoutiqueDir, "pages");
const bgPagesDir = path.join(publicBoutiqueDir, "bg-pages");
const manifestPath = path.join(publicBoutiqueDir, "pages-manifest.json");
const thumbManifestPath = path.join(publicBoutiqueDir, "thumbnail-manifest.json");
const coverOutPath = path.join(publicBoutiqueDir, "card-cover.webp");

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function computeFileSha256(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function copyIfNewerOrDifferent(src, dst) {
  const sStat = fs.statSync(src);
  if (fs.existsSync(dst)) {
    const dStat = fs.statSync(dst);
    if (dStat.size === sStat.size && Math.round(dStat.mtimeMs) >= Math.round(sStat.mtimeMs)) {
      return false;
    }
  }
  fs.copyFileSync(src, dst);
  return true;
}

function findChildDirCaseInsensitive(parentDir, targetLower) {
  if (!fs.existsSync(parentDir)) return null;
  const hit = fs
    .readdirSync(parentDir, { withFileTypes: true })
    .find((d) => d.isDirectory() && d.name.toLowerCase() === targetLower);
  return hit ? path.join(parentDir, hit.name) : null;
}

function seedFromLegacyFolder() {
  ensureDir(publicBoutiqueDir);
  if (!fs.existsSync(legacySourceDir)) return;

  // Seed videos only if public/boutique has none yet so manual edits/removals stick
  const existingEntries = fs.readdirSync(publicBoutiqueDir, { withFileTypes: true });
  const hasAnyVideos = existingEntries.some(
    (entry) => entry.isFile() && VIDEO_EXTS.has(path.extname(entry.name).toLowerCase())
  );
  if (!hasAnyVideos) {
    for (const entry of fs.readdirSync(legacySourceDir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      if (VIDEO_EXTS.has(path.extname(entry.name).toLowerCase())) {
        fs.copyFileSync(
          path.join(legacySourceDir, entry.name),
          path.join(publicBoutiqueDir, entry.name)
        );
      }
    }
  }

  // Seed PDF from legacySourceDir only when public/boutique has none yet so manual PDF replacements stick
  const hasAnyPdf = existingEntries.some(
    (entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".pdf")
  );
  if (!hasAnyPdf) {
    const legacyPdf = fs
      .readdirSync(legacySourceDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".pdf"))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b))[0];

    if (legacyPdf) {
      copyIfNewerOrDifferent(
        path.join(legacySourceDir, legacyPdf),
        path.join(publicBoutiqueDir, legacyPdf)
      );
    }
  }

  // Sync Thumbnail folder from Website theme/Portfolio folder/Boutique Works/Thumbnail if present
  const legacyThumbDir = findChildDirCaseInsensitive(legacySourceDir, "thumbnail");
  if (legacyThumbDir) {
    const existingThumbDir = findChildDirCaseInsensitive(publicBoutiqueDir, "thumbnail");
    const targetThumbDir = existingThumbDir || path.join(publicBoutiqueDir, "thumbnail");
    ensureDir(targetThumbDir);
    for (const entry of fs.readdirSync(legacyThumbDir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      if (IMAGE_EXTS.has(path.extname(entry.name).toLowerCase())) {
        copyIfNewerOrDifferent(
          path.join(legacyThumbDir, entry.name),
          path.join(targetThumbDir, entry.name)
        );
      }
    }
  }
}

function resolveActivePdf() {
  const configuredRel = BOUTIQUE_PDF.replace(/^\/+/, "");
  const configuredAbs = path.join(ROOT, "public", configuredRel);
  if (
    configuredRel.toLowerCase().endsWith(".pdf") &&
    fs.existsSync(configuredAbs) &&
    fs.statSync(configuredAbs).isFile()
  ) {
    return {
      filename: path.basename(configuredAbs),
      absPath: configuredAbs,
      publicUrl: `/${configuredRel.replace(/\\/g, "/")}`,
    };
  }

  if (!fs.existsSync(publicBoutiqueDir)) return null;
  const firstPdf = fs
    .readdirSync(publicBoutiqueDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".pdf"))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b))[0];

  if (!firstPdf) return null;
  return {
    filename: firstPdf,
    absPath: path.join(publicBoutiqueDir, firstPdf),
    publicUrl: `/${folderRel}/${encodeURIComponent(firstPdf)}`,
  };
}

function prepareCustomThumbnail() {
  const thumbDir = findChildDirCaseInsensitive(publicBoutiqueDir, "thumbnail");
  if (!thumbDir) {
    if (fs.existsSync(thumbManifestPath)) fs.rmSync(thumbManifestPath, { force: true });
    if (fs.existsSync(coverOutPath)) fs.rmSync(coverOutPath, { force: true });
    return null;
  }

  const firstImg = fs
    .readdirSync(thumbDir, { withFileTypes: true })
    .filter((d) => d.isFile() && IMAGE_EXTS.has(path.extname(d.name).toLowerCase()))
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b))[0];

  if (!firstImg) {
    if (fs.existsSync(thumbManifestPath)) fs.rmSync(thumbManifestPath, { force: true });
    if (fs.existsSync(coverOutPath)) fs.rmSync(coverOutPath, { force: true });
    return null;
  }

  const srcAbs = path.join(thumbDir, firstImg);
  const stat = fs.statSync(srcAbs);
  const sha256 = computeFileSha256(srcAbs);

  if (fs.existsSync(thumbManifestPath) && fs.existsSync(coverOutPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(thumbManifestPath, "utf8"));
      const mtimeMatch = Math.round(prev.mtimeMs) === Math.round(stat.mtimeMs);
      const hashMatch = prev.sha256 === sha256;
      if (prev.sourceFilename === firstImg && prev.size === stat.size && (hashMatch || (!prev.sha256 && mtimeMatch))) {
        if (!prev.sha256) {
          fs.writeFileSync(thumbManifestPath, JSON.stringify({ ...prev, sha256 }, null, 2), "utf8");
        }
        return prev;
      }
    } catch {}
  }

  const pyCmd = process.platform === "win32" ? "python" : "python3";
  const pyScript = `
import json, sys
from PIL import Image, ImageOps
src, dst, max_w = sys.argv[1], sys.argv[2], int(sys.argv[3])
with Image.open(src) as im:
    im = ImageOps.exif_transpose(im).convert("RGB")
    w, h = im.size
    if w > max_w:
        nh = max(1, round(h * (max_w / w)))
        im = im.resize((max_w, nh), Image.Resampling.LANCZOS)
        w, h = im.size
    im.save(dst, "WEBP", quality=86, method=5)
    print(json.dumps({"width": w, "height": h}))
`;
  const res = spawnSync(pyCmd, ["-c", pyScript, srcAbs, coverOutPath, String(THUMB_COVER_WIDTH)], {
    encoding: "utf8",
  });

  if (res.status === 0 && res.stdout.trim()) {
    const dims = JSON.parse(res.stdout.trim());
    const manifest = {
      sourceFilename: firstImg,
      size: stat.size,
      mtimeMs: stat.mtimeMs,
      sha256,
      cover: `/${folderRel}/card-cover.webp`,
      width: dims.width,
      height: dims.height,
    };
    fs.writeFileSync(thumbManifestPath, JSON.stringify(manifest, null, 2), "utf8");
    console.log(`[boutique] Optimized thumbnail cover from ${firstImg} (${dims.width}x${dims.height}).`);
    return manifest;
  }

  const relSub = path.basename(thumbDir);
  const manifest = {
    sourceFilename: firstImg,
    size: stat.size,
    mtimeMs: stat.mtimeMs,
    sha256,
    cover: `/${folderRel}/${encodeURIComponent(relSub)}/${encodeURIComponent(firstImg)}`,
    width: 1200,
    height: 1600,
  };
  fs.writeFileSync(thumbManifestPath, JSON.stringify(manifest, null, 2), "utf8");
  return manifest;
}

function cleanRenderedPdfAssets() {
  if (fs.existsSync(manifestPath)) fs.rmSync(manifestPath, { force: true });
  if (fs.existsSync(pagesDir)) fs.rmSync(pagesDir, { recursive: true, force: true });
  if (fs.existsSync(bgPagesDir)) fs.rmSync(bgPagesDir, { recursive: true, force: true });
}

function pdfManifestMatches(pdfInfo) {
  if (!fs.existsSync(manifestPath)) return false;
  try {
    const raw = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    const stat = fs.statSync(pdfInfo.absPath);
    const sha256 = computeFileSha256(pdfInfo.absPath);
    const mtimeMatch = Math.round(raw.mtimeMs) === Math.round(stat.mtimeMs);
    const hashMatch = raw.sha256 === sha256;
    if (
      raw.sourceFilename !== pdfInfo.filename ||
      raw.size !== stat.size ||
      (!hashMatch && !( !raw.sha256 && mtimeMatch )) ||
      raw.viewerWidth !== VIEWER_PAGE_WIDTH ||
      raw.viewerQuality !== VIEWER_WEBP_QUALITY ||
      raw.bgWidth !== BG_PAGE_WIDTH ||
      !Array.isArray(raw.pages) ||
      raw.pages.length === 0 ||
      !Array.isArray(raw.bgPages) ||
      raw.bgPages.length === 0
    ) {
      return false;
    }
    const viewerOk = raw.pages.every((p) =>
      fs.existsSync(path.join(ROOT, "public", p.src.replace(/^\/+/, "")))
    );
    const bgOk = raw.bgPages.every((p) =>
      fs.existsSync(path.join(ROOT, "public", p.src.replace(/^\/+/, "")))
    );
    if (viewerOk && bgOk && !raw.sha256) {
      fs.writeFileSync(manifestPath, JSON.stringify({ ...raw, sha256 }, null, 2), "utf8");
    }
    return viewerOk && bgOk;
  } catch {
    return false;
  }
}

function extractPdfStructure(pdfAbsPath) {
  const pyCmd = process.platform === "win32" ? "python" : "python3";
  const pyScript = `
import base64, json, re, sys, zlib

data = open(sys.argv[1], "rb").read()
objs = {}
for m in re.finditer(rb"(\\d+)\\s+\\d+\\s+obj\\b(.*?)\\bendobj", data, re.S):
    objs[int(m.group(1))] = m.group(2)

def get_catalog_pages_ref():
    for body in objs.values():
        if b"/Type /Catalog" in body or b"/Type/Catalog" in body:
            m = re.search(rb"/Pages\\s+(\\d+)\\s+\\d+\\s+R", body)
            if m:
                return int(m.group(1))
    for num, body in objs.items():
        if b"/Type /Pages" in body or b"/Type/Pages" in body:
            if b"/Parent" not in body:
                return num
    return None

ordered_page_nums = []
def collect_pages(obj_num, visited, inherited_box=None):
    if obj_num in visited or obj_num not in objs:
        return
    visited.add(obj_num)
    body = objs[obj_num]
    mb_match = re.search(rb"/MediaBox\\s*\\[([^\\]]+)\\]", body)
    box = [float(x) for x in mb_match.group(1).split()[:4]] if mb_match else inherited_box
    if b"/Type /Pages" in body or b"/Type/Pages" in body:
        kids_match = re.search(rb"/Kids\\s*\\[(.*?)\\]", body, re.S)
        if kids_match:
            for km in re.finditer(rb"(\\d+)\\s+\\d+\\s+R", kids_match.group(1)):
                collect_pages(int(km.group(1)), visited, box)
    elif b"/Type /Page" in body or b"/Type/Page" in body:
        ordered_page_nums.append((obj_num, box or [0.0, 0.0, 840.0, 600.0]))

root_pages = get_catalog_pages_ref()
if root_pages is not None:
    collect_pages(root_pages, set())

def decode_stream(body):
    sm = re.search(rb"stream[\\r\\n]+(.*?)[\\r\\n]*endstream", body, re.S)
    if not sm:
        return ""
    hdr = body[:body.find(b"stream")]
    raw = sm.group(1)
    dec = raw
    if b"ASCII85Decode" in hdr or b"A85" in hdr:
        try:
            dec = base64.a85decode(raw.strip(), adobe=True)
        except Exception:
            try:
                dec = base64.a85decode(raw.strip() + b"~>", adobe=True)
            except Exception:
                pass
    if b"FlateDecode" in hdr:
        try:
            dec = zlib.decompress(dec)
        except Exception:
            pass
    return dec.decode("latin1", "ignore")

col_pat = re.compile(r"^COLLECTION\\s*0?(\\d+)\\s*(?:[\\xb7\\u00b7|/\\-:]\\s*)+([A-Za-z][A-Za-z0-9 &/-]{1,28})$", re.I)
collections = []
seen_cids = set()
page_links = {}

for page_idx, (p_obj, box) in enumerate(ordered_page_nums, start=1):
    body = objs.get(p_obj, b"")
    cm_arr = re.search(rb"/Contents\\s*\\[(.*?)\\]", body, re.S)
    if cm_arr:
        refs = [int(x) for x in re.findall(rb"(\\d+)\\s+\\d+\\s+R", cm_arr.group(1))]
    else:
        cm_single = re.search(rb"/Contents\\s+(\\d+)\\s+\\d+\\s+R", body)
        refs = [int(cm_single.group(1))] if cm_single else []
    for ref in refs:
        stream_txt = decode_stream(objs.get(ref, b""))
        for lit in re.findall(r"\\(([^()]{1,200})\\)", stream_txt):
            clean = re.sub(r"\\\\[0-7]{3}", " ", lit).strip()
            cm = col_pat.match(clean)
            if cm:
                raw_label = re.sub(r"\\s+", " ", cm.group(2)).strip()
                cid = re.sub(r"[^a-z0-9]+", "-", raw_label.lower()).strip("-")
                if cid and cid not in seen_cids:
                    seen_cids.add(cid)
                    collections.append({
                        "id": cid,
                        "label": raw_label.title(),
                        "startPage": page_idx,
                    })

    # Extract clickable /Link /URI annotations cleanly with normalized page % coords
    ann_match = re.search(rb"/Annots\\s*\\[(.*?)\\]", body, re.S)
    if ann_match and len(box) >= 4:
        mx0, my0, mx1, my1 = box[:4]
        mw = max(1.0, mx1 - mx0)
        mh = max(1.0, my1 - my0)
        links = []
        for am in re.finditer(rb"(\\d+)\\s+\\d+\\s+R", ann_match.group(1)):
            ab = objs.get(int(am.group(1)), b"")
            if b"/Link" not in ab:
                continue
            um = re.search(rb"/URI\\s*\\(([^)]+)\\)", ab)
            rm = re.search(rb"/Rect\\s*\\[([^\\]]+)\\]", ab)
            if not um or not rm:
                continue
            coords = [float(x) for x in rm.group(1).split()[:4]]
            if len(coords) < 4:
                continue
            rx0, ry0, rx1, ry1 = min(coords[0], coords[2]), min(coords[1], coords[3]), max(coords[0], coords[2]), max(coords[1], coords[3])
            uri = um.group(1).decode("latin1", "ignore").strip()
            if uri:
                links.append({
                    "uri": uri,
                    "leftPct": round(max(0.0, min(100.0, (rx0 - mx0) / mw * 100.0)), 3),
                    "topPct": round(max(0.0, min(100.0, (my1 - ry1) / mh * 100.0)), 3),
                    "widthPct": round(max(0.5, min(100.0, (rx1 - rx0) / mw * 100.0)), 3),
                    "heightPct": round(max(0.5, min(100.0, (ry1 - ry0) / mh * 100.0)), 3),
                })
        if links:
            page_links[str(page_idx)] = links

print(json.dumps({"collections": collections, "pageLinks": page_links}))
`;
  const res = spawnSync(pyCmd, ["-c", pyScript, pdfAbsPath], { encoding: "utf8" });
  if (res.status === 0 && res.stdout.trim()) {
    try {
      const parsed = JSON.parse(res.stdout.trim());
      return {
        collections: Array.isArray(parsed.collections) ? parsed.collections : [],
        pageLinks: parsed.pageLinks && typeof parsed.pageLinks === "object" ? parsed.pageLinks : {},
      };
    } catch {}
  }
  return { collections: [], pageLinks: {} };
}

function renderPdfWithWindowsWinRt(pdfAbsPath, outTempDir) {
  const psScript = `
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1'
})[0]
Function Await($WinRtTask, $ResultType) {
  $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
  $netTask = $asTask.Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  $netTask.Result
}
$asAction = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction'
})[0]
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime]
$null = [Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType=WindowsRuntime]
$null = [Windows.Data.Pdf.PdfPageRenderOptions, Windows.Data.Pdf, ContentType=WindowsRuntime]
$pdfFile = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($env:BOUTIQUE_PDF_IN)) ([Windows.Storage.StorageFile])
$pdfDoc = Await ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($pdfFile)) ([Windows.Data.Pdf.PdfDocument])
$count = [int]$pdfDoc.PageCount
for ($i = 0; $i -lt $count; $i++) {
  $page = $pdfDoc.GetPage($i)
  $num = ($i + 1).ToString('D2')
  $outPath = Join-Path $env:BOUTIQUE_PNG_OUT "page-$num.png"
  [System.IO.File]::WriteAllBytes($outPath, [byte[]]@())
  $outStorage = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($outPath)) ([Windows.Storage.StorageFile])
  $stream = Await ($outStorage.OpenAsync([Windows.Storage.FileAccessMode]::ReadWrite)) ([Windows.Storage.Streams.IRandomAccessStream])
  $opts = New-Object Windows.Data.Pdf.PdfPageRenderOptions
  $opts.DestinationWidth = ${VIEWER_PAGE_WIDTH}
  $taskAction = $asAction.Invoke($null, @($page.RenderToStreamAsync($stream, $opts)))
  $taskAction.Wait(-1) | Out-Null
  $stream.Dispose()
}
Write-Output "PAGE_COUNT=$count"
`;
  const res = spawnSync(
    "powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", psScript],
    {
      env: {
        ...process.env,
        BOUTIQUE_PDF_IN: pdfAbsPath,
        BOUTIQUE_PNG_OUT: outTempDir,
      },
      encoding: "utf8",
    }
  );
  if (res.status !== 0) {
    throw new Error(res.stderr || res.stdout || "Windows PDF render failed");
  }
}

function renderPdfWithPdftoppm(pdfAbsPath, outTempDir) {
  const res = spawnSync(
    "pdftoppm",
    [
      "-png",
      "-scale-to-x",
      String(VIEWER_PAGE_WIDTH),
      "-scale-to-y",
      "-1",
      pdfAbsPath,
      path.join(outTempDir, "page"),
    ],
    { encoding: "utf8" }
  );
  if (res.status !== 0) {
    throw new Error(res.stderr || "pdftoppm render failed");
  }
}

function optimizeRenderedPages(tempDir, finalViewerDir, finalBgDir) {
  const pngFiles = fs
    .readdirSync(tempDir)
    .filter((f) => f.toLowerCase().endsWith(".png"))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  if (!pngFiles.length) return { pages: [], bgPages: [] };

  const pyCmd = process.platform === "win32" ? "python" : "python3";
  const pyScript = `
import json, os, sys
from PIL import Image
in_dir, viewer_dir, bg_dir, bg_w = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
files = sorted([f for f in os.listdir(in_dir) if f.lower().endswith('.png')])
pages, bg_pages = [], []
for idx, fname in enumerate(files, start=1):
    src = os.path.join(in_dir, fname)
    v_name = f"page-{idx:02d}.webp"
    b_name = f"bg-{idx:02d}.webp"
    v_dst = os.path.join(viewer_dir, v_name)
    b_dst = os.path.join(bg_dir, b_name)
    with Image.open(src) as im:
        im = im.convert("RGB")
        vw, vh = im.size
        im.save(v_dst, "WEBP", quality=${VIEWER_WEBP_QUALITY}, method=5)
        bh = max(1, round(vh * (bg_w / vw)))
        bg_im = im.resize((bg_w, bh), Image.Resampling.LANCZOS)
        bg_im.save(b_dst, "WEBP", quality=68, method=5)
        pages.append({"page": idx, "filename": v_name, "width": vw, "height": vh})
        bg_pages.append({"page": idx, "filename": b_name, "width": bg_w, "height": bh})
print(json.dumps({"pages": pages, "bgPages": bg_pages}))
`;
  const pyRes = spawnSync(
    pyCmd,
    ["-c", pyScript, tempDir, finalViewerDir, finalBgDir, String(BG_PAGE_WIDTH)],
    { encoding: "utf8" }
  );

  if (pyRes.status === 0 && pyRes.stdout.trim()) {
    const parsed = JSON.parse(pyRes.stdout.trim());
    return {
      pages: parsed.pages.map((p) => ({
        page: p.page,
        src: `/${folderRel}/pages/${p.filename}`,
        width: p.width,
        height: p.height,
      })),
      bgPages: parsed.bgPages.map((p) => ({
        page: p.page,
        src: `/${folderRel}/bg-pages/${p.filename}`,
        width: p.width,
        height: p.height,
      })),
    };
  }

  const fallbackPages = pngFiles.map((fname, idx) => {
    const pageNum = idx + 1;
    const outName = `page-${String(pageNum).padStart(2, "0")}.png`;
    fs.copyFileSync(path.join(tempDir, fname), path.join(finalViewerDir, outName));
    fs.copyFileSync(path.join(tempDir, fname), path.join(finalBgDir, outName));
    return {
      page: pageNum,
      viewerSrc: `/${folderRel}/pages/${outName}`,
      bgSrc: `/${folderRel}/bg-pages/${outName}`,
    };
  });

  return {
    pages: fallbackPages.map((p) => ({
      page: p.page,
      src: p.viewerSrc,
      width: VIEWER_PAGE_WIDTH,
      height: Math.round(VIEWER_PAGE_WIDTH * 0.707),
    })),
    bgPages: fallbackPages.map((p) => ({
      page: p.page,
      src: p.bgSrc,
      width: BG_PAGE_WIDTH,
      height: Math.round(BG_PAGE_WIDTH * 0.707),
    })),
  };
}

function buildBoutiqueMedia() {
  seedFromLegacyFolder();
  prepareCustomThumbnail();

  const pdfInfo = resolveActivePdf();
  if (!pdfInfo) {
    cleanRenderedPdfAssets();
    console.log("[boutique] No PDF found — keeping coming soon cover.");
    return;
  }

  if (pdfManifestMatches(pdfInfo)) {
    console.log(`[boutique] Cached PDF assets valid (${pdfInfo.filename}).`);
    return;
  }

  console.log(`[boutique] Rendering viewer (1600px) & BG (600px) WebP pages from ${pdfInfo.filename}...`);
  cleanRenderedPdfAssets();
  ensureDir(pagesDir);
  ensureDir(bgPagesDir);

  const tempDir = path.join(publicBoutiqueDir, ".tmp-render");
  if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
  ensureDir(tempDir);

  try {
    if (process.platform === "win32") {
      renderPdfWithWindowsWinRt(pdfInfo.absPath, tempDir);
    } else {
      renderPdfWithPdftoppm(pdfInfo.absPath, tempDir);
    }

    const { pages, bgPages } = optimizeRenderedPages(tempDir, pagesDir, bgPagesDir);
    if (!pages.length) {
      throw new Error("Zero pages produced from PDF.");
    }

    const { collections, pageLinks } = extractPdfStructure(pdfInfo.absPath);
    const enrichedPages = pages.map((p) => ({
      ...p,
      links: pageLinks[String(p.page)] || [],
    }));
    const stat = fs.statSync(pdfInfo.absPath);
    const sha256 = computeFileSha256(pdfInfo.absPath);
    const manifest = {
      sourceFilename: pdfInfo.filename,
      pdfPath: pdfInfo.publicUrl,
      size: stat.size,
      mtimeMs: stat.mtimeMs,
      sha256,
      viewerWidth: VIEWER_PAGE_WIDTH,
      viewerQuality: VIEWER_WEBP_QUALITY,
      bgWidth: BG_PAGE_WIDTH,
      pageCount: enrichedPages.length,
      cover: enrichedPages[0].src,
      coverWidth: enrichedPages[0].width,
      coverHeight: enrichedPages[0].height,
      collections,
      pages: enrichedPages,
      bgPages,
    };

    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
    console.log(
      `[boutique] Generated ${pages.length} viewer & background WebP pages (${collections.length} collections detected).`
    );
  } catch (err) {
    console.warn(`[boutique] PDF render skipped: ${err.message}`);
    cleanRenderedPdfAssets();
  } finally {
    if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

buildBoutiqueMedia();
