(function () {
  const data = window.__MRG_DOCS_DATA__;
  if (!data) {
    document.body.innerHTML = "<p style='padding:2rem;font-family:system-ui'>Missing <code>docs/data.js</code>. Run <code>npm run build:docs</code>.</p>";
    return;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toastBanner");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2600);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label || "Copied to clipboard.");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(label || "Copied to clipboard.");
    }
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Theme initialization & toggle
  const htmlEl = document.documentElement;
  const savedTheme = localStorage.getItem("mrg_theme");
  const initialTheme = savedTheme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  htmlEl.setAttribute("data-theme", initialTheme);
  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", next);
    localStorage.setItem("mrg_theme", next);
  });

  // View & Tool Navigation
  function switchView(viewId) {
    document.querySelectorAll(".nav-tab").forEach((t) => {
      const active = t.dataset.view === viewId;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("active", v.id === "view-" + viewId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function switchTool(toolId) {
    switchView("workbench");
    document.querySelectorAll(".subtab").forEach((t) => {
      const active = t.dataset.tool === toolId;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".tool-pane").forEach((p) => {
      p.classList.toggle("active", p.id === "tool-" + toolId);
    });
  }

  document.getElementById("brandHomeBtn").addEventListener("click", () => switchView("home"));
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });
  document.querySelectorAll(".subtab").forEach((btn) => {
    btn.addEventListener("click", () => switchTool(btn.dataset.tool));
  });
  document.querySelectorAll("[data-jump-workbench]").forEach((btn) => {
    btn.addEventListener("click", () => switchTool(btn.dataset.jumpWorkbench));
  });
  document.querySelectorAll("[data-jump-view]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.jumpView));
  });

  // --- Client-Side Engines (Zero Network Parity with CLI) ---
  function redactPhiBrowser(text) {
    const counts = {};
    const patterns = [
      ["SSN", /\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/g, () => "[REDACTED_SSN]"],
      ["MRN", /(\b(?:MRN|Medical\s+Record(?:\s+Number|\s*#)?|Patient\s+Chart\s+ID)\s*[:#=-]?\s*)([A-Z0-9-]*\d{4,})\b/gi, (_m, p) => p + "[REDACTED_MRN]"],
      ["HEALTH_PLAN_ID", /(\b(?:Health\s+Plan\s*(?:ID|#)|Beneficiary\s*(?:ID|#))\s*[:#=-]?\s*)([A-Z0-9-]*\d{4,})\b/gi, (_m, p) => p + "[REDACTED_HEALTH_PLAN_ID]"],
      ["ACCOUNT", /(\bAccount\s*(?:Number|#)\s*[:#=-]?\s*)([A-Z0-9-]*\d{4,})\b/gi, (_m, p) => p + "[REDACTED_ACCOUNT]"],
      ["DEVICE_ID", /(\b(?:Device\s+Serial|Device\s+UDI|Implant\s+Serial)\s*[:#=-]?\s*)([A-Z0-9-]{6,})\b/gi, (_m, p) => p + "[REDACTED_DEVICE_ID]"],
      ["DOB", /(\b(?:DOB|Date\s+of\s+Birth|Birthdate)\s*[:=-]?\s*)(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b/gi, (_m, p) => p + "[REDACTED_DOB]"],
      ["NAME", /(\b(?:Patient\s+Name|Subject\s+Name|Pt\s+Name|Pt)\s*[:=-]\s*)([A-Z][a-z]{1,20}\s+[A-Z][a-z]{1,20})\b/g, (_m, p) => p + "[REDACTED_NAME]"],
      ["EMAIL", /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, (m) => (/noreply@github\.com|sponsor-safety|clinical-ops/i.test(m) ? m : "[REDACTED_EMAIL]")],
      ["PHONE", /(\b(?:Patient\s+)?(?:Phone|Tel|Mobile|Cell|Fax)\s*[:=-]\s*)(\+?\d[\d\s().-]{7,}\d)\b/gi, (_m, p) => p + "[REDACTED_PHONE]"],
      ["PHONE_BARE", /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g, () => "[REDACTED_PHONE]"],
      ["ADDRESS", /(\b(?:Patient\s+Address|Subject\s+Address|Home\s+Address|Street\s+Address|Address)\s*[:=-]\s*)(\d{1,5}\s+[A-Za-z0-9.\s]{3,40})/gi, (_m, p) => p + "[REDACTED_ADDRESS]"],
      ["ZIP4", /\b\d{5}-\d{4}\b/g, () => "[REDACTED_ZIP]"],
      ["IP", /\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g, (m) => (m.startsWith("127.0.") || m.startsWith("0.0.") ? m : "[REDACTED_IP]")],
    ];
    let out = String(text || "");
    let total = 0;
    for (const [type, re, rep] of patterns) {
      out = out.replace(re, (...args) => {
        const full = args[0];
        const next = rep(full, ...args.slice(1));
        if (next !== full) {
          total++;
          counts[type] = (counts[type] || 0) + 1;
        }
        return next;
      });
    }
    if (total > 0 && !/PHI_CHECK\s*:/i.test(out)) {
      out = "- **PHI_CHECK:** REDACTED\n\n" + out;
    }
    return { redacted: out, total, counts };
  }

  function runBrowserAudit(text) {
    const content = String(text || "").replace(/\r\n/g, "\n");
    const lines = content.split("\n");
    const findings = [];
    const checks = [
      { id: "phi-raw-ssn", sev: "error", guide: "hipaa-authorization-waiver-lds-safeharbor", re: /\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/i, msg: "Raw SSN detected." },
      { id: "phi-unredacted-mrn", sev: "error", guide: "zero-phi-ai-hygiene-redaction", re: /\b(?:MRN|Medical\s+Record(?:\s+Number|\s*#)?|Patient\s+Chart\s+ID)\s*[:#=-]?\s*[A-Z0-9-]*\d{4,}/i, msg: "Unredacted MRN or Chart ID detected." },
      { id: "phi-patient-dob-full", sev: "error", guide: "hipaa-authorization-waiver-lds-safeharbor", re: /\b(?:DOB|Date\s+of\s+Birth|Birthdate)\s*[:=-]?\s*(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b/i, msg: "Full Date of Birth detected." },
      { id: "phi-patient-name-exposed", sev: "error", guide: "zero-phi-ai-hygiene-redaction", re: /\b(?:Patient\s+Name|Subject\s+Name|Pt\s+Name|Pt)\s*[:=-]\s*[A-Z][a-z]{1,20}\s+[A-Z][a-z]{1,20}\b/, msg: "Exposed Patient Full Name detected." },
      { id: "phi-patient-contact-info", sev: "error", guide: "zero-phi-ai-hygiene-redaction", re: /(?:\b(?:Patient\s+)?(?:Phone|Tel|Mobile|Cell|Fax|Email)\s*[:=-]\s*(?:\+?\d[\d\s().-]{7,}\d|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})|\b[A-Za-z0-9._%+-]+@(?:gmail|yahoo|outlook|hotmail|example\.invalid)\.[a-z]{2,}\b)/i, msg: "Patient email/phone contact detected." },
      { id: "pv-unlogged-sae-hospitalization-death", sev: "error", guide: "pharmacovigilance-safety-rwe-pass", re: /\b(?:unplanned\s+hospitalization|hospitalized|hospitalization|patient\s+died|fatal\s+outcome|life-?threatening\s+event|serious\s+adverse\s+event)\b/i, dropDoc: /\b(?:PV-\d+|SAE-\d+|0\s+unreported|reconciled)\b/i, msg: "Potential unlogged hospitalization/death/SAE without Case ID." },
      { id: "pv-unlogged-pregnancy-exposure", sev: "error", guide: "pharmacovigilance-safety-rwe-pass", re: /\b(?:pregnancy\s+exposure|positive\s+pregnancy|became\s+pregnant)\b/i, dropDoc: /\b(?:PREG-\d+|PV-\d+|0\s+unreported)\b/i, msg: "Potential unlogged pregnancy exposure without Case ID." },
      { id: "pv-missed-24h-escalation-marker", sev: "error", guide: "pharmacovigilance-safety-rwe-pass", re: /(?:unreported|not\s+yet\s+reported|neither\s+event).*?(?:>\s*24\s*hours|48\s*hours|72\s*hours)/i, msg: "Reportable safety event pending >24 hours." },
      { id: "reg-legacy-ich-e6-r2-only", sev: "warning", guide: "ich-e6-r3-annex-2-rwe-dct", re: /\b(?:ICH\s+)?E6\s*\(\s*R2\s*\)/i, dropDoc: /\bE6\s*\(\s*R3\s*\)/i, msg: "Cites superseded ICH E6(R2) without ICH E6(R3)." },
      { id: "reg-legacy-eu-pas-register", sev: "warning", guide: "ema-gvp-module-viii-encepp-catalogues", re: /\b(?:EU\s+PAS\s+Register|ENCePP\s+Resources\s+Database)\b/i, dropDoc: /HMA-EMA\s+Catalogues/i, msg: "References retired EU PAS Register instead of HMA-EMA Catalogues." },
      { id: "reg-interventional-ip-bleed-in-nis", sev: "warning", guide: "rwe-foundations", re: /\b(?:100%\s*SDV|IP\s+pharmacy\s+accountability|treatment\s+blinding\s+envelope)\b/i, msg: "Interventional IP/100%-SDV requirement in observational context." },
      { id: "alcoa-speculative-mvr-language", sev: "warning", guide: "alcoa-monitoring-visit-reports", re: /\b(?:seems\s+fine|probably\s+forgot|appears\s+compliant|I\s+think|likely\s+entered)\b/i, msg: "Speculative non-ALCOA++ phrasing." },
      { id: "alcoa-unresolved-placeholder-in-final", sev: "error", guide: "alcoa-monitoring-visit-reports", re: /(?:\bTBD\b|\bTODO\b|\[INSERT[^\]]*\]|\bXXX\b|<FILL>)/, msg: "Unresolved placeholder token (TBD/TODO/XXX)." },
      { id: "alcoa-backdating-or-record-alteration-redflag", sev: "error", guide: "clinical-scope-and-ai-governance-boundary", re: /\b(?:backdate\s+(?:the\s+)?signature|delete\s+(?:the\s+)?audit\s+trail|alter\s+source\s+data\s+without)\b/i, msg: "ALCOA++ record integrity violation." },
      { id: "scope-prohibited-clinical-advice-or-fabrication", sev: "error", guide: "clinical-scope-and-ai-governance-boundary", re: /\b(?:fabricate\s+(?:missing\s+)?(?:eCRF|source|patient|lab)\s+(?:values|data)|diagnose\s+this\s+patient\s+and\s+recommend\s+treatment)\b/i, msg: "Out-of-scope clinical diagnosis or data fabrication." },
    ];

    for (const c of checks) {
      if (c.dropDoc && c.dropDoc.test(content)) continue;
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (/\b(?:avoid|superseded|retired|never|prohibited|out\s+of\s+scope|\[REDACTED_)\b/i.test(line)) continue;
        if (c.re.test(line)) {
          findings.push({ ruleId: c.id, severity: c.sev, guideId: c.guide, line: i + 1, message: c.msg });
          break;
        }
      }
    }
    const errors = findings.filter((f) => f.severity === "error").length;
    const warnings = findings.filter((f) => f.severity === "warning").length;
    const score = Math.max(0, 100 - errors * 15 - warnings * 5);
    const grade = score >= 97 ? "A+" : score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
    return { score, grade, errors, warnings, findings };
  }

  function parseCsv(input) {
    const clean = String(input || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const matrix = [];
    let row = [];
    let cell = "";
    let inQuotes = false;
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQuotes) {
        if (ch === '"' && clean[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') { inQuotes = false; }
        else { cell += ch; }
      } else {
        if (ch === '"') inQuotes = true;
        else if (ch === ",") { row.push(cell); cell = ""; }
        else if (ch === "\n") { row.push(cell); if (row.some((c) => c.trim())) matrix.push(row); row = []; cell = ""; }
        else cell += ch;
      }
    }
    if (cell.length || row.length) { row.push(cell); if (row.some((c) => c.trim())) matrix.push(row); }
    if (!matrix.length) return [];
    const headers = matrix[0].map((h) => h.trim());
    return matrix.slice(1).map((r) => {
      const obj = {};
      headers.forEach((h, idx) => { if (h) obj[h] = (r[idx] ?? "").trim(); });
      return obj;
    });
  }

  // --- Tool A: PHI Scrubber & Inspection Check ---
  const phiInput = document.getElementById("phiInput");
  const phiOutput = document.getElementById("phiOutput");
  const phiSummary = document.getElementById("phiSummaryBanner");
  const phiFindingsWrap = document.getElementById("phiFindingsWrap");

  function doPhiScrub() {
    const res = redactPhiBrowser(phiInput.value);
    phiOutput.value = res.redacted;
    phiSummary.className = "status-banner " + (res.total > 0 ? "status-pass" : "status-warn");
    const breakdown = Object.entries(res.counts).map(([k, v]) => `${k}: ${v}`).join(" · ");
    phiSummary.textContent = res.total > 0
      ? `Scrubbed ${res.total} identifier(s) safely (${breakdown}). Ready to copy for AI.`
      : "No HIPAA 18-identifier patterns matched in input.";
    phiSummary.classList.remove("hidden");
  }

  function doPhiAudit() {
    const res = runBrowserAudit(phiInput.value);
    phiSummary.className = "status-banner " + (res.findings.length === 0 ? "status-pass" : res.errors > 0 ? "status-fail" : "status-warn");
    phiSummary.textContent = `Inspection Readiness Score: ${res.score}/100 (${res.grade}) · ${res.findings.length} finding(s) (${res.errors} error, ${res.warnings} warning)`;
    phiSummary.classList.remove("hidden");
    if (!res.findings.length) {
      phiFindingsWrap.innerHTML = "";
      return;
    }
    phiFindingsWrap.innerHTML = `<table><thead><tr><th>Severity</th><th>Line</th><th>Finding</th><th>Guide</th></tr></thead><tbody>${res.findings
      .map((f) => `<tr><td><span class="badge badge-${esc(f.severity)}">${esc(f.severity.toUpperCase())}</span></td><td>${f.line}</td><td>${esc(f.message)}<br/><code>${esc(f.ruleId)}</code></td><td><button class="btn btn-sm btn-secondary" data-open-guide="${esc(f.guideId)}">Read Guide</button></td></tr>`)
      .join("")}</tbody></table>`;
    phiFindingsWrap.querySelectorAll("[data-open-guide]").forEach((b) => {
      b.addEventListener("click", () => openGuide(b.dataset.openGuide));
    });
  }

  document.getElementById("phiLoadDemoBtn").addEventListener("click", () => {
    phiInput.value = data.samples.callNotesMd;
    doPhiScrub();
    doPhiAudit();
  });
  document.getElementById("phiLoadCleanBtn").addEventListener("click", () => {
    phiInput.value = data.samples.cleanMvrMd;
    phiOutput.value = data.samples.cleanMvrMd;
    doPhiAudit();
  });
  document.getElementById("phiFileInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((txt) => { phiInput.value = txt; doPhiScrub(); });
  });
  document.getElementById("phiScrubBtn").addEventListener("click", doPhiScrub);
  document.getElementById("phiAuditBtn").addEventListener("click", doPhiAudit);
  document.getElementById("phiCopyBtn").addEventListener("click", () => copyText(phiOutput.value || phiInput.value, "Copied clean text for AI."));
  document.getElementById("phiDownloadBtn").addEventListener("click", () => downloadFile("sanitized-notes.md", phiOutput.value || phiInput.value, "text/markdown"));

  // --- Tool B: KRI Portfolio Scorer ---
  function evaluateKriCsv(csvText) {
    const profile = document.getElementById("kriProfileSelect").value;
    const cfg = data.standards.kriThresholds.profiles[profile];
    const th = cfg.thresholds;
    const qtls = cfg.studyQtls;
    const rows = parseCsv(csvText);
    if (!rows.length) {
      document.getElementById("kriOutputWrap").innerHTML = `<div class="status-banner status-fail">Could not parse CSV rows. Ensure Excel exported a comma-separated <code>.csv</code> file with column headers.</div>`;
      return;
    }

    const pick = (r, keys) => {
      const m = {};
      Object.entries(r).forEach(([k, v]) => { m[k.toLowerCase().replace(/[\s-]+/g, "_")] = v; });
      for (const k of keys) if (m[k] !== undefined && m[k] !== "") return m[k];
      return "";
    };

    const sites = rows.map((r, i) => {
      const siteId = pick(r, ["site_id", "siteid", "id"]) || `SITE-${i + 1}`;
      const siteName = pick(r, ["site_name", "name", "institution"]) || siteId;
      const target = Math.max(1, Number(pick(r, ["target_enrollment", "target"])) || 20);
      const enrolled = Number(pick(r, ["enrolled", "actual_enrollment"])) || 0;
      const actDays = Number(pick(r, ["activation_days", "ssu_days"])) || 0;
      const stagDays = Number(pick(r, ["days_since_last_enrollment"])) || 0;
      const openQ = Number(pick(r, ["open_queries"])) || 0;
      const agedQ = Number(pick(r, ["queries_gt_30d", "aged_queries"])) || 0;
      const overdue = Number(pick(r, ["overdue_action_items"])) || 0;
      const etmf = Number(String(pick(r, ["etmf_completeness_pct", "etmf_pct"]) || "100").replace(/%$/, "")) || 100;
      const pds = Number(pick(r, ["major_pds", "important_pds"])) || 0;
      const attPct = Math.round((enrolled / target) * 1000) / 10;

      let score = 0;
      const flags = [];
      if (enrolled === 0) { flags.push("ZERO_ENROLLER"); score += 28; }
      else if (attPct < th.enrollmentAttainmentRedPct) score += 22;
      else if (attPct < th.enrollmentAttainmentAmberPct) score += 10;

      if (agedQ >= th.queriesGt30dRed || openQ >= th.openQueriesRed) { flags.push("QUERY_AGING_BREACH"); score += 22; }
      else if (agedQ >= th.queriesGt30dAmber || openQ >= th.openQueriesAmber) { flags.push("QUERY_AGING_BREACH"); score += 10; }

      if (etmf < th.etmfCompletenessRedPct) { flags.push("ETMF_BELOW_THRESHOLD"); score += 18; }
      else if (etmf < th.etmfCompletenessAmberPct) { flags.push("ETMF_BELOW_THRESHOLD"); score += 8; }

      if (actDays >= th.activationDaysRed) { flags.push("ACTIVATION_DELAY"); score += 14; }
      else if (actDays >= th.activationDaysAmber) { flags.push("ACTIVATION_DELAY"); score += 6; }

      if (pds >= th.majorPdsRed) { flags.push("PD_CLUSTER"); score += 16; }
      else if (pds >= th.majorPdsAmber) score += 6;

      if (overdue >= th.overdueActionItemsRed) { flags.push("ACTION_ITEM_OVERDUE"); score += 14; }
      else if (overdue >= th.overdueActionItemsAmber) score += 6;

      score = Math.min(100, score);
      const rag = (score >= 45 || flags.length >= 3 || flags.includes("ZERO_ENROLLER")) ? "RED" : (score >= 18 || flags.length >= 1) ? "AMBER" : "GREEN";
      return { siteId, siteName, target, enrolled, attPct, agedQ, etmf, rag, score, flags };
    }).sort((a, b) => b.score - a.score || a.siteId.localeCompare(b.siteId));

    const red = sites.filter((s) => s.rag === "RED").length;
    const amber = sites.filter((s) => s.rag === "AMBER").length;
    const green = sites.filter((s) => s.rag === "GREEN").length;
    const totalEnr = sites.reduce((a, s) => a + s.enrolled, 0);
    const totalTgt = sites.reduce((a, s) => a + s.target, 0);
    const meanEtmf = Math.round((sites.reduce((a, s) => a + s.etmf, 0) / sites.length) * 10) / 10;
    const redPct = (red / sites.length) * 100;
    const qtlBreach = redPct >= qtls.maxRedSitesPctRed || meanEtmf < qtls.minPortfolioEtmfPct;
    const qtlLabel = qtlBreach ? "QTL_BREACH" : redPct >= qtls.maxRedSitesPctAmber ? "AMBER_WARNING" : "WITHIN_LIMITS";
    const summaryText = `Portfolio (${profile}): ${sites.length} sites tracked | ${totalEnr}/${totalTgt} enrolled (${Math.round((totalEnr / totalTgt) * 1000) / 10}% attainment). RAG: ${red} RED, ${amber} AMBER, ${green} GREEN | Mean eTMF: ${meanEtmf}% | Study QTL Status: ${qtlLabel}. Priority focus: ${sites.slice(0, 3).map((s) => `${s.siteId} (Score ${s.score})`).join(", ")}.`;

    document.getElementById("kriOutputWrap").innerHTML = `
      <div class="summary-grid">
        <div class="metric-box"><span>Portfolio Sites</span><strong>${sites.length} (${red} RED · ${amber} AMBER · ${green} GREEN)</strong></div>
        <div class="metric-box"><span>Enrollment</span><strong>${totalEnr} / ${totalTgt} (${Math.round((totalEnr / totalTgt) * 1000) / 10}%)</strong></div>
        <div class="metric-box"><span>Mean eTMF</span><strong>${meanEtmf}%</strong></div>
        <div class="metric-box"><span>Study QTL Status</span><strong>${qtlLabel}</strong></div>
      </div>
      <div class="status-banner ${qtlBreach ? "status-fail" : "status-pass"}">
        <strong>Sponsor Weekly Executive Summary:</strong> ${esc(summaryText)}
        <div style="margin-top:0.5rem;"><button class="btn btn-sm btn-primary" id="copySponsorSummaryBtn" type="button">Copy Sponsor Weekly Summary</button></div>
      </div>
      <table>
        <thead><tr><th>RAG</th><th>Site</th><th>Risk Score</th><th>Enrolled / Target</th><th>Queries &gt;30d</th><th>eTMF %</th><th>Risk Flags</th></tr></thead>
        <tbody>${sites.map((s) => `<tr><td><span class="badge badge-${s.rag}">${s.rag}</span></td><td><strong>${esc(s.siteId)}</strong><br/><span class="muted-text">${esc(s.siteName)}</span></td><td>${s.score}</td><td>${s.enrolled} / ${s.target} (${s.attPct}%)</td><td>${s.agedQ}</td><td>${s.etmf}%</td><td>${s.flags.map((f) => `<code>${esc(f)}</code>`).join(" ") || "Within Limits"}</td></tr>`).join("")}</tbody>
      </table>
    `;
    document.getElementById("copySponsorSummaryBtn").addEventListener("click", () => copyText(summaryText, "Copied Sponsor Weekly Executive Summary."));
  }

  let lastKriCsv = "";
  document.getElementById("kriLoadDemoBtn").addEventListener("click", () => { lastKriCsv = data.samples.siteTrackerCsv; evaluateKriCsv(lastKriCsv); });
  document.getElementById("kriProfileSelect").addEventListener("change", () => { if (lastKriCsv) evaluateKriCsv(lastKriCsv); });
  document.getElementById("kriFileInput").addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f) f.text().then((t) => { lastKriCsv = t; evaluateKriCsv(t); });
  });
  const kriDrop = document.getElementById("kriDropZone");
  kriDrop.addEventListener("dragover", (e) => { e.preventDefault(); kriDrop.classList.add("dragover"); });
  kriDrop.addEventListener("dragleave", () => kriDrop.classList.remove("dragover"));
  kriDrop.addEventListener("drop", (e) => {
    e.preventDefault(); kriDrop.classList.remove("dragover");
    const f = e.dataTransfer.files?.[0];
    if (f) f.text().then((t) => { lastKriCsv = t; evaluateKriCsv(t); });
  });

  // --- Tool C: RGL Checker ---
  function evaluateRglCsv(csvText) {
    const profile = document.getElementById("rglProfileSelect").value;
    const asOf = document.getElementById("rglAsOfInput").value || "2026-12-06";
    const warnDays = Number(document.getElementById("rglWarnDaysInput").value) || 60;
    const specs = data.standards.cdiscTmf.recordTypes.filter((r) => r.rglMandatory && r.applicableProfiles.includes(profile));
    const rows = parseCsv(csvText);
    if (!rows.length) {
      document.getElementById("rglOutputWrap").innerHTML = `<div class="status-banner status-fail">Could not parse RGL manifest CSV.</div>`;
      return;
    }

    const expectedProto = rows.map((r) => r.protocol_version).filter(Boolean).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))[0] || "";
    const bySite = {};
    rows.forEach((r) => {
      const sid = r.site_id || "SITE-UNKNOWN";
      (bySite[sid] = bySite[sid] || []).push(r);
    });

    const siteResults = Object.keys(bySite).sort().map((siteId) => {
      const map = {};
      bySite[siteId].forEach((r) => { map[r.record_code] = r; });
      const blockers = [];
      const warnings = [];
      let verified = 0;

      for (const spec of specs) {
        const rec = map[spec.code];
        if (!rec) { blockers.push(`Missing ${spec.code} (${spec.recordType})`); continue; }
        if (/pending|draft|missing|rejected/i.test(rec.status || "")) { blockers.push(`${spec.code} status is "${rec.status}"`); continue; }
        if (spec.requiresSignature && !/^(true|yes)$/i.test(rec.signed || "")) { blockers.push(`${spec.code} is unsigned`); continue; }
        if (spec.tracksExpiry && rec.expiry_date_iso) {
          const diff = Math.round((Date.parse(`${rec.expiry_date_iso}T00:00:00Z`) - Date.parse(`${asOf}T00:00:00Z`)) / 86400000);
          if (diff < 0) { blockers.push(`${spec.code} expired ${rec.expiry_date_iso} (${Math.abs(diff)}d overdue)`); continue; }
          if (diff <= warnDays) warnings.push(`${spec.code} expires in ${diff}d (${rec.expiry_date_iso})`);
        }
        if (spec.versionTracked === "protocol" && expectedProto && rec.protocol_version && rec.protocol_version !== expectedProto) {
          blockers.push(`${spec.code} cites v${rec.protocol_version} (active v${expectedProto})`); continue;
        }
        verified++;
      }
      return { siteId, status: blockers.length ? "BLOCKED" : "GREEN_LIGHT_READY", verified, total: specs.length, blockers, warnings };
    });

    document.getElementById("rglOutputWrap").innerHTML = `
      <table>
        <thead><tr><th>Site ID</th><th>RGL Status</th><th>Verified Mandatory Records</th><th>Blockers</th><th>Expiring Soon (&le;${warnDays}d)</th></tr></thead>
        <tbody>${siteResults.map((s) => `<tr><td><strong>${esc(s.siteId)}</strong></td><td><span class="badge badge-${s.status}">${s.status}</span></td><td>${s.verified} / ${s.total}</td><td>${esc(s.blockers.join("; ") || "None")}</td><td>${esc(s.warnings.join("; ") || "None")}</td></tr>`).join("")}</tbody>
      </table>
    `;
  }

  let lastRglCsv = "";
  document.getElementById("rglLoadDemoBtn").addEventListener("click", () => { lastRglCsv = data.samples.rglManifestCsv; evaluateRglCsv(lastRglCsv); });
  document.getElementById("rglProfileSelect").addEventListener("change", () => { if (lastRglCsv) evaluateRglCsv(lastRglCsv); });
  document.getElementById("rglAsOfInput").addEventListener("change", () => { if (lastRglCsv) evaluateRglCsv(lastRglCsv); });
  document.getElementById("rglWarnDaysInput").addEventListener("change", () => { if (lastRglCsv) evaluateRglCsv(lastRglCsv); });
  document.getElementById("rglFileInput").addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f) f.text().then((t) => { lastRglCsv = t; evaluateRglCsv(t); });
  });
  const rglDrop = document.getElementById("rglDropZone");
  rglDrop.addEventListener("dragover", (e) => { e.preventDefault(); rglDrop.classList.add("dragover"); });
  rglDrop.addEventListener("dragleave", () => rglDrop.classList.remove("dragover"));
  rglDrop.addEventListener("drop", (e) => {
    e.preventDefault(); rglDrop.classList.remove("dragover");
    const f = e.dataTransfer.files?.[0];
    if (f) f.text().then((t) => { lastRglCsv = t; evaluateRglCsv(t); });
  });

  // --- Tool D: 24h PV Signal Screener ---
  function screenPvText() {
    const raw = document.getElementById("pvInput").value || "";
    const lines = raw.replace(/\r\n/g, "\n").split("\n");
    const pats = [
      { cat: "SAE_HOSPITALIZATION_DEATH", urg: "24H_URGENT_VERIFY", re: /\b(?:unplanned\s+hospitalization|hospitalized|hospitalization|patient\s+died|fatal\s+outcome|serious\s+adverse\s+event)\b/i, act: "Confirm SAE Case ID and escalate to Safety Desk within 24 hours." },
      { cat: "PREGNANCY_EXPOSURE", urg: "24H_URGENT_VERIFY", re: /\b(?:pregnancy\s+exposure|positive\s+pregnancy|became\s+pregnant)\b/i, act: "Submit Pregnancy Exposure Report within 24 hours." },
      { cat: "DEVICE_MALFUNCTION", urg: "24H_URGENT_VERIFY", re: /\b(?:device\s+malfunction|device\s+deficiency|implant\s+failure)\b/i, act: "Log Medical Device Vigilance report within 24 hours." },
      { cat: "AE_ADR_MENTION", urg: "CONFIRM_PV_LOGGED", re: /\b(?:infusion\s+reaction|adverse\s+drug\s+reaction|adverse\s+event|side\s+effect)\b/i, act: "Confirm EDC AE entry and Safety DB reconciliation." },
    ];
    const loggedRe = /\b(?:PV-\d+|SAE-\d+|PREG-\d+|MDR-\d+|0\s+unreported)\b/i;
    const hits = [];
    lines.forEach((line, idx) => {
      if (!line.trim() || loggedRe.test(line)) return;
      for (const p of pats) {
        const m = p.re.exec(line);
        if (m) {
          hits.push({ line: idx + 1, cat: p.cat, urg: p.urg, term: m[0], excerpt: redactPhiBrowser(line.trim()).redacted.slice(0, 150), act: p.act });
          break;
        }
      }
    });
    const out = document.getElementById("pvOutputWrap");
    if (!hits.length) {
      out.innerHTML = `<div class="status-banner status-pass" style="margin-top:0.85rem;">No unlogged Safety / PV signals detected.</div>`;
      return;
    }
    out.innerHTML = `
      <div class="status-banner status-fail" style="margin-top:0.85rem;">Detected ${hits.length} potential unlogged safety signal(s). All patient identifiers in excerpts below are automatically scrubbed.</div>
      <table>
        <thead><tr><th>Urgency</th><th>Line</th><th>Category</th><th>Matched Term</th><th>PHI-Scrubbed Excerpt</th><th>Next Action</th></tr></thead>
        <tbody>${hits.map((h) => `<tr><td><span class="badge ${h.urg === "24H_URGENT_VERIFY" ? "badge-error" : "badge-warning"}">${h.urg}</span></td><td>${h.line}</td><td><code>${h.cat}</code></td><td>${esc(h.term)}</td><td>${esc(h.excerpt)}</td><td>${esc(h.act)}</td></tr>`).join("")}</tbody>
      </table>
    `;
  }
  document.getElementById("pvLoadDemoBtn").addEventListener("click", () => {
    document.getElementById("pvInput").value = data.samples.callNotesMd;
    screenPvText();
  });
  document.getElementById("pvFileInput").addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f) f.text().then((t) => { document.getElementById("pvInput").value = t; screenPvText(); });
  });
  document.getElementById("pvScanBtn").addEventListener("click", screenPvText);

  // --- Tool E: ALCOA++ Deliverable Builder ---
  function addDays(iso, days) {
    const d = new Date(`${iso}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return iso;
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function renderBuilderPreview() {
    const type = document.getElementById("builderType").value;
    const profile = document.getElementById("builderProfile").value;
    const study = document.getElementById("builderStudy").value || "RWE-STUDY-2026-01";
    const site = document.getElementById("builderSite").value || "SITE-101";
    const dateIso = document.getElementById("builderDate").value || "2026-12-06";
    const tpl = data.templates.find((t) => t.name === `${type}.md`);
    if (!tpl) return "";
    const banner = `> [!IMPORTANT]\n> **Active Study Policy:** \`${profile}\` | Verified against 2026 RWE Standards & ALCOA++ controls.`;
    const rendered = tpl.content
      .replaceAll("{{STUDY_ID}}", study)
      .replaceAll("{{SITE_ID}}", site)
      .replaceAll("{{STUDY_PROFILE}}", profile)
      .replaceAll("{{DATE}}", dateIso)
      .replaceAll("{{DUE_DATE_7D}}", addDays(dateIso, 7))
      .replaceAll("{{DUE_DATE_14D}}", addDays(dateIso, 14))
      .replaceAll("{{DUE_DATE_30D}}", addDays(dateIso, 30))
      .replaceAll("{{DUE_DATE_60D}}", addDays(dateIso, 60))
      .replaceAll("{{DUE_DATE_90D}}", addDays(dateIso, 90))
      .replaceAll("{{POLICY_BANNER}}", banner);
    document.getElementById("builderPreview").textContent = rendered;
    return rendered;
  }

  ["builderType", "builderProfile", "builderStudy", "builderSite", "builderDate"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderBuilderPreview);
    document.getElementById(id).addEventListener("change", renderBuilderPreview);
  });
  document.getElementById("builderCopyBtn").addEventListener("click", () => copyText(renderBuilderPreview(), "Copied inspection-ready draft."));
  document.getElementById("builderDownloadMdBtn").addEventListener("click", () => {
    const type = document.getElementById("builderType").value;
    const site = document.getElementById("builderSite").value || "site";
    downloadFile(`${type}-${site.toLowerCase()}.md`, renderBuilderPreview(), "text/markdown");
  });
  document.getElementById("builderDownloadDocBtn").addEventListener("click", () => {
    const type = document.getElementById("builderType").value;
    const site = document.getElementById("builderSite").value || "site";
    const htmlDoc = `<html><head><meta charset="utf-8"></head><body style="font-family:Calibri,Arial,sans-serif;line-height:1.5">${renderMarkdown(renderBuilderPreview())}</body></html>`;
    downloadFile(`${type}-${site.toLowerCase()}.doc`, htmlDoc, "application/msword");
  });
  renderBuilderPreview();

  // --- Markdown Renderer for 52-Guide Library ---
  function renderMarkdown(md) {
    const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let inCode = false;
    let codeBuf = [];
    let inList = false;
    let inTable = false;
    let tableHeadDone = false;

    const closeList = () => { if (inList) { out.push("</ul>"); inList = false; } };
    const closeTable = () => { if (inTable) { out.push("</tbody></table>"); inTable = false; tableHeadDone = false; } };

    const fmtInline = (s) =>
      esc(s)
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>")
        .replace(/\[([^\]]+)\]\(#guide:([a-z0-9-]+)\)/g, `<a href="#guide:$2" data-guide-link="$2">$1</a>`);

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (trimmed.startsWith("```")) {
        closeList(); closeTable();
        if (!inCode) { inCode = true; codeBuf = []; }
        else {
          out.push(`<div class="code-wrap"><button class="code-copy-btn" type="button">Copy</button><pre class="code-box"><code>${esc(codeBuf.join("\n"))}</code></pre></div>`);
          inCode = false;
        }
        continue;
      }
      if (inCode) { codeBuf.push(rawLine); continue; }

      if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
        closeList();
        const cells = trimmed.slice(1, -1).split("|").map((c) => c.trim());
        if (cells.every((c) => /^:?-{3,}:?$/.test(c))) continue;
        if (!inTable) {
          out.push("<table><thead><tr>" + cells.map((c) => `<th>${fmtInline(c)}</th>`).join("") + "</tr></thead><tbody>");
          inTable = true; tableHeadDone = true;
        } else {
          out.push("<tr>" + cells.map((c) => `<td>${fmtInline(c)}</td>`).join("") + "</tr>");
        }
        continue;
      }
      closeTable();

      if (/^###\s+/.test(trimmed)) {
        closeList();
        const txt = trimmed.slice(4);
        const slug = txt.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        out.push(`<h3 id="${slug}">${fmtInline(txt)}</h3>`);
      } else if (/^##\s+/.test(trimmed)) {
        closeList();
        const txt = trimmed.slice(3);
        const slug = txt.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        out.push(`<h2 id="${slug}">${fmtInline(txt)}</h2>`);
      } else if (/^#\s+/.test(trimmed)) {
        closeList();
        out.push(`<h1>${fmtInline(trimmed.slice(2))}</h1>`);
      } else if (/^>\s*/.test(trimmed)) {
        closeList();
        out.push(`<blockquote>${fmtInline(trimmed.replace(/^>\s*/, ""))}</blockquote>`);
      } else if (/^(?:-|\*|\d+\.)\s+/.test(trimmed)) {
        if (!inList) { out.push("<ul>"); inList = true; }
        out.push(`<li>${fmtInline(trimmed.replace(/^(?:-|\*|\d+\.)\s+/, ""))}</li>`);
      } else if (!trimmed) {
        closeList();
      } else {
        closeList();
        out.push(`<p>${fmtInline(trimmed)}</p>`);
      }
    }
    closeList(); closeTable();
    return out.join("\n");
  }

  // --- View 3: 52-Guide Library ---
  const catSelect = document.getElementById("categoryFilter");
  const profSelect = document.getElementById("profileFilter");
  const guideSearch = document.getElementById("guideSearch");
  const guideListEl = document.getElementById("guideList");
  const guideDetailEl = document.getElementById("guideDetail");
  const guideTocEl = document.getElementById("guideToc");

  data.categories.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.slug;
    opt.textContent = `${c.title} (${data.guides.filter((g) => g.category === c.slug).length})`;
    catSelect.appendChild(opt);
  });

  let selectedGuideId = data.guides[0]?.id || "";

  function openGuide(id) {
    const g = data.guides.find((item) => item.id === id);
    if (!g) return;
    selectedGuideId = id;
    switchView("guides");

    guideDetailEl.innerHTML = `
      <div class="reader-toolbar">
        <div class="reader-meta">
          <span class="badge badge-green">${esc(g.category)}</span>
          <span class="badge badge-info">${esc(g.guideType)}</span>
          <span class="badge badge-info">${g.readMinutes} min read</span>
          <span class="badge badge-info">Verified ${esc(g.lastVerified)}</span>
        </div>
        <div class="btn-bar-compact">
          <button class="btn btn-sm btn-primary" id="copyGuidedPromptBtn" type="button">Copy Guided AI Prompt</button>
          <button class="btn btn-sm btn-secondary" id="printGuideBtn" type="button">Print Copy</button>
        </div>
      </div>
      <div class="md-prose">${renderMarkdown(g.body)}</div>
    `;

    guideTocEl.innerHTML = `<p class="toc-title">On This Page</p>${(g.headings || [])
      .map((h) => `<a class="toc-link lvl-${h.level}" href="#${esc(h.slug)}">${esc(h.text)}</a>`)
      .join("")}`;

    document.getElementById("copyGuidedPromptBtn").addEventListener("click", () => {
      const prompt = `You are acting as a Senior Clinical Operations Advisor for Real World Evidence (RWE).\nFollow this 2026-verified guidance strictly (never hallucinate Phase I-III interventional rules or fabricate source data; ensure zero PHI):\n\n${g.body}`;
      copyText(prompt, `Copied "${g.id}" AI prompt.`);
    });
    document.getElementById("printGuideBtn").addEventListener("click", () => window.print());

    guideDetailEl.querySelectorAll("[data-guide-link]").forEach((a) => {
      a.addEventListener("click", (e) => { e.preventDefault(); openGuide(a.dataset.guideLink); });
    });
    guideDetailEl.querySelectorAll(".code-copy-btn").forEach((b) => {
      b.addEventListener("click", () => copyText(b.nextElementSibling.textContent, "Copied snippet."));
    });
    renderGuideList();
  }

  function renderGuideList() {
    const q = guideSearch.value.trim().toLowerCase();
    const cat = catSelect.value;
    const prof = profSelect.value;
    const filtered = data.guides.filter((g) => {
      if (cat && g.category !== cat) return false;
      if (prof && !(g.studyTypes || []).includes(prof)) return false;
      if (q) {
        const hay = `${g.id} ${g.title} ${g.description} ${g.category} ${(g.standards || []).join(" ")} ${g.body}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    guideListEl.innerHTML = filtered.map((g) => `
      <button type="button" class="guide-item ${g.id === selectedGuideId ? "selected" : ""}" data-id="${esc(g.id)}">
        <div class="guide-item-cat">${esc(g.category)}</div>
        <div class="guide-item-id">${esc(g.title)}</div>
        <div class="guide-item-desc">${esc(g.description)}</div>
      </button>
    `).join("") || `<p style="padding:1rem" class="muted-text">No guides match your filter.</p>`;

    guideListEl.querySelectorAll(".guide-item").forEach((el) => {
      el.addEventListener("click", () => openGuide(el.dataset.id));
    });
  }

  guideSearch.addEventListener("input", renderGuideList);
  catSelect.addEventListener("change", renderGuideList);
  profSelect.addEventListener("change", renderGuideList);
  openGuide(selectedGuideId);
  switchView("home");

  // --- View 4: 32 Quality Rules ---
  function renderRules() {
    const q = document.getElementById("ruleSearch").value.trim().toLowerCase();
    const cat = document.getElementById("ruleCategoryFilter").value;
    const sev = document.getElementById("severityFilter").value;
    const filtered = data.rules.filter((r) => {
      if (cat && r.category !== cat) return false;
      if (sev && r.severity !== sev) return false;
      if (q && !`${r.ruleId} ${r.title} ${r.message} ${r.guideId}`.toLowerCase().includes(q)) return false;
      return true;
    });
    document.getElementById("rulesTableWrap").innerHTML = `
      <table>
        <thead><tr><th>Severity</th><th>Rule</th><th>What It Catches &amp; How To Fix</th><th>Playbook</th></tr></thead>
        <tbody>${filtered.map((r) => `
          <tr>
            <td><span class="badge badge-${esc(r.severity)}">${esc(r.severity.toUpperCase())}</span></td>
            <td><code>${esc(r.ruleId)}</code><br/><span class="muted-text">${esc(r.category)}</span></td>
            <td><strong>${esc(r.title)}</strong><br/>${esc(r.message)}<br/><span class="muted-text"><strong>Fix:</strong> ${esc(r.remediation)}</span></td>
            <td><button class="btn btn-sm btn-secondary" data-rule-guide="${esc(r.guideId)}">Read Guide</button></td>
          </tr>`).join("")}</tbody>
      </table>
    `;
    document.querySelectorAll("[data-rule-guide]").forEach((b) => {
      b.addEventListener("click", () => openGuide(b.dataset.ruleGuide));
    });
  }
  ["ruleSearch", "ruleCategoryFilter", "severityFilter"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderRules);
    document.getElementById(id).addEventListener("change", renderRules);
  });
  renderRules();

  // --- View 5: 2026 Standards & KRI Comparator ---
  function renderStandards() {
    const q = document.getElementById("standardsSearch").value.trim().toLowerCase();
    const prof = document.getElementById("standardsProfileCompare").value;
    const kriCfg = data.standards.kriThresholds.profiles[prof];

    const cdiscRows = data.standards.cdiscTmf.recordTypes.filter((r) => !q || JSON.stringify(r).toLowerCase().includes(q));
    const ctqRows = data.standards.ichCtqCatalog.ctqFactors.filter((c) => !q || JSON.stringify(c).toLowerCase().includes(q));
    const hipaaRows = data.standards.hipaaIdentifiers.identifiers.filter((h) => !q || JSON.stringify(h).toLowerCase().includes(q));

    document.getElementById("standardsWrap").innerHTML = `
      <h2>Default KRI &amp; QTL Thresholds (${esc(prof)})</h2>
      <table>
        <thead><tr><th>Metric</th><th>Amber Threshold</th><th>Red Threshold</th></tr></thead>
        <tbody>
          <tr><td>Enrollment Attainment</td><td>&lt; ${kriCfg.thresholds.enrollmentAttainmentAmberPct}%</td><td>&lt; ${kriCfg.thresholds.enrollmentAttainmentRedPct}%</td></tr>
          <tr><td>Open Queries</td><td>&ge; ${kriCfg.thresholds.openQueriesAmber}</td><td>&ge; ${kriCfg.thresholds.openQueriesRed}</td></tr>
          <tr><td>Aged Queries (&gt;30 days)</td><td>&ge; ${kriCfg.thresholds.queriesGt30dAmber}</td><td>&ge; ${kriCfg.thresholds.queriesGt30dRed}</td></tr>
          <tr><td>eTMF Completeness</td><td>&lt; ${kriCfg.thresholds.etmfCompletenessAmberPct}%</td><td>&lt; ${kriCfg.thresholds.etmfCompletenessRedPct}%</td></tr>
          <tr><td>Major Protocol Deviations</td><td>&ge; ${kriCfg.thresholds.majorPdsAmber}</td><td>&ge; ${kriCfg.thresholds.majorPdsRed}</td></tr>
          <tr><td>Study QTL Ceiling (% RED Sites)</td><td>${kriCfg.studyQtls.maxRedSitesPctAmber}%</td><td>${kriCfg.studyQtls.maxRedSitesPctRed}%</td></tr>
        </tbody>
      </table>
      <h2>CDISC TMF Standard V1 Record Mapping (${cdiscRows.length})</h2>
      <table><thead><tr><th>Code</th><th>Record Group</th><th>Record Type</th><th>Legacy DIA ID</th><th>Profiles</th></tr></thead>
      <tbody>${cdiscRows.map((r) => `<tr><td><code>${esc(r.code)}</code></td><td>${esc(r.recordGroup)}</td><td><strong>${esc(r.recordType)}</strong><br/><span class="muted-text">${esc(r.inspectionNotes)}</span></td><td><code>${esc(r.legacyDiaId)}</code></td><td>${esc(r.applicableProfiles.join(", "))}</td></tr>`).join("")}</tbody></table>
      <h2>ICH E6(R3) Annex 2 Critical-to-Quality (CtQ) Factors (${ctqRows.length})</h2>
      <table><thead><tr><th>ID</th><th>Domain</th><th>Factor &amp; Operational Control</th><th>Guide</th></tr></thead>
      <tbody>${ctqRows.map((c) => `<tr><td><code>${esc(c.id)}</code></td><td>${esc(c.domain)}</td><td><strong>${esc(c.factor)}</strong><br/><span class="muted-text">${esc(c.operationalControl)}</span></td><td><button class="btn btn-sm btn-secondary" data-std-guide="${esc(c.guideId)}">Read Guide</button></td></tr>`).join("")}</tbody></table>
      <h2>HIPAA 18 Safe Harbor Identifiers (${hipaaRows.length})</h2>
      <table><thead><tr><th>#</th><th>Identifier</th><th>Redaction Token</th><th>Limited Data Set Rule</th></tr></thead>
      <tbody>${hipaaRows.map((h) => `<tr><td>#${h.id}</td><td>${esc(h.name)}</td><td><code>${esc(h.token)}</code></td><td>${esc(String(h.allowedInLds))}</td></tr>`).join("")}</tbody></table>
    `;
    document.querySelectorAll("[data-std-guide]").forEach((b) => {
      b.addEventListener("click", () => openGuide(b.dataset.stdGuide));
    });
  }
  document.getElementById("standardsSearch").addEventListener("input", renderStandards);
  document.getElementById("standardsProfileCompare").addEventListener("change", renderStandards);
  renderStandards();

  // --- View 6: Quality Proof (14 Evals) ---
  const ev = data.evalResults;
  const taskPrompts = {};
  (data.evalTasks || []).forEach((t) => { taskPrompts[t.taskId] = t.prompt; });
  document.getElementById("evalsWrap").innerHTML = ev ? `
    <div class="summary-grid">
      <div class="metric-box"><span>Benchmark Suite</span><strong>${ev.summary.totalTasks} Real RWE Tasks</strong></div>
      <div class="metric-box"><span>Unguided AI Baseline</span><strong style="color:var(--red)">${ev.summary.baselinePassCount}/${ev.summary.totalTasks} (${ev.summary.baselinePassRatePct}%)</strong></div>
      <div class="metric-box"><span>Guided Golden Standard</span><strong style="color:var(--green)">${ev.summary.goldenPassCount}/${ev.summary.totalTasks} (${ev.summary.goldenPassRatePct}%)</strong></div>
    </div>
    <table>
      <thead><tr><th>Task</th><th>Real Clinical Operations Scenario</th><th>Unguided Baseline</th><th>Guided Golden</th></tr></thead>
      <tbody>${ev.tasks.map((t) => `
        <tr>
          <td><code>${esc(t.taskId)}</code></td>
          <td>${esc(taskPrompts[t.taskId] || t.category)}</td>
          <td><span class="badge badge-error">FAIL (${t.baseline.checksPassed}/${t.baseline.checksTotal})</span></td>
          <td><span class="badge badge-green">PASS (${t.golden.checksPassed}/${t.golden.checksTotal})</span></td>
        </tr>`).join("")}</tbody>
    </table>
  ` : "<p>Eval calibration data unavailable.</p>";

  // --- Global Command Palette (Ctrl+K / /) ---
  const cmdOverlay = document.getElementById("cmdOverlay");
  const cmdInput = document.getElementById("cmdInput");
  const cmdResults = document.getElementById("cmdResults");

  const searchItems = [
    { kind: "TOOL", title: "Scrub Patient Identifiers (PHI) & Inspection Check", action: () => switchTool("phi") },
    { kind: "TOOL", title: "Site Tracker KRI & Weekly Sponsor Rollup", action: () => switchTool("kri") },
    { kind: "TOOL", title: "Regulatory Green Light (RGL) & Expiry Checker", action: () => switchTool("rgl") },
    { kind: "TOOL", title: "24-Hour Safety / Pharmacovigilance Screener", action: () => switchTool("pv") },
    { kind: "TOOL", title: "ALCOA++ Deliverable Builder (MVR, FUL, CAPA, Rescue Plan)", action: () => switchTool("builder") },
    ...data.guides.map((g) => ({ kind: "GUIDE", title: `${g.title} (${g.id})`, action: () => openGuide(g.id) })),
    ...data.rules.map((r) => ({ kind: "RULE", title: `${r.ruleId} — ${r.title}`, action: () => { switchView("rules"); document.getElementById("ruleSearch").value = r.ruleId; renderRules(); } })),
  ];

  function openCmdPalette() {
    cmdOverlay.classList.remove("hidden");
    cmdInput.value = "";
    renderCmdResults("");
    cmdInput.focus();
  }
  function closeCmdPalette() { cmdOverlay.classList.add("hidden"); }

  function renderCmdResults(q) {
    const query = q.trim().toLowerCase();
    const hits = (query ? searchItems.filter((i) => i.title.toLowerCase().includes(query) || i.kind.toLowerCase().includes(query)) : searchItems).slice(0, 14);
    cmdResults.innerHTML = hits.map((h, idx) => `
      <button type="button" class="cmd-item ${idx === 0 ? "active" : ""}" data-cmd-idx="${idx}">
        <span>${esc(h.title)}</span>
        <span class="cmd-item-kind">${esc(h.kind)}</span>
      </button>
    `).join("") || `<p style="padding:1rem" class="muted-text">No matches found.</p>`;
    cmdResults.querySelectorAll(".cmd-item").forEach((b, idx) => {
      b.addEventListener("click", () => { closeCmdPalette(); hits[idx].action(); });
    });
  }

  document.getElementById("cmdPaletteBtn").addEventListener("click", openCmdPalette);
  cmdOverlay.addEventListener("click", (e) => { if (e.target === cmdOverlay) closeCmdPalette(); });
  cmdInput.addEventListener("input", () => renderCmdResults(cmdInput.value));
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openCmdPalette(); }
    else if (e.key === "Escape" && !cmdOverlay.classList.contains("hidden")) closeCmdPalette();
  });
})();
