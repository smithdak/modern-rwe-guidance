import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { scanPaths } from "../compliance-scan/scanner.mjs";
import { loadMrgConfig,                   } from "../core/mrgrc.mjs";

                               
                    
                                                 
                            
                                   
                                        
                          
                            
                            
                                  
                
                         
                          
                   
                     
                  
                                     
                                     
    
                              
                         
 

function collectWorkspaceSampleText(rootDir        )   
                     
                     
  {
  const fileList           = [];
  const chunks           = [];
  const maxFiles = 60;

  const walk = (dir        )       => {
    if (fileList.length >= maxFiles) return;
    const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    for (const entry of entries) {
      if (fileList.length >= maxFiles) return;
      if (
        entry.name === ".git" ||
        entry.name === "node_modules" ||
        entry.name === "skills" ||
        entry.name === "docs"
      ) {
        continue;
      }
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        const rel = path.relative(rootDir, full).replace(/\\/g, "/");
        fileList.push(rel);
        const ext = path.extname(entry.name).toLowerCase();
        if ([".md", ".csv", ".json", ".txt", ".yml", ".yaml"].includes(ext)) {
          try {
            chunks.push(readFileSync(full, "utf8").slice(0, 6000));
          } catch {
            // ignore unreadable files
          }
        }
      }
    }
  };

  if (existsSync(rootDir) && statSync(rootDir).isDirectory()) {
    walk(rootDir);
  }
  return { fileList, sampleText: chunks.join("\n") };
}

