import { existsSync } from "node:fs";
import path from "node:path";

export function resolveSkillBaseDir(fromDir         = import.meta.dirname)         {
  const candidates = [
    path.resolve(fromDir, ".."),
    path.resolve(fromDir, "../.."),
    path.resolve(fromDir, "../../skills/modern-rwe-guidance"),
    path.resolve(process.cwd(), "skills/modern-rwe-guidance"),
  ];

  for (const candidate of candidates) {
    if (existsSync(path.join(candidate, "gen", "guides.json"))) {
      return candidate;
    }
  }

  return path.resolve(fromDir, "../../skills/modern-rwe-guidance");
}

export function resolveRepoOrSkillAsset(
  relPath        ,
  fromDir         = import.meta.dirname,
)         {
  const skillCandidate = path.join(resolveSkillBaseDir(fromDir), relPath);
  if (existsSync(skillCandidate)) {
    return skillCandidate;
  }

  const repoCandidate = path.resolve(fromDir, "../..", relPath);
  if (existsSync(repoCandidate)) {
    return repoCandidate;
  }

  return path.resolve(process.cwd(), relPath);
}
