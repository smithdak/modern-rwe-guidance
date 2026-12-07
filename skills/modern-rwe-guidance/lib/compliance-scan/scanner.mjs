import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import {
  COMPLIANCE_RULES,
                    
                   
                    
} from "./rules.mjs";

                              
                 
                  
                         
                         
                
                  
                      
               
               
                 
                  
 

                              
                       
                        
                 
                   
                
                                   
                                   
                          
 

                              
                          
                 
                    
                    
                   
 

const SCANNABLE_EXTENSIONS = new Set([
  ".md",
  ".txt",
  ".csv",
  ".json",
  ".tsv",
  ".yaml",
  ".yml",
]);

const SKIP_DIRS = new Set([
  ".git",
  "node_modules",
  "skills",
  "docs",
  "evals",
]);

function toPosix(p        )         {
  return p.replace(/\\/g, "/");
}

function collectFiles(
  targets                   ,
  maxFiles        ,
)           {
  const collected           = [];
  const seen = new Set        ();

  const pushFile = (absFile        )       => {
    if (maxFiles > 0 && collected.length >= maxFiles) {
      return;
    }
    const resolved = path.resolve(absFile);
    if (seen.has(resolved)) {
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    if (!SCANNABLE_EXTENSIONS.has(ext)) {
      return;
    }
    seen.add(resolved);
    collected.push(resolved);
  };

  const walk = (dir        )       => {
    if (maxFiles > 0 && collected.length >= maxFiles) {
      return;
    }
    const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    for (const entry of entries) {
      if (maxFiles > 0 && collected.length >= maxFiles) {
        return;
      }
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) {
          continue;
        }
        walk(full);
      } else if (entry.isFile()) {
        pushFile(full);
      }
    }
  };

  for (const target of targets) {
    const absTarget = path.resolve(target);
    if (!existsSync(absTarget)) {
      continue;
    }
    const st = statSync(absTarget);
    if (st.isFile()) {
      pushFile(absTarget);
    } else if (st.isDirectory()) {
      walk(absTarget);
    }
  }

  return collected;
}

export function computeReadinessGrade(score        )         {
  if (score >= 97) return "A+";
  if (score >= 93) return "A";
  if (score >= 90) return "A-";
  if (score >= 85) return "B+";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

export function computeReadinessScore(
  errors        ,
  warnings        ,
  notes        ,
)         {
  const penalty = errors * 15 + warnings * 5 + notes * 1;
  return Math.max(0, Math.min(100, 100 - penalty));
}

export function scanPaths(
  targets                   ,
  options              = {},
)              {
  const baseDir = path.resolve(options.baseDir ?? process.cwd());
  const effectiveTargets = targets.length > 0 ? targets : [baseDir];
  const files = collectFiles(effectiveTargets, options.maxFiles ?? 0);

  const activeRules = COMPLIANCE_RULES.filter((rule) => {
    if (options.phiOnly && rule.category !== "phi-privacy") {
      return false;
    }
    if (options.category && rule.category !== options.category) {
      return false;
    }
    if (options.guide && rule.guideId !== options.guide) {
      return false;
    }
    return true;
  });

  const findings                = [];

  for (const absFile of files) {
    const raw = readFileSync(absFile, "utf8");
    const content = raw.replace(/\r\n/g, "\n");
    const rel = toPosix(path.relative(baseDir, absFile) || path.basename(absFile));
    const isGuideDoc =
      rel.startsWith("guides/") || rel.includes("/guides/");
    const isCsvFile = rel.toLowerCase().endsWith(".csv");

    const ctx              = {
      filePath: rel,
      content,
      lines: content.split("\n"),
      lowerContent: content.toLowerCase(),
      isGuideDoc,
      isCsvFile,
    };

    for (const rule of activeRules) {
      const matches = rule.scan(ctx);
      for (const m of matches) {
        findings.push({
          ruleId: rule.ruleId,
          guideId: rule.guideId,
          category: rule.category,
          severity: rule.severity,
          title: rule.title,
          message: rule.message,
          remediation: rule.remediation,
          file: rel,
          line: m.line,
          column: m.column,
          snippet: m.snippet,
        });
      }
    }
  }

  findings.sort(
    (a, b) =>
      a.file.localeCompare(b.file) ||
      a.line - b.line ||
      a.ruleId.localeCompare(b.ruleId),
  );

  let errors = 0;
  let warnings = 0;
  let notes = 0;
  for (const f of findings) {
    if (f.severity === "error") errors++;
    else if (f.severity === "warning") warnings++;
    else notes++;
  }

  const inspectionReadinessScore = computeReadinessScore(
    errors,
    warnings,
    notes,
  );
  const inspectionReadinessGrade = computeReadinessGrade(
    inspectionReadinessScore,
  );

  return {
    scannedFiles: files.length,
    totalFindings: findings.length,
    errors,
    warnings,
    notes,
    inspectionReadinessScore,
    inspectionReadinessGrade,
    findings,
  };
}
