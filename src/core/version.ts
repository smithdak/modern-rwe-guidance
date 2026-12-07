import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { resolveSkillBaseDir } from "./data-dir.ts";

export function getPackageVersion(fromDir: string = import.meta.dirname): string {
  const skillDir = resolveSkillBaseDir(fromDir);
  const versionTxt = path.join(skillDir, "skill-version.txt");
  if (existsSync(versionTxt)) {
    const val = readFileSync(versionTxt, "utf8").trim();
    if (val) {
      return val;
    }
  }

  const pkgCandidates = [
    path.join(skillDir, "package.json"),
    path.resolve(fromDir, "../../package.json"),
    path.resolve(process.cwd(), "package.json"),
  ];

  for (const pkgPath of pkgCandidates) {
    if (existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as {
          version?: string;
        };
        if (pkg.version) {
          return pkg.version;
        }
      } catch {
        // continue to fallback
      }
    }
  }

  return "1.0.0";
}
