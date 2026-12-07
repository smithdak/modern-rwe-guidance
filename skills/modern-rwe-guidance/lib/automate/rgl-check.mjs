import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { parseCsvObjects } from "../core/csv.mjs";
import { resolveRepoOrSkillAsset } from "../core/data-dir.mjs";
import {                   } from "../core/mrgrc.mjs";

                                  
               
                      
                     
                      
                                     
                        
                             
                        
                                            
                          
 

                                
                 
                                             
                         
                        
                     
                                 
 

                                 
                        
                   
                         
                     
                     
                       
                         
 

                       
                  
                      
                         
                 
                 
                   
                          
                           
                      
 

function loadCdiscMap()                    {
  const mapPath = resolveRepoOrSkillAsset("standards-data/cdisc-tmf-rwe-map.json");
  const data = JSON.parse(readFileSync(mapPath, "utf8"))     
                                   
   ;
  return data.recordTypes;
}

function parseRowsFromInput(targetPath        )                {
  const abs = path.resolve(targetPath);
  if (!existsSync(abs)) {
    throw new Error(`RGL manifest path not found: ${targetPath}`);
  }
  const st = statSync(abs);
  if (st.isDirectory()) {
    const csvCandidates = readdirSync(abs)
      .filter((f) => f.endsWith(".csv") || f.endsWith(".json"))
      .sort();
    if (csvCandidates.length === 0) {
      throw new Error(`No .csv or .json RGL manifest found inside directory ${targetPath}`);
    }
    return parseRowsFromInput(path.join(abs, csvCandidates[0]));
  }

  const raw = readFileSync(abs, "utf8");
  if (abs.toLowerCase().endsWith(".json") || raw.trim().startsWith("[") || raw.trim().startsWith("{")) {
    const parsed = JSON.parse(raw)           ;
    const arr = Array.isArray(parsed)
      ? parsed
      : ((parsed                           ).records ?? []);
    return arr.map((r) => normalizeRow(r                           ));
  }

  const { rows } = parseCsvObjects(raw);
  return rows.map((r) => normalizeRow(r));
}

function normalizeRow(raw                         )              {
  const get = (k        )         => String(raw[k] ?? "").trim();
  return {
    site_id: get("site_id") || get("siteId") || "SITE-UNKNOWN",
    record_code: get("record_code") || get("recordCode") || "",
    document_title: get("document_title") || get("title") || "",
    status: get("status") || "",
    signed: get("signed") || "",
    date_iso: get("date_iso") || get("date") || "",
    expiry_date_iso: get("expiry_date_iso") || get("expiry_date") || "",
    protocol_version: get("protocol_version") || "",
    icf_version: get("icf_version") || "",
  };
}

