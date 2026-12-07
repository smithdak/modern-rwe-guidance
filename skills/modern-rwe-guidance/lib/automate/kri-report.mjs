import { existsSync, readFileSync } from "node:fs";
import { parseCsvObjects } from "../core/csv.mjs";
import { resolveRepoOrSkillAsset } from "../core/data-dir.mjs";
import {                   } from "../core/mrgrc.mjs";

                                                  

                      
                   
                        
                          
                      
                
                          

                                
                                       
                                     
                           
                         
                            
                          
                                  
                                
                                   
                                 
                        
                      
                              
                            
                                       
                                     
 

                            
                              
                            
                              
                                          
 

                                    
                 
                   
                  
                 
                           
                   
                                  
                         
                                  
                      
                       
                             
                              
                   
                 
                    
                        
                            
 

                                     
                        
                     
                   
                     
                     
                        
                      
                                 
                                 
                            
                                                              
                      
                             
                                         
                         
 

function pickField(
  row                         ,
  aliases                   ,
)         {
  const lowerMap = new Map                ();
  for (const [k, v] of Object.entries(row)) {
    lowerMap.set(k.trim().toLowerCase().replace(/[\s-]+/g, "_"), String(v ?? "").trim());
  }
  for (const alias of aliases) {
    const val = lowerMap.get(alias.toLowerCase());
    if (val !== undefined && val !== "") {
      return val;
    }
  }
  return "";
}

