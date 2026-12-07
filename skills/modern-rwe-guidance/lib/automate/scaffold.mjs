import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { resolveRepoOrSkillAsset } from "../core/data-dir.mjs";
import {
  buildStudyProfileBanner,
  DEFAULT_MRG_CONFIG,
  saveMrgConfig,
                    
} from "../core/mrgrc.mjs";

                                  
                     
         
         
                
                           
             
                      
                    
                         

export const VALID_SCAFFOLD_TYPES                                  = [
  "study-workspace",
  "mvr",
  "ful",
  "siv-agenda",
  "feasibility-scorecard",
  "pd-capa",
  "site-rescue-plan",
  "sponsor-update",
  "closeout-checklist",
]         ;

export function isValidScaffoldType(value        )                                {
  return (VALID_SCAFFOLD_TYPES                     ).includes(value);
}

function addDaysIso(baseIso        , days        )         {
  const dt = new Date(`${baseIso}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function renderScaffoldTemplate(
  artifactType                                                  ,
  options   
                    
                     
                           
                             
                     
    = {},
)         {
  const siteId = options.siteId || "SITE-101";
  const studyId = options.studyId || "RWE-STUDY-2026-01";
  const profile               = options.profile ?? "prospective-registry";
  const dateIso = options.dateIso || new Date().toISOString().slice(0, 10);
  const templatePath = resolveRepoOrSkillAsset(`templates/${artifactType}.md`);
  if (!existsSync(templatePath)) {
    throw new Error(`Missing template for "${artifactType}" at ${templatePath}`);
  }

  const banner = buildStudyProfileBanner({
    ...DEFAULT_MRG_CONFIG,
    studyProfile: profile,
    jurisdictions: options.jurisdictions ?? DEFAULT_MRG_CONFIG.jurisdictions,
  }).trimEnd();

  const raw = readFileSync(templatePath, "utf8").replace(/\r\n/g, "\n");
  return raw
    .replaceAll("{{SITE_ID}}", siteId)
    .replaceAll("{{STUDY_ID}}", studyId)
    .replaceAll("{{STUDY_PROFILE}}", profile)
    .replaceAll("{{DATE}}", dateIso)
    .replaceAll("{{DUE_DATE_7D}}", addDaysIso(dateIso, 7))
    .replaceAll("{{DUE_DATE_14D}}", addDaysIso(dateIso, 14))
    .replaceAll("{{DUE_DATE_30D}}", addDaysIso(dateIso, 30))
    .replaceAll("{{DUE_DATE_60D}}", addDaysIso(dateIso, 60))
    .replaceAll("{{DUE_DATE_90D}}", addDaysIso(dateIso, 90))
    .replaceAll("{{POLICY_BANNER}}", banner);
}

export function runScaffold(
  artifactType                      ,
  options   
                    
                     
                           
                             
                               
                    
                     
    = {},
)                             {
  const profile               = options.profile ?? "prospective-registry";
  const studyId = options.studyId || "RWE-STUDY-2026-01";
  const siteId = options.siteId || "SITE-101";

  if (artifactType === "study-workspace") {
    const targetDir = path.resolve(options.outputPath || ".");
    const writtenFiles           = [];

    const mrgrcPath = path.join(targetDir, ".mrgrc");
    if (!existsSync(mrgrcPath) || options.force) {
      saveMrgConfig(mrgrcPath, {
        ...DEFAULT_MRG_CONFIG,
        studyProfile: profile,
        jurisdictions: options.jurisdictions ?? DEFAULT_MRG_CONFIG.jurisdictions,
      });
      writtenFiles.push(mrgrcPath);
    }

    const csvAssets                                       = [
      {
        src: "templates/site-tracker.csv",
        dest: path.join(targetDir, "trackers", "site-portfolio-tracker.csv"),
      },
      {
        src: "templates/rgl-manifest.csv",
        dest: path.join(targetDir, "regulatory", "rgl-manifest.csv"),
      },
    ];

    for (const item of csvAssets) {
      if (!existsSync(item.dest) || options.force) {
        const srcAbs = resolveRepoOrSkillAsset(item.src);
        mkdirSync(path.dirname(item.dest), { recursive: true });
        writeFileSync(item.dest, readFileSync(srcAbs, "utf8"), "utf8");
        writtenFiles.push(item.dest);
      }
    }

    const sponsorBriefPath = path.join(
      targetDir,
      "reports",
      `sponsor-update-${studyId.toLowerCase()}.md`,
    );
    if (!existsSync(sponsorBriefPath) || options.force) {
      mkdirSync(path.dirname(sponsorBriefPath), { recursive: true });
      writeFileSync(
        sponsorBriefPath,
        renderScaffoldTemplate("sponsor-update", {
          siteId,
          studyId,
          profile,
          jurisdictions: options.jurisdictions,
          dateIso: options.dateIso,
        }),
        "utf8",
      );
      writtenFiles.push(sponsorBriefPath);
    }

    return { writtenFiles };
  }

  const rendered = renderScaffoldTemplate(artifactType, {
    siteId,
    studyId,
    profile,
    jurisdictions: options.jurisdictions,
    dateIso: options.dateIso,
  });

  const defaultName = `${artifactType}-${siteId.toLowerCase()}.md`;
  const outFile = path.resolve(options.outputPath || defaultName);

  if (existsSync(outFile) && !options.force) {
    throw new Error(
      `Target file already exists: ${outFile} (pass --force to overwrite)`,
    );
  }

  mkdirSync(path.dirname(outFile), { recursive: true });
  writeFileSync(outFile, rendered, "utf8");
  return { writtenFiles: [outFile] };
}