function daysBetween(fromIso        , toIso        )                {
  const a = Date.parse(`${fromIso}T00:00:00Z`);
  const b = Date.parse(`${toIso}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    return null;
  }
  return Math.round((b - a) / 86400000);
}

export function runRglCheck(
  manifestPath        ,
  options   
                           
                            
                      
    = {},
)                 {
  const profile               = options.profile ?? "prospective-registry";
  const expiryWarnDays = options.expiryWarnDays ?? 60;
  const asOfDate =
    options.asOfDate && /^\d{4}-\d{2}-\d{2}$/.test(options.asOfDate)
      ? options.asOfDate
      : new Date().toISOString().slice(0, 10);

  const specs = loadCdiscMap().filter(
    (s) => s.rglMandatory && s.applicableProfiles.includes(profile),
  );
  const rows = parseRowsFromInput(manifestPath);

  const bySite = new Map                       ();
  for (const row of rows) {
    const list = bySite.get(row.site_id) ?? [];
    list.push(row);
    bySite.set(row.site_id, list);
  }

  // Determine expected highest active protocol version across manifest
  const allProtocolVersions = rows
    .map((r) => r.protocol_version)
    .filter(Boolean)
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  const expectedProtocolVersion = allProtocolVersions[0] ?? null;

  const sites                  = [];
  const siteIds = Array.from(bySite.keys()).sort((a, b) => a.localeCompare(b));

  for (const siteId of siteIds) {
    const siteRows = bySite.get(siteId) ?? [];
    const byCode = new Map                     ();
    for (const r of siteRows) {
      byCode.set(r.record_code, r);
    }

    const blockers           = [];
    const expiringSoonWarnings           = [];
    let verifiedCount = 0;

    for (const spec of specs) {
      const rec = byCode.get(spec.code);
      if (!rec) {
        blockers.push(`Missing mandatory CDISC TMF V1 record ${spec.code} (${spec.recordType})`);
        continue;
      }

      const statusLower = rec.status.toLowerCase();
      if (
        statusLower === "pending" ||
        statusLower === "draft" ||
        statusLower === "missing" ||
        statusLower === "rejected"
      ) {
        blockers.push(
          `${spec.code} (${rec.document_title || spec.recordType}) status is "${rec.status}" (must be Filed/Executed)`,
        );
        continue;
      }

      if (spec.requiresSignature && rec.signed.toLowerCase() !== "true" && rec.signed.toLowerCase() !== "yes") {
        blockers.push(
          `${spec.code} (${rec.document_title || spec.recordType}) is unsigned`,
        );
        continue;
      }

      if (!rec.date_iso || !/^\d{4}-\d{2}-\d{2}$/.test(rec.date_iso)) {
        blockers.push(
          `${spec.code} (${rec.document_title || spec.recordType}) missing ISO date (YYYY-MM-DD)`,
        );
        continue;
      }

      if (spec.tracksExpiry && rec.expiry_date_iso) {
        const remaining = daysBetween(asOfDate, rec.expiry_date_iso);
        if (remaining !== null) {
          if (remaining < 0) {
            blockers.push(
              `${spec.code} (${rec.document_title || spec.recordType}) expired on ${rec.expiry_date_iso} (${Math.abs(remaining)}d overdue as of ${asOfDate})`,
            );
            continue;
          }
          if (remaining <= expiryWarnDays) {
            expiringSoonWarnings.push(
              `${spec.code} (${rec.document_title || spec.recordType}) expires in ${remaining}d (${rec.expiry_date_iso})`,
            );
          }
        }
      }

      if (
        spec.versionTracked === "protocol" &&
        expectedProtocolVersion &&
        rec.protocol_version &&
        rec.protocol_version !== expectedProtocolVersion
      ) {
        blockers.push(
          `${spec.code} (${rec.document_title || spec.recordType}) cites Protocol v${rec.protocol_version}; study active version is v${expectedProtocolVersion}`,
        );
        continue;
      }

      verifiedCount++;
    }

    sites.push({
      siteId,
      rglStatus: blockers.length === 0 ? "GREEN_LIGHT_READY" : "BLOCKED",
      mandatoryCount: specs.length,
      verifiedCount,
      blockers,
      expiringSoonWarnings,
    });
  }

  const readyCount = sites.filter((s) => s.rglStatus === "GREEN_LIGHT_READY").length;
  const blockedCount = sites.length - readyCount;

  return {
    profile,
    asOfDate,
    expiryWarnDays,
    totalSites: sites.length,
    readyCount,
    blockedCount,
    sites,
  };
}

export function formatRglReport(
  report                ,
  format                              ,
)         {
  if (format === "json") {
    return JSON.stringify(report, null, 2) + "\n";
  }

  if (format === "text") {
    const lines = [
      `Regulatory Green Light (RGL) & eISF Audit (${report.profile}) as of ${report.asOfDate}`,
      `Sites: ${report.totalSites} | GREEN_LIGHT_READY: ${report.readyCount} | BLOCKED: ${report.blockedCount}`,
      "",
    ];
    for (const s of report.sites) {
      lines.push(
        `[${s.rglStatus}] ${s.siteId} (${s.verifiedCount}/${s.mandatoryCount} mandatory verified)`,
      );
      for (const b of s.blockers) {
        lines.push(`  BLOCKER: ${b}`);
      }
      for (const w of s.expiringSoonWarnings) {
        lines.push(`  EXPIRY_WARN (<=${report.expiryWarnDays}d): ${w}`);
      }
    }
    return lines.join("\n") + "\n";
  }

  const md           = [
    `# Regulatory Green Light (RGL) & CDISC TMF V1 Audit (\`${report.profile}\`)`,
    "",
    `- **As-Of Date:** ${report.asOfDate} | **Expiry Warning Window:** ${report.expiryWarnDays} days`,
    `- **Sites Audited:** ${report.totalSites} (**GREEN_LIGHT_READY:** ${report.readyCount} | **BLOCKED:** ${report.blockedCount})`,
    "",
    "| Site ID | RGL Status | Mandatory Verified | Blockers | Expiring-Soon Warnings |",
    "| --- | --- | --- | --- | --- |",
  ];

  for (const s of report.sites) {
    const blockers = s.blockers.length > 0 ? s.blockers.join("; ") : "None";
    const warns =
      s.expiringSoonWarnings.length > 0
        ? s.expiringSoonWarnings.join("; ")
        : "None";
    md.push(
      `| \`${s.siteId}\` | **${s.rglStatus}** | ${s.verifiedCount}/${s.mandatoryCount} | ${blockers} | ${warns} |`,
    );
  }

  return md.join("\n") + "\n";
}