export function runDoctor(targetPath         = ".")               {
  const targetDir = path.resolve(targetPath);
  const loaded = loadMrgConfig(targetDir);
  const { fileList, sampleText } = collectWorkspaceSampleText(targetDir);

  const detectedSignals           = [];
  let recommendedStudyProfile               = loaded.config.studyProfile;

  if (/\b(?:PASS|Post-?Authorisation\s+Safety|GVP\s+Module\s+VIII|ICH\s+M14)\b/i.test(sampleText)) {
    detectedSignals.push("PASS / non-interventional safety surveillance indicators");
    recommendedStudyProfile = "pass-safety";
  } else if (/\b(?:pragmatic|hybrid|ePRO|DHT|decentralized)\b/i.test(sampleText)) {
    detectedSignals.push("Pragmatic / hybrid / decentralized workflow indicators");
    recommendedStudyProfile = "pragmatic-hybrid";
  } else if (/\b(?:retrospective|chart\s+abstraction|waiver\s+of\s+consent)\b/i.test(sampleText)) {
    detectedSignals.push("Retrospective chart abstraction indicators");
    recommendedStudyProfile = "retrospective-chart";
  } else if (/\b(?:registry|prospective|eConsent|enrollment)\b/i.test(sampleText)) {
    detectedSignals.push("Prospective observational registry indicators");
    recommendedStudyProfile = "prospective-registry";
  }

  const detectedSystems           = [];
  const systemChecks                          = [
    ["Veeva Vault (CTMS/eTMF/EDC)", /\b(?:Veeva|Vault\s+EDC|Vault\s+eTMF|Vault\s+CTMS)\b/i],
    ["Medidata Rave", /\b(?:Medidata|Rave\s+EDC)\b/i],
    ["Oracle Siebel CTMS", /\b(?:Siebel\s+CTMS|Oracle\s+CTMS)\b/i],
    ["Castor EDC / ePRO", /\bCastor\b/i],
    ["REDCap", /\bREDCap\b/i],
    ["EHR / OMOP / FHIR Linkage", /\b(?:OMOP|OHDSI|FHIR|Epic|Cerner)\b/i],
  ];
  for (const [label, re] of systemChecks) {
    if (re.test(sampleText)) {
      detectedSystems.push(label);
    }
  }

  const missingWorkspaceFiles           = [];
  if (!existsSync(path.join(targetDir, ".mrgrc"))) {
    missingWorkspaceFiles.push(".mrgrc");
  }
  if (!fileList.some((f) => f.includes("tracker") && f.endsWith(".csv"))) {
    missingWorkspaceFiles.push("trackers/site-portfolio-tracker.csv");
  }
  if (!fileList.some((f) => f.includes("rgl") && (f.endsWith(".csv") || f.endsWith(".json")))) {
    missingWorkspaceFiles.push("regulatory/rgl-manifest.csv");
  }

  const scan = scanPaths([targetDir], { baseDir: targetDir });

  const prioritizedGuides = [
    recommendedStudyProfile === "pass-safety"
      ? "ich-m14-non-interventional-safety"
      : "ich-e6-r3-annex-2-rwe-dct",
    "zero-phi-ai-hygiene-redaction",
    "pharmacovigilance-safety-rwe-pass",
    "kri-qtl-centralized-monitoring",
    "cdisc-tmf-standard-v1-essential-records",
  ];

  const relTarget =
    path.relative(process.cwd(), targetDir).replace(/\\/g, "/") || ".";
  const nextCommands           = [];
  if (scan.errors > 0 || scan.totalFindings > 0) {
    nextCommands.push(
      `modern-rwe-guidance compliance-scan ${relTarget} --format markdown`,
      `modern-rwe-guidance redact ${relTarget} --check`,
      `modern-rwe-guidance pv-triage ${relTarget} --format markdown`,
    );
  }
  const trackerFile = fileList.find((f) => f.includes("tracker") && f.endsWith(".csv"));
  if (trackerFile) {
    nextCommands.push(
      `modern-rwe-guidance kri-report ${relTarget === "." ? trackerFile : `${relTarget}/${trackerFile}`} --format markdown`,
    );
  }
  const rglFile = fileList.find((f) => f.includes("rgl") && f.endsWith(".csv"));
  if (rglFile) {
    nextCommands.push(
      `modern-rwe-guidance rgl-check ${relTarget === "." ? rglFile : `${relTarget}/${rglFile}`} --format markdown`,
    );
  }
  if (missingWorkspaceFiles.includes(".mrgrc")) {
    nextCommands.push(
      `modern-rwe-guidance set-study-profile ${recommendedStudyProfile}`,
    );
  }

  return {
    targetDir: targetDir.replace(/\\/g, "/"),
    configSource: loaded.source,
    configPath: loaded.configPath ? loaded.configPath.replace(/\\/g, "/") : null,
    activeStudyProfile: loaded.config.studyProfile,
    recommendedStudyProfile,
    jurisdictions: loaded.config.jurisdictions,
    detectedSignals,
    detectedSystems,
    missingWorkspaceFiles,
    scanSummary: {
      scannedFiles: scan.scannedFiles,
      totalFindings: scan.totalFindings,
      errors: scan.errors,
      warnings: scan.warnings,
      notes: scan.notes,
      inspectionReadinessScore: scan.inspectionReadinessScore,
      inspectionReadinessGrade: scan.inspectionReadinessGrade,
    },
    prioritizedGuides,
    nextCommands,
  };
}

export function formatDoctorReport(report              , asJson         )         {
  if (asJson) {
    return JSON.stringify(report, null, 2) + "\n";
  }

  const lines = [
    `Modern RWE Guidance — Study Workspace Doctor`,
    `Target: ${report.targetDir}`,
    `Config: ${report.configSource}${report.configPath ? ` (${report.configPath})` : ""} | Active Profile: ${report.activeStudyProfile} | Recommended: ${report.recommendedStudyProfile}`,
    `Jurisdictions: ${report.jurisdictions.join(", ")}`,
    `Inspection Readiness Score: ${report.scanSummary.inspectionReadinessScore}/100 (${report.scanSummary.inspectionReadinessGrade}) [${report.scanSummary.totalFindings} findings across ${report.scanSummary.scannedFiles} files]`,
    `Detected Signals: ${report.detectedSignals.join("; ") || "None"}`,
    `Detected Systems: ${report.detectedSystems.join(", ") || "None specified"}`,
    `Missing Recommended Workspace Artifacts: ${report.missingWorkspaceFiles.join(", ") || "None"}`,
    `Prioritized Guides: ${report.prioritizedGuides.join(", ")}`,
    `Next Commands:`,
    ...report.nextCommands.map((c) => `  - ${c}`),
  ];
  return lines.join("\n") + "\n";
}
