import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const repoRoot = path.resolve(import.meta.dirname, "..");
const docsDir = path.join(repoRoot, "docs");
const assetsDir = path.join(repoRoot, "assets");

test("docs/ workbench passes syntax check, DOM ID parity, zero-CDN check, and data completeness", () => {
  for (const f of [
    "index.html",
    "styles.css",
    "app.js",
    "data.js",
    "data.json",
    ".nojekyll",
    "robots.txt",
    "sitemap.xml",
    "llms.txt",
    "social-preview.png",
  ]) {
    assert.equal(existsSync(path.join(docsDir, f)), true, `Missing docs/${f}`);
  }
  assert.equal(existsSync(path.join(assetsDir, "social-preview.png")), true, "Missing assets/social-preview.png");

  execFileSync(process.execPath, ["--check", path.join(docsDir, "app.js")]);
  execFileSync(process.execPath, ["--check", path.join(docsDir, "data.js")]);

  const html = readFileSync(path.join(docsDir, "index.html"), "utf8");
  const css = readFileSync(path.join(docsDir, "styles.css"), "utf8");
  const js = readFileSync(path.join(docsDir, "app.js"), "utf8");
  const llms = readFileSync(path.join(docsDir, "llms.txt"), "utf8");

  assert.equal(/https?:\/\/(?:cdn\.|fonts\.googleapis|unpkg\.com|cdnjs\.)/i.test(html + css + js), false);
  assert.match(css, /\[data-theme="dark"\]/);
  assert.match(css, /color-scheme:\s*dark/);
  assert.match(css, /\.table-scroll/);
  assert.match(css, /\.responsive-cards/);
  assert.match(css, /font-size:\s*16px/);
  assert.match(css, /mobile-reading/);
  assert.match(css, /@media print/);
  assert.equal(/transition\s*:\s*all\b/i.test(css), false, "docs/styles.css must not use transition: all");
  assert.match(html, /class="skip-link"/);
  assert.match(js, /hashchange/);

  // Social preview PNG magic bytes and exact 1280x640 IHDR dimensions
  const pngBytes = readFileSync(path.join(assetsDir, "social-preview.png"));
  const expectedMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(pngBytes.subarray(0, 8).equals(expectedMagic), true, "assets/social-preview.png invalid PNG signature");
  assert.equal(pngBytes.subarray(12, 16).toString("ascii"), "IHDR", "assets/social-preview.png missing IHDR chunk");
  assert.equal(pngBytes.readUInt32BE(16), 1280, "assets/social-preview.png width must be 1280");
  assert.equal(pngBytes.readUInt32BE(20), 640, "assets/social-preview.png height must be 640");

  // SEO, social meta, inline SVG favicon, and JSON-LD SoftwareApplication checks in docs/index.html
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  assert.ok(descMatch, 'docs/index.html missing <meta name="description">');
  assert.ok(
    descMatch[1].length >= 100 && descMatch[1].length <= 185,
    `docs/index.html meta description length ${descMatch[1].length} must be 100-185 chars`,
  );
  assert.match(html, /<link\s+rel="canonical"\s+href="https?:\/\/[^"]+"/i);
  assert.match(html, /<meta\s+property="og:title"\s+content="[^"]+"/i);
  assert.match(html, /<meta\s+property="og:description"\s+content="[^"]+"/i);
  assert.match(html, /<meta\s+property="og:image"\s+content="[^"]+"/i);
  assert.match(html, /<meta\s+name="twitter:card"\s+content="[^"]+"/i);
  assert.match(html, /<link\s+rel="icon"\s+type="image\/svg\+xml"\s+href="data:image\/svg\+xml,/i);

  const jsonLdMatch = html.match(/<script\s+type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/i);
  assert.ok(jsonLdMatch, "docs/index.html missing JSON-LD script block");
  const jsonLd = JSON.parse(jsonLdMatch[1]) as { "@type"?: string; name?: string };
  assert.equal(jsonLd["@type"], "SoftwareApplication");

  // Browser-vs-CLI parity markers in docs/app.js
  assert.match(js, /\bOVERDOSE_OFF_LABEL_LOE\b/, "docs/app.js missing OVERDOSE_OFF_LABEL_LOE PV parity");
  assert.match(js, /\bdate_iso\b/, "docs/app.js missing date_iso RGL parity");
  assert.match(js, /\bmaxPortfolioQueriesGt30dPerSite\b/, "docs/app.js missing maxPortfolioQueriesGt30dPerSite KRI parity");

  // Every document.getElementById("...") in docs/app.js must exist in docs/index.html or be dynamically rendered in docs/app.js
  const combinedDom = html + "\n" + js;
  for (const m of js.matchAll(/document\.getElementById\("([^"]+)"\)/g)) {
    const id = m[1];
    assert.ok(
      combinedDom.includes(`id="${id}"`),
      `docs/app.js references #${id} which is missing from docs/index.html and docs/app.js`,
    );
  }

  const data = JSON.parse(readFileSync(path.join(docsDir, "data.json"), "utf8")) as {
    guides: Array<{ id: string }>;
    rules: unknown[];
    templates: unknown[];
    samples: Record<string, string>;
  };
  assert.equal(data.guides.length, 52);
  assert.equal(data.rules.length, 32);
  assert.equal(data.templates.length, 10);
  assert.ok(data.samples.siteTrackerCsv.includes("SITE-101"));
  assert.ok(data.samples.rglManifestCsv.includes("RG-01.RT-01"));
  assert.ok(data.samples.callNotesMd.includes("Jane Doe"));

  // docs/llms.txt completeness: all 52 guide IDs and all 5 workflow commands
  for (const guide of data.guides) {
    assert.ok(llms.includes(guide.id), `docs/llms.txt missing guide ID "${guide.id}"`);
  }
  for (const cmd of ["redact", "kri-report", "rgl-check", "pv-triage", "scaffold"]) {
    assert.ok(llms.includes(cmd), `docs/llms.txt missing workflow command "${cmd}"`);
  }
});
