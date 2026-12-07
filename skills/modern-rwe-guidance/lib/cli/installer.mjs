import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
} from "node:fs";
import path from "node:path";
import { resolveSkillBaseDir } from "../core/data-dir.mjs";
import { getHomeDir } from "../core/mrgrc.mjs";

                         
            
                 
            
            
           
             
            
          

export const AVAILABLE_SKILLS = [
  "modern-rwe-guidance",
  "rwe-site-startup-and-feasibility",
  "rwe-monitoring-and-site-management",
  "rwe-data-privacy-and-rbqm",
  "rwe-regulatory-etmf-and-safety",
  "cro-matrix-leadership-and-automation",
]         ;

const AGENT_SUBDIRS                                              = {
  agents: path.join(".agents", "skills"),
  antigravity: path.join(".gemini", "antigravity", "skills"),
  claude: path.join(".claude", "skills"),
  cursor: path.join(".cursor", "skills"),
  codex: path.join(".codex", "skills"),
  copilot: path.join(".github", "skills"),
  gemini: path.join(".gemini", "skills"),
};

function copyDir(srcDir        , destDir        )       {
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

                                 
                                             
                    
                      
                      
                     
                   
                   
                 
 

                                 
                                             
                  
                   
                         
 

export function resolveInstallDestinations(options   
                      
                     
                   
 )           {
  if (options.targetDir) {
    return [path.resolve(options.targetDir)];
  }

  const baseRoot = options.global ? getHomeDir() : process.cwd();
  const agent = options.agent ?? "agents";
  if (agent === "all") {
    return (Object.keys(AGENT_SUBDIRS)                                      ).map(
      (k) => path.join(baseRoot, AGENT_SUBDIRS[k]),
    );
  }
  const rel = AGENT_SUBDIRS[agent] ?? AGENT_SUBDIRS.agents;
  return [path.join(baseRoot, rel)];
}

export function runInstaller(options                )                 {
  const skillsRoot = path.dirname(resolveSkillBaseDir());
  const selectedSkills = options.allSkills
    ? [...AVAILABLE_SKILLS]
    : options.skills && options.skills.length > 0
      ? options.skills
      : ["modern-rwe-guidance"];

  for (const s of selectedSkills) {
    if (!(AVAILABLE_SKILLS                     ).includes(s)) {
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
