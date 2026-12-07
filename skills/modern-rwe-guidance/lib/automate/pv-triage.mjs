import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
} from "node:fs";
import path from "node:path";
import { redactText } from "./redact.mjs";

                                                                  

                                  
               
               
                     
                 
                                 
                          
                          
                              
                       
                      
                           
                          
                            
 

                                 
                       
                       
                         
                             
                              
 

                         
                                                    
                     
                
                            
 

const PV_PATTERNS                           = [
  {
    signalCategory: "SAE_HOSPITALIZATION_DEATH",
    urgency: "24H_URGENT_VERIFY",
    regex:
      /\b(?:unplanned\s+hospitalization|hospitalized|hospitalization|patient\s+died|fatal\s+outcome|life-?threatening|congenital\s+anomaly|serious\s+adverse\s+event)\b/i,
    recommendedAction:
      "Confirm SAE Case ID with site and escalate to Study Safety Desk within 24h.",
  },
  {
    signalCategory: "PREGNANCY_EXPOSURE",
    urgency: "24H_URGENT_VERIFY",
    regex:
      /\b(?:pregnancy\s+exposure|positive\s+pregnancy|became\s+pregnant|pregnant\s+during\s+study)\b/i,
    recommendedAction:
      "Submit Pregnancy Exposure Report within 24h and obtain Safety Case ID.",
  },
  {
    signalCategory: "DEVICE_MALFUNCTION",
    urgency: "24H_URGENT_VERIFY",
    regex:
      /\b(?:device\s+malfunction|device\s+deficiency|implant\s+failure|device-?related\s+serious\s+injury)\b/i,
    recommendedAction:
      "Log Medical Device Deficiency / Vigilance report within 24h.",
  },
  {
    signalCategory: "OVERDOSE_OFF_LABEL_LOE",
    urgency: "CONFIRM_PV_LOGGED",
    regex:
      /\b(?:overdose|off-?label\s+use|medication\s+error|lack\s+of\s+(?:efficacy|therapeutic\s+effect))\b/i,
    recommendedAction:
      "Verify special-situation capture per PASS/NIS Safety Management Plan.",
  },
  {
    signalCategory: "AE_ADR_MENTION",
    urgency: "CONFIRM_PV_LOGGED",
    regex:
      /\b(?:infusion\s+reaction|adverse\s+drug\s+reaction|suspected\s+ADR|adverse\s+event|side\s+effect)\b/i,
    recommendedAction:
      "Reconcile AE/ADR entry in EDC AE log and Safety database.",
  },
];

const LOGGED_ID_RE =
  /\b(?:PV-\d+|SAE-\d+|PREG-\d+|MDR-\d+|AE-\d+|ADR-\d+|Safety\s+Case\s+ID\s*[:#]\s*[A-Z0-9-]+|0\s+unreported)\b/i;

function toPosix(p        )         {
  return p.replace(/\\/g, "/");
}

function collectFiles(targets                   )           {
  const out           = [];
  const seen = new Set        ();
  const exts = new Set([".md", ".txt", ".csv", ".log", ".json"]);

  const walk = (p        )       => {
    const abs = path.resolve(p);
    if (!existsSync(abs)) return;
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

  for (const t of targets) walk(t);
  return out;
}

export function runPvTriage(
  targets                   ,
  options                       = {},
)                 {
  const baseDir = path.resolve(options.baseDir ?? process.cwd());
  const files = collectFiles(targets);
  const findings                    = [];

  for (const absFile of files) {
    const raw = readFileSync(absFile, "utf8").replace(/\r\n/g, "\n");
    const rel = toPosix(path.relative(baseDir, absFile) || path.basename(absFile));
    const lines = raw.split("\n");

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;
      if (
        /\b(?:0\s+unreported|no\s+hospitalization|reconciled\s+0|newly\s+identified|please\s+escalate|safety\s+reminder)\b/i.test(
          line,
        )
      ) {
        continue;
      }

      for (const spec of PV_PATTERNS) {
        const m = spec.regex.exec(line);
        if (!m) continue;

        const contextWindow = `${lines[i - 1] ?? ""} ${line} ${lines[i + 1] ?? ""}`;
        const hasLoggedCaseId = LOGGED_ID_RE.test(contextWindow);
        if (hasLoggedCaseId) {
          continue;
        }

        const { redacted } = redactText(line.trim());
        findings.push({
          file: rel,
          line: i + 1,
          urgency: spec.urgency,
          signalCategory: spec.signalCategory,
          matchedTerm: m[0],
          hasLoggedCaseId: false,
          redactedSnippet: redacted.slice(0, 160),
          recommendedAction: spec.recommendedAction,
        });
        break;
      }
    }
  }

  findings.sort(
    (a, b) =>
      (a.urgency === "24H_URGENT_VERIFY" ? 0 : 1) -
        (b.urgency === "24H_URGENT_VERIFY" ? 0 : 1) ||
      a.file.localeCompare(b.file) ||
      a.line - b.line,
  );

  const urgent24hCount = findings.filter(
    (f) => f.urgency === "24H_URGENT_VERIFY",
  ).length;
  const confirmLoggedCount = findings.length - urgent24hCount;

  return {
    scannedFiles: files.length,
    totalSignals: findings.length,
    urgent24hCount,
    confirmLoggedCount,
    findings,
  };
}

export function formatPvTriageReport(
  report                ,
  format                              ,
)         {
  if (format === "json") {
    return JSON.stringify(report, null, 2) + "\n";
  }

  if (format === "text") {
    const lines = [
      `24-Hour Safety / Pharmacovigilance Signal Triage (PHI-Redacted Output)`,
      `Files scanned: ${report.scannedFiles} | Signals: ${report.totalSignals} (24H_URGENT_VERIFY: ${report.urgent24hCount}, CONFIRM_PV_LOGGED: ${report.confirmLoggedCount})`,
      "",
    ];
    for (const f of report.findings) {
      lines.push(
        `[${f.urgency}] ${f.file}:${f.line} (${f.signalCategory}) "${f.matchedTerm}"`,
      );
      lines.push(`  Snippet (Redacted): ${f.redactedSnippet}`);
      lines.push(`  Action: ${f.recommendedAction}`);
    }
    return lines.join("\n") + "\n";
  }

  const md           = [
    "# 24-Hour Safety / Pharmacovigilance Signal Reconciliation Table",
    "",
    "- **PHI_CHECK:** REDACTED (All snippets automatically sanitized before display)",
    `- **Files Scanned:** ${report.scannedFiles} | **Total Unlinked Signals:** ${report.totalSignals} (**24H_URGENT_VERIFY:** ${report.urgent24hCount} | **CONFIRM_PV_LOGGED:** ${report.confirmLoggedCount})`,
    "",
  ];

  if (report.findings.length === 0) {
    md.push("> No unlogged Safety / PV signals detected across scanned correspondence.");
    return md.join("\n") + "\n";
  }

  md.push(
    "| Urgency | Location | Signal Category | Matched Term | Redacted Excerpt | Recommended Action |",
    "| --- | --- | --- | --- | --- | --- |",
  );
  for (const f of report.findings) {
    const snippet = f.redactedSnippet.replace(/\|/g, "\\|");
    md.push(
      `| **${f.urgency}** | \`${f.file}:${f.line}\` | \`${f.signalCategory}\` | ${f.matchedTerm} | ${snippet} | ${f.recommendedAction} |`,
    );
  }
  return md.join("\n") + "\n";
}