function pickNum(
  row                         ,
  aliases                   ,
  fallback         = 0,
)         {
  const raw = pickField(row, aliases).replace(/%$/, "");
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function loadDefaultProfileConfig(profile              )   
                            
                       
  {
  const filePath = resolveRepoOrSkillAsset("standards-data/kri-default-thresholds.json");
  const parsed = JSON.parse(readFileSync(filePath, "utf8"))     
                     
                   
                                                         
      
   ;
  return parsed.profiles[profile] ?? parsed.profiles["prospective-registry"];
}

export function generateKriReport(
  trackerPath        ,
  options   
                           
                                   
    = {},
)                     {
  const profile               = options.profile ?? "prospective-registry";
  const defaults = loadDefaultProfileConfig(profile);
  let thresholds                = { ...defaults.thresholds };
  let studyQtls            = { ...defaults.studyQtls };

  if (options.thresholdsPath && existsSync(options.thresholdsPath)) {
    const custom = JSON.parse(readFileSync(options.thresholdsPath, "utf8"))     
                                          
                                     
     ;
    thresholds = { ...thresholds, ...(custom.thresholds ?? custom) };
    if (custom.studyQtls) {
      studyQtls = { ...studyQtls, ...custom.studyQtls };
    }
  }

  const raw = readFileSync(trackerPath, "utf8");
  let rows                                 = [];
  if (trackerPath.toLowerCase().endsWith(".json") || raw.trim().startsWith("[") || raw.trim().startsWith("{")) {
    const parsed = JSON.parse(raw)           ;
    rows = Array.isArray(parsed)
      ? (parsed                                  )
      : ((parsed                                              ).sites ?? []);
  } else {
    rows = parseCsvObjects(raw).rows;
  }

  const sites                      = rows.map((row, idx) => {
    const siteId = pickField(row, ["site_id", "siteid", "id"]) || `SITE-${idx + 1}`;
    const siteName = pickField(row, ["site_name", "name", "institution"]) || siteId;
    const country = pickField(row, ["country", "region"]) || "US";
    const status = pickField(row, ["status", "site_status"]) || "Enrolling";
    const targetEnrollment = Math.max(
      1,
      pickNum(row, ["target_enrollment", "target", "planned_enrollment"], 20),
    );
    const enrolled = pickNum(row, ["enrolled", "actual_enrollment", "subjects_enrolled"], 0);
    const activationDays = pickNum(row, ["activation_days", "ssu_days", "cycle_time_days"], 0);
    const daysSinceLastEnrollment = pickNum(
      row,
      ["days_since_last_enrollment", "days_since_fpi_or_lpi", "stagnant_days"],
      0,
    );
    const openQueries = pickNum(row, ["open_queries", "queries_open"], 0);
    const queriesGt30d = pickNum(
      row,
      ["queries_gt_30d", "queries_over_30d", "aged_queries"],
      0,
    );
    const overdueActionItems = pickNum(
      row,
      ["overdue_action_items", "overdue_actions", "open_overdue_items"],
      0,
    );
    const etmfCompletenessPct = pickNum(
      row,
      ["etmf_completeness_pct", "etmf_pct", "eisf_completeness_pct"],
      100,
    );
    const majorPds = pickNum(
      row,
      ["major_pds", "important_pds", "protocol_deviations_major"],
      0,
    );

    const enrollmentAttainmentPct = Math.round((enrolled / targetEnrollment) * 1000) / 10;

    let riskScore = 0;
    const riskFlags             = [];

    if (
      enrolled === 0 &&
      (daysSinceLastEnrollment >= thresholds.daysSinceLastEnrollmentAmber ||
        status.toLowerCase().includes("enroll") ||
        status.toLowerCase().includes("activ"))
    ) {
      riskFlags.push("ZERO_ENROLLER");
      riskScore += 28;
    } else if (enrollmentAttainmentPct < thresholds.enrollmentAttainmentRedPct) {
      riskScore += 22;
    } else if (enrollmentAttainmentPct < thresholds.enrollmentAttainmentAmberPct) {
      riskScore += 10;
    }

    if (
      queriesGt30d >= thresholds.queriesGt30dRed ||
      openQueries >= thresholds.openQueriesRed
    ) {
      riskFlags.push("QUERY_AGING_BREACH");
      riskScore += 22;
    } else if (
      queriesGt30d >= thresholds.queriesGt30dAmber ||
      openQueries >= thresholds.openQueriesAmber
    ) {
      riskFlags.push("QUERY_AGING_BREACH");
      riskScore += 10;
    }

    if (etmfCompletenessPct < thresholds.etmfCompletenessRedPct) {
      riskFlags.push("ETMF_BELOW_THRESHOLD");
      riskScore += 18;
    } else if (etmfCompletenessPct < thresholds.etmfCompletenessAmberPct) {
      riskFlags.push("ETMF_BELOW_THRESHOLD");
      riskScore += 8;
    }

    if (activationDays >= thresholds.activationDaysRed) {
      riskFlags.push("ACTIVATION_DELAY");
      riskScore += 14;
    } else if (activationDays >= thresholds.activationDaysAmber) {
      riskFlags.push("ACTIVATION_DELAY");
      riskScore += 6;
    }

    if (majorPds >= thresholds.majorPdsRed) {
      riskFlags.push("PD_CLUSTER");
      riskScore += 16;
    } else if (majorPds >= thresholds.majorPdsAmber) {
      riskScore += 6;
    }

    if (overdueActionItems >= thresholds.overdueActionItemsRed) {
      riskFlags.push("ACTION_ITEM_OVERDUE");
      riskScore += 14;
    } else if (overdueActionItems >= thresholds.overdueActionItemsAmber) {
      riskFlags.push("ACTION_ITEM_OVERDUE");
      riskScore += 6;
    }

    riskScore = Math.min(100, riskScore);

    let rag            = "GREEN";
    if (riskScore >= 45 || riskFlags.length >= 3 || riskFlags.includes("ZERO_ENROLLER")) {
      rag = "RED";
    } else if (riskScore >= 18 || riskFlags.length >= 1) {
      rag = "AMBER";
    }

    const recommendedAction = buildSiteRecommendation(rag, riskFlags);

    return {
      siteId,
      siteName,
      country,
      status,
      targetEnrollment,
      enrolled,
      enrollmentAttainmentPct,
      activationDays,
      daysSinceLastEnrollment,
      openQueries,
      queriesGt30d,
      overdueActionItems,
      etmfCompletenessPct,
      majorPds,
      rag,
      riskScore,
      riskFlags,
      recommendedAction,
    };
  });

  const sorted = [...sites].sort(
    (a, b) => b.riskScore - a.riskScore || a.siteId.localeCompare(b.siteId),
  );

  const redCount = sorted.filter((s) => s.rag === "RED").length;
  const amberCount = sorted.filter((s) => s.rag === "AMBER").length;
  const greenCount = sorted.filter((s) => s.rag === "GREEN").length;

  const totalSites = sorted.length;
  const totalEnrolled = sorted.reduce((acc, s) => acc + s.enrolled, 0);
  const totalTarget = sorted.reduce((acc, s) => acc + s.targetEnrollment, 0);
  const portfolioAttainmentPct =
    totalTarget > 0 ? Math.round((totalEnrolled / totalTarget) * 1000) / 10 : 0;
  const avgEtmfCompletenessPct =
    totalSites > 0
      ? Math.round(
          (sorted.reduce((acc, s) => acc + s.etmfCompletenessPct, 0) /
            totalSites) *
            10,
        ) / 10
      : 100;
  const totalQueriesGt30d = sorted.reduce((acc, s) => acc + s.queriesGt30d, 0);

  const redPct = totalSites > 0 ? (redCount / totalSites) * 100 : 0;
  const avgAgedQueries = totalSites > 0 ? totalQueriesGt30d / totalSites : 0;

  const qtlAlerts           = [];
  let qtlStatus                                  = "WITHIN_LIMITS";

  if (redPct >= studyQtls.maxRedSitesPctRed) {
    qtlStatus = "QTL_BREACH";
    qtlAlerts.push(
      `RED sites ratio (${redPct.toFixed(1)}%) breaches study QTL limit (${studyQtls.maxRedSitesPctRed}%).`,
    );
  } else if (redPct >= studyQtls.maxRedSitesPctAmber) {
    qtlStatus = "AMBER_WARNING";
    qtlAlerts.push(
      `RED sites ratio (${redPct.toFixed(1)}%) exceeds amber QTL threshold (${studyQtls.maxRedSitesPctAmber}%).`,
    );
  }

  if (avgEtmfCompletenessPct < studyQtls.minPortfolioEtmfPct) {
    qtlStatus = "QTL_BREACH";
    qtlAlerts.push(
      `Portfolio mean eTMF completeness (${avgEtmfCompletenessPct}%) is below QTL floor (${studyQtls.minPortfolioEtmfPct}%).`,
    );
  }

  if (avgAgedQueries > studyQtls.maxPortfolioQueriesGt30dPerSite) {
    if (qtlStatus === "WITHIN_LIMITS") qtlStatus = "AMBER_WARNING";
    qtlAlerts.push(
      `Mean aged queries >30d per site (${avgAgedQueries.toFixed(1)}) exceeds QTL target (${studyQtls.maxPortfolioQueriesGt30dPerSite}).`,
    );
  }

  const interventionQueue = sorted.filter((s) => s.rag !== "GREEN");
  const topNames = interventionQueue
    .slice(0, 3)
    .map((s) => `${s.siteId} (Score ${s.riskScore}: ${s.riskFlags.join(", ")})`)
    .join("; ");

  const sponsorSummary = [
    `Portfolio (${profile}): ${totalSites} sites active/tracked | ${totalEnrolled}/${totalTarget} enrolled (${portfolioAttainmentPct}% attainment).`,
    `Site RAG distribution: ${redCount} RED, ${amberCount} AMBER, ${greenCount} GREEN | Mean eTMF completeness: ${avgEtmfCompletenessPct}% | Queries >30d: ${totalQueriesGt30d}.`,
    `Study QTL Status: ${qtlStatus}${qtlAlerts.length > 0 ? ` (${qtlAlerts.join(" ")})` : ""}.`,
    interventionQueue.length > 0
      ? `Priority Intervention Focus: ${topNames}.`
      : "Priority Intervention Focus: All sites within GREEN KRI parameters.",
  ].join(" ");

  return {
    profile,
    totalSites,
    redCount,
    amberCount,
    greenCount,
    totalEnrolled,
    totalTarget,
    portfolioAttainmentPct,
    avgEtmfCompletenessPct,
    totalQueriesGt30d,
    qtlStatus,
    qtlAlerts,
    sites: sorted,
    interventionQueue,
    sponsorSummary,
  };
}

function buildSiteRecommendation(rag           , flags            )         {
  if (rag === "GREEN") {
    return "Maintain routine remote RBQM cadence.";
  }
  const actions           = [];
  if (flags.includes("ZERO_ENROLLER")) {
    actions.push("Initiate 30/60/90-day Site Rescue Plan & PI triage call");
  }
  if (flags.includes("QUERY_AGING_BREACH")) {
    actions.push("Run targeted EDC query resolution sprint with DM");
  }
  if (flags.includes("ETMF_BELOW_THRESHOLD")) {
    actions.push("Audit eISF/eTMF gaps via rgl-check & file missing Essential Records");
  }
  if (flags.includes("PD_CLUSTER")) {
    actions.push("Open CtQ root-cause CAPA and schedule co-monitoring review");
  }
  if (flags.includes("ACTION_ITEM_OVERDUE")) {
    actions.push("Escalate overdue FUL action items to COL & PI");
  }
  if (flags.includes("ACTIVATION_DELAY")) {
    actions.push("Review SSU/contract bottlenecks with RSU Lead");
  }
  return actions.join("; ") + ".";
}

export function formatKriReport(
  report                    ,
  format                              ,
)         {
  if (format === "json") {
    return JSON.stringify(report, null, 2) + "\n";
  }

  if (format === "text") {
    const lines = [
      `RBQM KRI & QTL Portfolio Report (${report.profile})`,
      `Sites: ${report.totalSites} (RED: ${report.redCount}, AMBER: ${report.amberCount}, GREEN: ${report.greenCount})`,
      `Enrollment: ${report.totalEnrolled}/${report.totalTarget} (${report.portfolioAttainmentPct}%) | Mean eTMF: ${report.avgEtmfCompletenessPct}% | Queries >30d: ${report.totalQueriesGt30d}`,
      `QTL Status: ${report.qtlStatus}`,
      "",
      "Intervention Queue:",
    ];
    for (const s of report.interventionQueue) {
      lines.push(
        `- [${s.rag}] ${s.siteId} (${s.siteName}) | Score=${s.riskScore} | Flags=${s.riskFlags.join(",") || "NONE"} | ${s.recommendedAction}`,
      );
    }
    lines.push("", "Sponsor Weekly Executive Summary:", report.sponsorSummary);
    return lines.join("\n") + "\n";
  }

  const md           = [
    `# RBQM Portfolio KRI & QTL Report (\`${report.profile}\`)`,
    "",
    `- **Portfolio Sites:** ${report.totalSites} (**RED:** ${report.redCount} | **AMBER:** ${report.amberCount} | **GREEN:** ${report.greenCount})`,
    `- **Enrollment Attainment:** ${report.totalEnrolled} / ${report.totalTarget} (${report.portfolioAttainmentPct}%)`,
    `- **Mean eTMF Completeness:** ${report.avgEtmfCompletenessPct}% | **Total Queries >30d:** ${report.totalQueriesGt30d}`,
    `- **Study QTL Status:** **${report.qtlStatus}**`,
    "",
  ];

  if (report.qtlAlerts.length > 0) {
    md.push("## Study-Level QTL Alerts", "");
    for (const alert of report.qtlAlerts) {
      md.push(`- ${alert}`);
    }
    md.push("");
  }

  md.push(
    "## Weekly Senior Site Manager Intervention Queue",
    "",
    "| Rank | RAG | Site ID | Site Name | Risk Score | Enrolled / Target | Aged Queries (>30d) | eTMF % | Risk Flags | Recommended Next Step |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  );

  report.interventionQueue.forEach((s, idx) => {
    md.push(
      `| ${idx + 1} | **${s.rag}** | \`${s.siteId}\` | ${s.siteName} | ${s.riskScore} | ${s.enrolled}/${s.targetEnrollment} (${s.enrollmentAttainmentPct}%) | ${s.queriesGt30d} | ${s.etmfCompletenessPct}% | ${s.riskFlags.map((f) => `\`${f}\``).join(", ") || "None"} | ${s.recommendedAction} |`,
    );
  });

  if (report.interventionQueue.length === 0) {
    md.push("| - | GREEN | All | All Sites | 0 | On Target | 0 | >=92% | None | Maintain routine RBQM cadence. |");
  }

  md.push(
    "",
    "## Sponsor Weekly Executive Summary",
    "",
    `> ${report.sponsorSummary}`,
    "",
  );

  return md.join("\n");
}
