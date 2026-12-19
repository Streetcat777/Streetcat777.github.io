import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const FOLDER_REL = "company-profile";
const PDF_FILENAME = "Ascent-Hour-Productions-Company-Profile.pdf";
const VIEWER_PAGE_WIDTH = 1600;
const VIEWER_WEBP_QUALITY = 92;

const publicDir = path.join(ROOT, "public", FOLDER_REL);
const pdfAbsPath = path.join(publicDir, PDF_FILENAME);
const pagesDir = path.join(publicDir, "pages");
const manifestPath = path.join(publicDir, "pages-manifest.json");

const SECTION_LABELS = [
  { id: "overview", label: "Overview", startPage: 1 },
  { id: "about-us", label: "About Us", startPage: 2 },
  { id: "capabilities", label: "Capabilities", startPage: 3 },
  { id: "collaboration", label: "Collaboration", startPage: 4 },
  { id: "approach", label: "Process", startPage: 5 },
  { id: "contact", label: "Contact", startPage: 6 },
];

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function computeFileSha256(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function extractPdfLinks(targetPdfPath) {
  const pyCmd = process.platform === "win32" ? "python" : "python3";
  const pyScript = `
import json, re, sys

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
    return None

ordered_pages = []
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
        ordered_pages.append((obj_num, box or [0.0, 0.0, 960.0, 540.0]))

root_pages = get_catalog_pages_ref()
if root_pages is not None:
    collect_pages(root_pages, set())

page_links = {}
for page_idx, (p_obj, box) in enumerate(ordered_pages, start=1):
    body = objs.get(p_obj, b"")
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
            rx0, ry0 = min(coords[0], coords[2]), min(coords[1], coords[3])
            rx1, ry1 = max(coords[0], coords[2]), max(coords[1], coords[3])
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

print(json.dumps({"pageLinks": page_links}))
`;
  const res = spawnSync(pyCmd, ["-c", pyScript, targetPdfPath], { encoding: "utf8" });
  if (res.status === 0 && res.stdout.trim()) {
    try {
      const parsed = JSON.parse(res.stdout.trim());
      return parsed.pageLinks && typeof parsed.pageLinks === "object"
        ? parsed.pageLinks
        : {};
    } catch {}
  }
  return {};
}

function renderPdfPages(targetPdfPath, outTempDir) {
  if (process.platform === "win32") {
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
$pdfFile = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($env:CP_PDF_IN)) ([Windows.Storage.StorageFile])
$pdfDoc = Await ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($pdfFile)) ([Windows.Data.Pdf.PdfDocument])
for ($i = 0; $i -lt [int]$pdfDoc.PageCount; $i++) {
  $page = $pdfDoc.GetPage($i)
  $num = ($i + 1).ToString('D2')
  $outPath = Join-Path $env:CP_PNG_OUT "page-$num.png"
  [System.IO.File]::WriteAllBytes($outPath, [byte[]]@())
  $outStorage = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($outPath)) ([Windows.Storage.StorageFile])
  $stream = Await ($outStorage.OpenAsync([Windows.Storage.FileAccessMode]::ReadWrite)) ([Windows.Storage.Streams.IRandomAccessStream])
  $opts = New-Object Windows.Data.Pdf.PdfPageRenderOptions
  $opts.DestinationWidth = ${VIEWER_PAGE_WIDTH}
  $taskAction = $asAction.Invoke($null, @($page.RenderToStreamAsync($stream, $opts)))
  $taskAction.Wait(-1) | Out-Null
  $stream.Dispose()
}
`;
    const res = spawnSync(
      "powershell.exe",
      ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", psScript],
      {
        env: { ...process.env, CP_PDF_IN: targetPdfPath, CP_PNG_OUT: outTempDir },
        encoding: "utf8",
      }
    );
    if (res.status !== 0) {
      throw new Error(res.stderr || res.stdout || "Windows PDF render failed");
    }
    return;
  }

  const res = spawnSync(
    "pdftoppm",
    [
      "-png",
      "-scale-to-x",
      String(VIEWER_PAGE_WIDTH),
      "-scale-to-y",
      "-1",
      targetPdfPath,
      path.join(outTempDir, "page"),
    ],
    { encoding: "utf8" }
  );
  if (res.status !== 0) {
    throw new Error(res.stderr || "pdftoppm render failed");
  }
}

function optimizeToWebp(inDir, outDir) {
  const pyCmd = process.platform === "win32" ? "python" : "python3";
  const pyScript = `
import json, os, sys
from PIL import Image
in_dir, out_dir, qual = sys.argv[1], sys.argv[2], int(sys.argv[3])
files = sorted([f for f in os.listdir(in_dir) if f.lower().endswith('.png')])
pages = []
for idx, fname in enumerate(files, start=1):
    src = os.path.join(in_dir, fname)
    out_name = f"page-{idx:02d}.webp"
    dst = os.path.join(out_dir, out_name)
    with Image.open(src) as im:
        im = im.convert("RGB")
        w, h = im.size
        im.save(dst, "WEBP", quality=qual, method=5)
        pages.append({"page": idx, "filename": out_name, "width": w, "height": h})
print(json.dumps(pages))
`;
  const res = spawnSync(pyCmd, ["-c", pyScript, inDir, outDir, String(VIEWER_WEBP_QUALITY)], {
    encoding: "utf8",
  });
  if (res.status !== 0 || !res.stdout.trim()) {
    throw new Error(res.stderr || "WebP conversion failed");
  }
  return JSON.parse(res.stdout.trim());
}

function main() {
  if (!fs.existsSync(pdfAbsPath)) {
    throw new Error(`Missing Company Profile PDF at ${pdfAbsPath}`);
  }

  ensureDir(pagesDir);
  for (const old of fs.readdirSync(pagesDir)) {
    fs.rmSync(path.join(pagesDir, old), { recursive: true, force: true });
  }

  const tempDir = path.join(publicDir, ".tmp-render");
  if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
  ensureDir(tempDir);

  try {
    renderPdfPages(pdfAbsPath, tempDir);
    const rendered = optimizeToWebp(tempDir, pagesDir);
    if (!rendered.length) {
      throw new Error("Zero pages rendered from Company Profile PDF");
    }

    const pageLinks = extractPdfLinks(pdfAbsPath);
    const pages = rendered.map((p) => ({
      page: p.page,
      src: `/${FOLDER_REL}/pages/${p.filename}`,
      width: p.width,
      height: p.height,
      links: pageLinks[String(p.page)] || [],
    }));

    const stat = fs.statSync(pdfAbsPath);
    const sha256 = computeFileSha256(pdfAbsPath);

    const manifest = {
      sourceFilename: PDF_FILENAME,
      pdfPath: `/${FOLDER_REL}/${PDF_FILENAME}`,
      size: stat.size,
      sha256,
      viewerWidth: VIEWER_PAGE_WIDTH,
      viewerQuality: VIEWER_WEBP_QUALITY,
      pageCount: pages.length,
      cover: pages[0].src,
      coverWidth: pages[0].width,
      coverHeight: pages[0].height,
      sections: SECTION_LABELS.filter((s) => s.startPage <= pages.length),
      pages,
    };

    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
    console.log(
      `[company-profile] Generated ${pages.length} WebP pages (${pages[0].width}x${pages[0].height}) and manifest.`
    );
  } finally {
    if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main();
