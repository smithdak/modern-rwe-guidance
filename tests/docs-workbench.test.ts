import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const repoRoot = path.resolve(import.meta.dirname, "..");
const docsDir = path.join(repoRoot, "docs");

test("docs/ workbench passes syntax check, DOM ID parity, zero-CDN check, and data completeness", () => {
  for (const f of ["index.html", "styles.css", "app.js", "data.js", "data.json", ".nojekyll"]) {
    assert.equal(existsSync(path.join(docsDir, f)), true, `Missing docs/${f}`);
  }

  execFileSync(process.execPath, ["--check", path.join(docsDir, "app.js")]);
  execFileSync(process.execPath, ["--check", path.join(docsDir, "data.js")]);

  const html = readFileSync(path.join(docsDir, "index.html"), "utf8");
  const css = readFileSync(path.join(docsDir, "styles.css"), "utf8");
  const js = readFileSync(path.join(docsDir, "app.js"), "utf8");

  assert.equal(/https?:\/\/(?:cdn\.|fonts\.googleapis|unpkg\.com|cdnjs\.)/i.test(html + css + js), false);
  assert.match(css, /\[data-theme="dark"\]/);
  assert.match(css, /color-scheme:\s*dark/);
  assert.match(css, /\.table-scroll/);
  assert.match(css, /\.responsive-cards/);
  assert.match(css, /font-size:\s*16px/);
  assert.match(css, /mobile-reading/);
  assert.match(css, /@media print/);
  assert.match(html, /class="skip-link"/);
  assert.match(js, /hashchange/);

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
    guides: unknown[];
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
});
