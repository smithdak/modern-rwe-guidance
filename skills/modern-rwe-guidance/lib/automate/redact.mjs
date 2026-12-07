import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

                                   
                     
                       
                            
                                       
                  
                 
                              
                         
                                   
     
 

                         
               
                
                
                                                        
 

const REDACT_PATTERNS                           = [
  {
    type: "SSN",
    token: "[REDACTED_SSN]",
    regex: /\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/g,
    replace: () => "[REDACTED_SSN]",
  },
  {
    type: "MRN",
    token: "[REDACTED_MRN]",
    regex:
      /(\b(?:MRN|Medical\s+Record(?:\s+Number|\s*#)?|Patient\s+Chart\s+ID)\s*[:#=-]?\s*)([A-Z0-9-]*\d{4,})\b/gi,
    replace: (_m, prefix) => `${prefix}[REDACTED_MRN]`,
  },
  {
    type: "HEALTH_PLAN_ID",
    token: "[REDACTED_HEALTH_PLAN_ID]",
    regex:
      /(\b(?:Health\s+Plan\s*(?:ID|#)|Beneficiary\s*(?:ID|#))\s*[:#=-]?\s*)([A-Z0-9-]*\d{4,})\b/gi,
    replace: (_m, prefix) => `${prefix}[REDACTED_HEALTH_PLAN_ID]`,
  },
  {
    type: "ACCOUNT",
    token: "[REDACTED_ACCOUNT]",
    regex:
      /(\bAccount\s*(?:Number|#)\s*[:#=-]?\s*)([A-Z0-9-]*\d{4,})\b/gi,
    replace: (_m, prefix) => `${prefix}[REDACTED_ACCOUNT]`,
  },
  {
    type: "DEVICE_ID",
    token: "[REDACTED_DEVICE_ID]",
    regex:
      /(\b(?:Device\s+Serial|Device\s+UDI|Implant\s+Serial)\s*[:#=-]?\s*)([A-Z0-9-]{6,})\b/gi,
    replace: (_m, prefix) => `${prefix}[REDACTED_DEVICE_ID]`,
  },
  {
    type: "DOB",
    token: "[REDACTED_DOB]",
    regex:
      /(\b(?:DOB|Date\s+of\s+Birth|Birthdate)\s*[:=-]?\s*)(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b/gi,
    replace: (_m, prefix) => `${prefix}[REDACTED_DOB]`,
  },
  {
    type: "NAME",
    token: "[REDACTED_NAME]",
    regex:
      /(\b(?:Patient\s+Name|Subject\s+Name|Pt\s+Name|Pt)\s*[:=-]\s*)([A-Z][a-z]{1,20}\s+[A-Z][a-z]{1,20})\b/g,
    replace: (_m, prefix) => `${prefix}[REDACTED_NAME]`,
  },
  {
    type: "EMAIL",
    token: "[REDACTED_EMAIL]",
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    replace: (match) => {
      if (/noreply@github\.com|sponsor-safety|clinical-ops/i.test(match)) {
        return match;
      }
      return "[REDACTED_EMAIL]";
    },
  },
  {
    type: "PHONE",
    token: "[REDACTED_PHONE]",
    regex:
      /(\b(?:Patient\s+)?(?:Phone|Tel|Mobile|Cell|Fax)\s*[:=-]\s*)(\+?\d[\d\s().-]{7,}\d)\b/gi,
    replace: (_m, prefix) => `${prefix}[REDACTED_PHONE]`,
  },
  {
    type: "PHONE_BARE",
    token: "[REDACTED_PHONE]",
    regex: /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g,
    replace: () => "[REDACTED_PHONE]",
  },
  {
    type: "ADDRESS",
    token: "[REDACTED_ADDRESS]",
    regex:
      /(\b(?:Patient\s+Address|Subject\s+Address|Home\s+Address|Street\s+Address|Address)\s*[:=-]\s*)(\d{1,5}\s+[A-Za-z0-9.\s]{3,40})/gi,
    replace: (_m, prefix) => `${prefix}[REDACTED_ADDRESS]`,
  },
  {
    type: "ZIP4",
    token: "[REDACTED_ZIP]",
    regex: /\b\d{5}-\d{4}\b/g,
    replace: () => "[REDACTED_ZIP]",
  },
  {
    type: "IP",
    token: "[REDACTED_IP]",
    regex:
      /\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g,
    replace: (match) => {
      if (match.startsWith("127.0.") || match.startsWith("0.0.")) {
        return match;
      }
      return "[REDACTED_IP]";
    },
  },
];

export function redactText(text        )   
                   
                       
                                 
  {
  let output = text;
  const byType                         = {};
  let replacements = 0;

  for (const pat of REDACT_PATTERNS) {
    output = output.replace(pat.regex, (...args          ) => {
      const fullMatch = args[0];
      const replaced = pat.replace(fullMatch, ...args.slice(1));
      if (replaced !== fullMatch) {
        replacements++;
        byType[pat.type] = (byType[pat.type] ?? 0) + 1;
      }
      return replaced;
    });
  }

  return { redacted: output, replacements, byType };
}

function toPosix(p        )         {
  return p.replace(/\\/g, "/");
}

function collectInputFiles(paths                   )           {
  const out           = [];
  const seen = new Set        ();
  const exts = new Set([".md", ".txt", ".csv", ".json", ".tsv", ".log"]);

  const walk = (p        )       => {
    const abs = path.resolve(p);
    if (!existsSync(abs)) {
      return;
    }
    const st = statSync(abs);
    if (st.isFile()) {
      if (!seen.has(abs) && exts.has(path.extname(abs).toLowerCase())) {
        seen.add(abs);
        out.push(abs);
      }
      return;
    }
    if (st.isDirectory()) {
      const entries = readdirSync(abs, { withFileTypes: true }).sort((a, b) =>
        a.name.localeCompare(b.name),
      );
      for (const e of entries) {
        if (e.name === ".git" || e.name === "node_modules") continue;
        walk(path.join(abs, e.name));
      }
    }
  };

  for (const p of paths) {
    walk(p);
  }
  return out;
}

export function runRedact(
  targets                   ,
  options   
                           
                      
                        
                     
    = {},
)                   {
  const baseDir = path.resolve(options.baseDir ?? process.cwd());
  const files = collectInputFiles(targets);
  const countsByType                         = {};
  const results                              = [];
  let filesWithPhi = 0;
  let totalReplacements = 0;

  for (const absFile of files) {
    const raw = readFileSync(absFile, "utf8");
    const { redacted, replacements, byType } = redactText(raw);
    const rel = toPosix(path.relative(baseDir, absFile) || path.basename(absFile));

    if (replacements > 0) {
      filesWithPhi++;
      totalReplacements += replacements;
      for (const [k, v] of Object.entries(byType)) {
        countsByType[k] = (countsByType[k] ?? 0) + v;
      }
    }

    let outputFile                = null;
    if (!options.checkOnly) {
      if (options.outDir) {
        const outTarget = path.resolve(
          options.outDir,
          path.isAbsolute(rel) || rel.startsWith("..")
            ? path.basename(absFile)
            : rel,
        );
        mkdirSync(path.dirname(outTarget), { recursive: true });
        writeFileSync(outTarget, ensurePhiHeader(redacted, absFile), "utf8");
        outputFile = toPosix(path.relative(baseDir, outTarget) || outTarget);
      } else if (options.inPlace && replacements > 0) {
        writeFileSync(absFile, ensurePhiHeader(redacted, absFile), "utf8");
        outputFile = rel;
      }
    }

    results.push({
      file: rel,
      outputFile,
      replacements,
      byType,
    });
  }

  return {
    totalFiles: files.length,
    filesWithPhi,
    totalReplacements,
    countsByType,
    results,
  };
}

function ensurePhiHeader(content        , absFile        )         {
  if (!absFile.toLowerCase().endsWith(".md")) {
    return content;
  }
  if (/PHI_CHECK\s*:/i.test(content)) {
    return content;
  }
  const normalized = content.replace(/\r\n/g, "\n");
  if (normalized.startsWith("# ")) {
    const firstNewline = normalized.indexOf("\n");
    if (firstNewline !== -1) {
      return (
        normalized.slice(0, firstNewline + 1) +
        "\n- **PHI_CHECK:** REDACTED\n" +
        normalized.slice(firstNewline + 1)
      );
    }
  }
  return `<!-- PHI_CHECK: REDACTED -->\n${normalized}`;
}
