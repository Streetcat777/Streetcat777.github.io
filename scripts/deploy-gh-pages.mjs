import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out");
const TMP_DIR = path.join(ROOT, ".gh-pages-tmp");
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://streetcat777.github.io";

function run(cmd, args, cwd = ROOT, envExtra = {}) {
  const res = spawnSync(cmd, args, {
    cwd,
    env: { ...process.env, ...envExtra },
    stdio: "inherit",
    shell: cmd.toLowerCase().endsWith(".cmd"),
  });
  if (res.status !== 0) {
    throw new Error(`${cmd} ${args.join(" ")} failed with exit code ${res.status}`);
  }
}

function getRemoteOriginUrl() {
  const res = spawnSync("git", ["remote", "get-url", "origin"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  if (res.status !== 0 || !res.stdout.trim()) {
    throw new Error("No git remote 'origin' configured.");
  }
  return res.stdout.trim();
}

function main() {
  const originUrl = getRemoteOriginUrl();
  const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";

  console.log(`[deploy] Building static site for ${SITE_URL}...`);
  run(npmCmd, ["run", "build"], ROOT, { NEXT_PUBLIC_SITE_URL: SITE_URL });

  if (!fs.existsSync(path.join(OUT_DIR, "index.html"))) {
    throw new Error("Build finished but out/index.html was not generated.");
  }

  fs.writeFileSync(path.join(OUT_DIR, ".nojekyll"), "", "utf8");

  if (fs.existsSync(TMP_DIR)) {
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(TMP_DIR, { recursive: true });

  try {
    fs.cpSync(OUT_DIR, TMP_DIR, { recursive: true });
    run("git", ["init", "-b", "gh-pages"], TMP_DIR);
    run("git", ["add", "-A"], TMP_DIR);
    run("git", ["commit", "-m", "Deploy static site to GitHub Pages"], TMP_DIR);
    run("git", ["push", "-f", originUrl, "HEAD:gh-pages"], TMP_DIR);
    console.log("[deploy] Successfully pushed static site to gh-pages.");
  } finally {
    if (fs.existsSync(TMP_DIR)) {
      fs.rmSync(TMP_DIR, { recursive: true, force: true });
    }
  }
}

main();
