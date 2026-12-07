import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const repoRoot = path.resolve(import.meta.dirname, "..");

test("all 12 ecosystem manifests exist, parse as valid JSON, and align on version", () => {
  const pkg = JSON.parse(
    readFileSync(path.join(repoRoot, "package.json"), "utf8"),
  ) as {
    name: string;
    version: string;
    contributes?: { chatSkills?: Array<{ path: string }> };
    pi?: { skills?: string[] };
  };
  assert.equal(pkg.name, "modern-rwe-guidance");
  assert.equal(pkg.contributes?.chatSkills?.length, 6);
  assert.deepEqual(pkg.pi?.skills, ["./skills"]);

  for (const chatSkill of pkg.contributes?.chatSkills ?? []) {
    const abs = path.resolve(repoRoot, chatSkill.path);
    assert.equal(existsSync(abs), true, `Missing chatSkill path ${chatSkill.path}`);
  }

  const manifests = [
    "plugin.json",
    "gemini-extension.json",
    "kimi.plugin.json",
    ".claude-plugin/plugin.json",
    ".claude-plugin/marketplace.json",
    ".cursor-plugin/plugin.json",
    ".codex-plugin/plugin.json",
    ".github/plugin/plugin.json",
    ".agents/plugins/marketplace.json",
    ".grok-plugin/marketplace.json",
  ];
  for (const rel of manifests) {
    const abs = path.join(repoRoot, rel);
    assert.equal(existsSync(abs), true, `Missing manifest ${rel}`);
    const parsed = JSON.parse(readFileSync(abs, "utf8")) as Record<string, unknown>;
    assert.ok(parsed);
    assert.match(readFileSync(abs, "utf8"), new RegExp(pkg.version));
  }

  assert.equal(
    existsSync(path.join(repoRoot, "policies", "modern-rwe-guidance.toml")),
    true,
  );
  assert.equal(existsSync(path.join(repoRoot, "action.yml")), true);

  for (const goldFile of [
    "PRODUCT.md",
    "DESIGN.md",
    "GETTING_STARTED_NO_CODE.md",
    "ARCHITECTURE.md",
    "GOVERNANCE.md",
    "SUPPORT.md",
    "THIRD_PARTY_NOTICES.md",
    ".github/CODEOWNERS",
    ".github/dependabot.yml",
    ".github/workflows/pages.yml",
    ".github/workflows/security-hygiene.yml",
  ]) {
    assert.equal(
      existsSync(path.join(repoRoot, goldFile)),
      true,
      `Missing GitHub gold-standard artifact: ${goldFile}`,
    );
  }
});

test("all standalone skill packs and reference markdown links resolve", () => {
  const skillsSrcRoot = path.join(repoRoot, "skills-src");
  const packs = readdirSync(skillsSrcRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  assert.equal(packs.length, 5);

  for (const pack of packs) {
    const skillMdPath = path.join(skillsSrcRoot, pack, "SKILL.md");
    assert.equal(existsSync(skillMdPath), true);
    const md = readFileSync(skillMdPath, "utf8");
    const matches = md.matchAll(/references\/[a-z0-9-]+\.md/g);
    for (const m of matches) {
      assert.equal(
        existsSync(path.join(skillsSrcRoot, pack, m[0])),
        true,
        `Broken reference link ${m[0]} in ${pack}/SKILL.md`,
      );
    }
  }
});
