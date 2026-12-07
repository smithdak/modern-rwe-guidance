import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
} from "node:fs";
import path from "node:path";
import { resolveSkillBaseDir } from "../core/data-dir.ts";
import { getHomeDir } from "../core/mrgrc.ts";

export type AgentTarget =
  | "agents"
  | "antigravity"
  | "claude"
  | "cursor"
  | "codex"
  | "copilot"
  | "gemini"
  | "all";

export const AVAILABLE_SKILLS = [
  "modern-rwe-guidance",
  "rwe-site-startup-and-feasibility",
  "rwe-monitoring-and-site-management",
  "rwe-data-privacy-and-rbqm",
  "rwe-regulatory-etmf-and-safety",
  "cro-matrix-leadership-and-automation",
] as const;

const AGENT_SUBDIRS: Record<Exclude<AgentTarget, "all">, string> = {
  agents: path.join(".agents", "skills"),
  antigravity: path.join(".gemini", "antigravity", "skills"),
  claude: path.join(".claude", "skills"),
  cursor: path.join(".cursor", "skills"),
  codex: path.join(".codex", "skills"),
  copilot: path.join(".github", "skills"),
  gemini: path.join(".gemini", "skills"),
};

function copyDir(srcDir: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true });
  const entries = readdirSync(srcDir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  for (const entry of entries) {
    const src = path.join(srcDir, entry.name);
    const dest = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDir(src, dest);
    } else if (entry.isFile()) {
      copyFileSync(src, dest);
    }
  }
}

export interface InstallOptions {
  action: "install" | "update" | "uninstall";
  skills?: string[];
  allSkills?: boolean;
  agent?: AgentTarget;
  targetDir?: string;
  global?: boolean;
  dryRun?: boolean;
  json?: boolean;
}

export interface InstallSummary {
  action: "install" | "update" | "uninstall";
  dryRun: boolean;
  skills: string[];
  destinations: string[];
}

export function resolveInstallDestinations(options: {
  agent?: AgentTarget;
  targetDir?: string;
  global?: boolean;
}): string[] {
  if (options.targetDir) {
    return [path.resolve(options.targetDir)];
  }

  const baseRoot = options.global ? getHomeDir() : process.cwd();
  const agent = options.agent ?? "agents";
  if (agent === "all") {
    return (Object.keys(AGENT_SUBDIRS) as Array<Exclude<AgentTarget, "all">>).map(
      (k) => path.join(baseRoot, AGENT_SUBDIRS[k]),
    );
  }
  const rel = AGENT_SUBDIRS[agent] ?? AGENT_SUBDIRS.agents;
  return [path.join(baseRoot, rel)];
}

export function runInstaller(options: InstallOptions): InstallSummary {
  const skillsRoot = path.dirname(resolveSkillBaseDir());
  const selectedSkills = options.allSkills
    ? [...AVAILABLE_SKILLS]
    : options.skills && options.skills.length > 0
      ? options.skills
      : ["modern-rwe-guidance"];

  for (const s of selectedSkills) {
    if (!(AVAILABLE_SKILLS as readonly string[]).includes(s)) {
      throw new Error(
        `Unknown skill "${s}". Available skills: ${AVAILABLE_SKILLS.join(", ")}`,
      );
    }
  }

  const destinations = resolveInstallDestinations({
    agent: options.agent,
    targetDir: options.targetDir,
    global: options.global,
  });

  if (!options.dryRun) {
    for (const destRoot of destinations) {
      for (const skillName of selectedSkills) {
        const destSkillDir = path.join(destRoot, skillName);
        if (options.action === "uninstall") {
          rmSync(destSkillDir, { recursive: true, force: true });
        } else {
          const srcSkillDir = path.join(skillsRoot, skillName);
          if (!existsSync(srcSkillDir)) {
            throw new Error(
              `Missing built skill directory: ${srcSkillDir}. Run "npm run build" first.`,
            );
          }
          rmSync(destSkillDir, { recursive: true, force: true });
          copyDir(srcSkillDir, destSkillDir);
        }
      }
    }
  }

  return {
    action: options.action,
    dryRun: Boolean(options.dryRun),
    skills: selectedSkills,
    destinations: destinations.map((d) => d.replace(/\\/g, "/")),
  };
}
