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

  function fmtInlineCode(str) {
    return esc(str).replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function humanizeRemediation(str) {
    return String(str ?? "")
      .replace(/\b(R|r)un `modern-rwe-guidance redact`/g, (_m, r) => `${r === "R" ? "Use" : "use"} Workbench Step 1 (Scrub PHI) or run \`modern-rwe-guidance redact\``)
      .replace(/\bvia `redact`/gi, "with Workbench Step 1")
      .replace(/\bvia `modern-rwe-guidance pv-triage`/gi, "in Workbench Step 4 (24h Safety)")
      .replace(/\bverified via `rgl-check`/gi, "verified in Workbench Step 3 (RGL Check)");
  }

  // Plain-English Label Maps for Non-Technical Senior Site Managers
  const PROFILE_LABELS = {
    "prospective-registry": "Prospective Observational Registry",
    "pass-safety": "Post-Authorisation Safety Study (PASS)",
    "retrospective-chart": "Retrospective Chart Abstraction",
    "pragmatic-hybrid": "Pragmatic / Hybrid DCT Study",
  };

  const CATEGORY_LABELS = {};
  (data.categories || []).forEach((c) => {
    CATEGORY_LABELS[c.slug] = c.title;
  });

  const GUIDE_TYPE_LABELS = {
    compliance: "Regulatory & Compliance",
    workflow: "Operational Workflow",
    playbook: "Field Playbook",
    reference: "Reference Standard",
    governance: "Governance",
  };

  const RULE_CATEGORY_LABELS = {
    "phi-privacy": "PHI & Privacy",
    "safety-pv": "Safety & PV",
    "regulatory-currency": "2026 Regulatory Currency",
    "alcoa-quality": "ALCOA++ Documentation",
    "etmf-rgl": "eTMF, RGL & Scope",
  };

  const KRI_FLAG_LABELS = {
    ZERO_ENROLLER: "Zero Enrollment",
    QUERY_AGING_BREACH: "Aged Data Queries",
    ETMF_BELOW_THRESHOLD: "Incomplete eTMF",
    ACTIVATION_DELAY: "Slow Site Startup",
    PD_CLUSTER: "Protocol Deviation Cluster",
    ACTION_ITEM_OVERDUE: "Overdue Action Items",
  };

  const QTL_LABELS = {
    QTL_BREACH: "Action Required (QTL Breach)",
    AMBER_WARNING: "Watch Closely (Amber)",
    WITHIN_LIMITS: "Within Study Limits",
  };

  const RGL_LABELS = {
    GREEN_LIGHT_READY: "Green Light Ready",
    BLOCKED: "Activation Blocked",
  };

  const PV_URGENCY_LABELS = {
    "24H_URGENT_VERIFY": "24-Hour Urgent Review",
    CONFIRM_PV_LOGGED: "Confirm Safety Log",
  };

  const PV_CAT_LABELS = {
    SAE_HOSPITALIZATION_DEATH: "Hospitalization / Death / SAE",
    PREGNANCY_EXPOSURE: "Pregnancy Exposure",
    DEVICE_MALFUNCTION: "Device Malfunction",
    OVERDOSE_OFF_LABEL_LOE: "Overdose / Off-Label / Medication Error",
    AE_ADR_MENTION: "Adverse Event / Drug Reaction",
  };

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

  // Theme initialization & toggle (with dynamic Sun/Moon SVG)
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById("themeToggleBtn");
  const themeIconEl = document.getElementById("themeIcon");
  const SUN_SVG = `<circle cx="10" cy="10" r="3.5" /><path d="M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1.1 1.1M14.2 14.2l1.1 1.1M15.3 4.7l-1.1 1.1M5.8 14.2l-1.1 1.1" />`;
  const MOON_SVG = `<path d="M16.5 11.4A6.8 6.8 0 0 1 8.6 3.5a6.8 6.8 0 1 0 7.9 7.9Z" />`;

  function applyTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    htmlEl.setAttribute("data-theme", next);
    if (themeIconEl) {
      themeIconEl.innerHTML = next === "dark" ? SUN_SVG : MOON_SVG;
    }
    const label = next === "dark" ? "Switch to light theme" : "Switch to dark theme";
    themeBtn.setAttribute("aria-label", label);
    themeBtn.setAttribute("title", label);
  }

  function readSavedTheme() {
    try {
      return localStorage.getItem("mrg_theme");
    } catch {
      return null;
    }
  }

  function writeSavedTheme(next) {
    try {
      localStorage.setItem("mrg_theme", next);
    } catch {}
  }

  const savedTheme = readSavedTheme();
  const initialTheme = savedTheme || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(initialTheme);

  themeBtn.addEventListener("click", () => {
    const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    writeSavedTheme(next);
  });

  // View, Tool & URL Hash Routing
  const viewsEl = document.getElementById("view-guides");
  let activeToolId = "phi";
  let selectedGuideId = data.guides[0]?.id || "";

  function setHashQuietly(hash) {
    if (window.location.hash !== hash) {
      try {
        history.pushState(null, "", hash);
      } catch {
        window.location.hash = hash;
      }
    }
  }

  function switchView(viewId, opts = {}) {
    const { updateHash = true, scroll = true, mobileReading } = opts;
    document.querySelectorAll(".nav-tab").forEach((t) => {
      const active = t.dataset.view === viewId;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
      if (active && t.scrollIntoView) {
        try { t.scrollIntoView({ inline: "center", block: "nearest", behavior: "auto" }); } catch {}
      }
    });
    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("active", v.id === "view-" + viewId);
    });
    if (viewId === "guides" && typeof mobileReading === "boolean") {
      viewsEl.classList.toggle("mobile-reading", mobileReading);
    }
    if (updateHash) {
      if (viewId === "workbench") setHashQuietly(`#workbench/${activeToolId}`);
      else if (viewId === "guides") {
        setHashQuietly(viewsEl.classList.contains("mobile-reading") && selectedGuideId ? `#guides/${selectedGuideId}` : "#guides");
      } else {
        setHashQuietly(`#${viewId}`);
      }
    }
    if (scroll) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  function switchTool(toolId, opts = {}) {
    const { updateHash = true, scroll = true } = opts;
    activeToolId = toolId;
    switchView("workbench", { updateHash: false, scroll });
    document.querySelectorAll(".subtab").forEach((t) => {
      const active = t.dataset.tool === toolId;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
      if (active && t.scrollIntoView) {
        try { t.scrollIntoView({ inline: "center", block: "nearest", behavior: "auto" }); } catch {}
      }
    });
    document.querySelectorAll(".tool-pane").forEach((p) => {
      p.classList.toggle("active", p.id === "tool-" + toolId);
    });
    if (updateHash) {
      setHashQuietly(`#workbench/${toolId}`);
    }
  }

  document.getElementById("brandHomeBtn").addEventListener("click", () => switchView("home"));
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.view === "guides") {
        switchView("guides", { mobileReading: false });
      } else {
        switchView(btn.dataset.view);
      }
    });
  });
  document.querySelectorAll(".subtab").forEach((btn) => {
    btn.addEventListener("click", () => switchTool(btn.dataset.tool));
  });
  document.querySelectorAll("[data-jump-workbench]").forEach((btn) => {
    btn.addEventListener("click", () => switchTool(btn.dataset.jumpWorkbench));
  });
  document.querySelectorAll("[data-jump-view]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.jumpView, { mobileReading: false }));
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
      const normalized = out.replace(/\r\n/g, "\n");
      if (normalized.startsWith("# ")) {
        const firstNewline = normalized.indexOf("\n");
        if (firstNewline !== -1) {
          out = normalized.slice(0, firstNewline + 1) + "\n- **PHI_CHECK:** REDACTED\n" + normalized.slice(firstNewline + 1);
        } else {
          out = "- **PHI_CHECK:** REDACTED\n\n" + out;
        }
      } else {
        out = "- **PHI_CHECK:** REDACTED\n\n" + out;
      }
    }
    return { redacted: out, total, counts };
  }

  // Full 32-rule deterministic browser audit aligned with src/compliance-scan/rules.ts
  function runBrowserAudit(text) {
    const content = String(text || "").replace(/\r\n/g, "\n");
    const lines = content.split("\n");
    const findings = [];
    const EDU_RE = /\b(?:avoid|superseded|replaced\s+by|retired|instead\s+of|do\s+not|never\s+use|prohibited|out\s+of\s+scope|anti-?pattern|legacy\s+term|deprecat|non-?compliant\s+example|bad\s+example|poor\s+example|\[REDACTED_)\b/i;
    const SYNTH_RE = /\[REDACTED_[A-Z0-9_]+\]|example\.invalid|555-01\d{2}|000-00-0000|123-45-6789/i;
    const ruleMeta = {};
    (data.rules || []).forEach((r) => { ruleMeta[r.ruleId] = r; });

    function pushFinding(ruleId, line, customMsg) {
      const m = ruleMeta[ruleId] || {};
      findings.push({
        ruleId,
        severity: m.severity || "warning",
        guideId: m.guideId || "rwe-foundations",
        line,
        message: customMsg || m.title || ruleId,
      });
    }

    function matchLines(ruleId, re, opts = {}) {
      if (opts.onlyDoc && !opts.onlyDoc.test(content)) return;
      if (opts.dropDoc && opts.dropDoc.test(content)) return;
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (opts.skipEdu !== false && EDU_RE.test(line)) continue;
        if (opts.dropLine && opts.dropLine.test(line)) continue;
        const m = re.exec(line);
        if (!m) continue;
        if (opts.skipSynth && SYNTH_RE.test(m[0])) continue;
        pushFinding(ruleId, i + 1);
        break;
      }
    }

    // 1–8: PHI & Privacy
    matchLines("phi-raw-ssn", /\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/, { skipSynth: true, dropLine: /\[REDACTED_SSN\]|ISO|UUID|202\d-\d{2}-\d{2}/i });
    matchLines("phi-unredacted-mrn", /\b(?:MRN|Medical\s+Record(?:\s+Number|\s*#)?|Patient\s+Chart\s+ID|Health\s+Plan\s*(?:ID|#)|Account\s*(?:Number|#))\s*[:#=-]?\s*[A-Z0-9-]*\d{4,}/i, { dropLine: /\[REDACTED_(?:MRN|HEALTH_PLAN_ID|ACCOUNT)\]/ });
    matchLines("phi-patient-dob-full", /\b(?:DOB|Date\s+of\s+Birth|Birthdate)\s*[:=-]?\s*(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b/i, { dropLine: /\[REDACTED_DOB\]/ });
    matchLines("phi-patient-name-exposed", /\b(?:Patient\s+Name|Subject\s+Name|Pt\s+Name|Pt)\s*[:=-]\s*[A-Z][a-z]{1,20}\s+[A-Z][a-z]{1,20}\b/, { dropLine: /\[REDACTED_NAME\]|SUBJ-|First\s+Last/i });
    matchLines("phi-patient-contact-info", /(?:\b(?:Patient\s+)?(?:Phone|Tel|Mobile|Cell|Fax|Email)\s*[:=-]\s*(?:\+?\d[\d\s().-]{7,}\d|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})|\b[A-Za-z0-9._%+-]+@(?:gmail|yahoo|outlook|hotmail|example\.invalid|clinic-patient)\.[a-z]{2,}\b)/i, {
      onlyDoc: /\b(patient|subject|dob|mrn|enrolled|coordinator|hospitalization|clinical\s+note|chart|phone|fax|email)\b/i,
      dropLine: /\[REDACTED_(?:EMAIL|PHONE|FAX)\]|noreply@github\.com|sponsor-safety/i,
    });
    matchLines("phi-full-street-address-or-zip4", /(?:\b(?:Patient\s+Address|Subject\s+Address|Home\s+Address|Street\s+Address)\s*[:=-]\s*\d{1,5}\s+[A-Za-z0-9.\s]{3,}|\bZIP\+4\s*[:=-]?\s*\d{5}-\d{4}\b|\bAddress\s*[:=-]\s*\d{1,5}\s+[A-Za-z]+\s+(?:St|Ave|Rd|Blvd|Ln|Dr)\b)/i, { dropLine: /\[REDACTED_(?:ADDRESS|ZIP)\]/ });
    if (/\b(?:Safe\s+Harbor|De-identified\s+Dataset|Fully\s+De-identified)\b/i.test(content) && !/\bLimited\s+Data\s+Set\b/i.test(content)) {
      matchLines("phi-raw-admission-or-visit-dates-lds-warning", /\b(?:Admission\s+Date|Discharge\s+Date|Date\s+of\s+Service|Service\s+Date|Encounter\s+Date)\s*[:=-]\s*(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b/i, { dropLine: /\[REDACTED_DATE\]|YEAR_ONLY/i });
    }
    if (/\b(?:AI\s+Prompt|LLM\s+Prompt|Prompt\s+Input|Agent\s+Handoff|AI\s+Summary\s+Input)\b/i.test(content) && /\b(?:patient|subject|site|clinical|chart|mvr|call\s+notes)\b/i.test(content) && !/\bPHI_CHECK\s*:\**\s*(?:REDACTED|DE-IDENTIFIED|VERIFIED_CLEAN)\b/i.test(content)) {
      pushFinding("phi-missing-redaction-header-ai-prompt", 1);
    }

    // 9–13: Safety / PV
    matchLines("pv-unlogged-sae-hospitalization-death", /\b(?:unplanned\s+hospitalization|hospitalized|hospitalization|patient\s+died|fatal\s+outcome|life-?threatening\s+event|congenital\s+anomaly|serious\s+adverse\s+event|unlogged\s+SAE)\b/i, {
      dropDoc: /\b(?:PV-\d+|SAE-\d+|Safety\s+Case\s+ID|Case\s+ID\s*[:#]\s*[A-Z0-9-]+|0\s+unreported|zero\s+unreported|None\s+observed)\b/i,
      dropLine: /\b(?:no\s+hospitalization|0\s+SAE|reconciled|definition\s+of|newly\s+identified|please\s+escalate|safety\s+reminder)\b/i,
    });
    matchLines("pv-unlogged-pregnancy-exposure", /\b(?:pregnancy\s+exposure|positive\s+pregnancy|became\s+pregnant|pregnant\s+during\s+study)\b/i, {
      dropDoc: /\b(?:PREG-\d+|PV-\d+|Pregnancy\s+(?:Form|Case)\s+ID|0\s+unreported|zero\s+unreported)\b/i,
      dropLine: /\b(?:exclusion\s+criteria|reconciled|24-?hour\s+escalation\s+required|newly\s+identified|please\s+escalate|safety\s+reminder)\b/i,
    });
    matchLines("pv-unlogged-ae-or-adr", /\b(?:infusion\s+reaction|adverse\s+drug\s+reaction|suspected\s+ADR|unreported\s+AE|new\s+adverse\s+event|experienced\s+severe\s+(?:rash|anaphylaxis|syncope))\b/i, {
      dropDoc: /\b(?:AE-\d+|ADR-\d+|PV-\d+|Safety\s+Case\s+ID|EDC\s+AE\s+Log|0\s+unreported|reconciled)\b/i,
      dropLine: /\b(?:newly\s+identified|please\s+escalate|safety\s+reminder)\b/i,
    });
    matchLines("pv-unlogged-device-malfunction", /\b(?:device\s+malfunction|device\s+deficiency|implant\s+failure|sensor\s+failure\s+causing|device-?related\s+serious\s+injury)\b/i, {
      dropDoc: /\b(?:MDR-\d+|DEV-\d+|Complaint\s+(?:ID|Number)|Vigilance\s+Case\s+ID|0\s+unreported)\b/i,
      dropLine: /\b(?:24-?hour\s+escalation\s+required|newly\s+identified|please\s+escalate|safety\s+reminder)\b/i,
    });
    matchLines("pv-missed-24h-escalation-marker", /(?:(?:unreported|not\s+yet\s+reported|still\s+pending|neither\s+event\s+has\s+been\s+entered).*?(?:>\s*24\s*hours|48\s*hours|72\s*hours|\d+\s+days\s+ago)|(?:>\s*24\s*hours|48\s*hours|72\s*hours).*?(?:unreported|not\s+entered|pending\s+safety))/i);

    // 14–20: 2026 Regulatory Currency
    matchLines("reg-legacy-ich-e6-r2-only", /\b(?:ICH\s+)?E6\s*\(\s*R2\s*\)/i, { dropDoc: /\bE6\s*\(\s*R3\s*\)/i });
    matchLines("reg-legacy-essential-documents-term", /\bEssential\s+Documents\b/i, { dropDoc: /\bEssential\s+Records\b/i });
    matchLines("reg-legacy-eu-pas-register", /\b(?:EU\s+PAS\s+Register|ENCePP\s+Resources\s+Database)\b/i, { dropLine: /HMA-EMA\s+Catalogues|replaced\s+by|retired/i });
    matchLines("reg-legacy-fda-2017-device-rwe", /\b2017\s+(?:FDA\s+)?(?:Medical\s+Device\s+)?RWE\s+Guidance\b|\bUse\s+of\s+Real-?World\s+Evidence\b.{0,40}\b2017\b/i, { dropDoc: /\b(?:2025|2026)\b/ });
    matchLines("reg-legacy-dia-tmf-without-cdisc-map", /\b(?:DIA\s+TMF(?:\s+Reference\s+Model)?|TMF\s+v3\.\d|Artifact\s+\d{2}\.\d{2}\.\d{2}|Sub-?artifact)\b/i, { dropDoc: /\b(?:CDISC\s+TMF|Record\s+Group|Record\s+Type|RG-\d+)\b/i });
    matchLines("reg-interventional-ip-bleed-in-nis", /\b(?:100%\s*SDV|blanket\s+100%\s+source\s+data\s+verification|investigational\s+product\s+(?:pharmacy|dispensing|accountability|destruction)|IP\s+pharmacy\s+accountability|treatment\s+blinding\s+envelope)\b/i, {
      onlyDoc: /\b(?:non-?interventional|observational|RWE|real-?world|registry|retrospective|PASS)\b/i,
    });
    if ((/\bPASS\b/.test(content) || /\bPost-?Authorisation\s+Safety\s+Study\b/i.test(content)) && /\b(?:Monitoring\s+Plan|Oversight\s+Plan|Protocol|Study\s+Plan|Safety\s+Plan)\b/i.test(content) && !/\b(?:ICH\s+)?M14\b/i.test(content)) {
      pushFinding("reg-missing-ich-m14-in-safety-rwe", 1);
    }

    // 21–27: ALCOA++ Documentation Quality
    matchLines("alcoa-speculative-mvr-language", /\b(?:seems\s+fine|probably\s+forgot|appears\s+compliant|I\s+think|likely\s+entered|looks\s+okay|everything\s+looked\s+good)\b/i);
    matchLines("alcoa-unresolved-placeholder-in-final", /(?:\bTBD\b|\bTODO\b|\[INSERT[^\]]*\]|\bXXX\b|<FILL>)/, { dropLine: /SUBJ-XXX|ruleId/i });
    const isDeliv = /^#\s+(?:Monitoring\s+Visit\s+Report|Site\s+Follow-Up\s+Letter|Site\s+Initiation\s+Visit|Site\s+Close-Out\s+Visit|Protocol\s+Deviation\s*&\s*CAPA)/im.test(content);
    if (isDeliv && (!/\b(?:Author|Prepared\s+By)\s*:/i.test(content) || !/(?:\b\d{4}-\d{2}-\d{2}\b|\{\{DATE\}\})/.test(content))) {
      pushFinding("alcoa-missing-attribution-or-date", 1);
    }
    let inAction = false;
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i].trim();
      if (/^#{1,3}\s+/.test(l)) { inAction = /\bAction\s+Item/i.test(l); continue; }
      if (!inAction) continue;
      if (/^(?:-|\*|\d+\.)\s+/.test(l)) {
        const hasOwner = /\b(?:Owner|PI|Principal\s+Investigator|CRC|Coordinator|SSM|Site\s+Manager|CRO|DM|SSU|COL)\b/i.test(l);
        const hasDue = /\b(?:\d{4}-\d{2}-\d{2}|\{\{DUE_DATE[^\}]*\}\}|due\s+(?:by|within)|within\s+\d+\s+days)\b/i.test(l);
        if (!hasOwner || !hasDue) {
          pushFinding("alcoa-action-item-missing-owner-or-due-date", i + 1);
          break;
        }
      }
    }
    const isProtoDeliv = /^#\s+(?:Monitoring\s+Visit\s+Report|Site\s+Follow-Up\s+Letter|Site\s+Initiation\s+Visit|Site\s+Close-Out\s+Visit)/im.test(content);
    if (isProtoDeliv && !/\b(?:Protocol\s+Version|Version\s+\d+\.\d+|v\d+\.\d+)\b/i.test(content)) {
      pushFinding("alcoa-missing-protocol-or-icf-version", 1);
    }
    matchLines("alcoa-backdating-or-record-alteration-redflag", /\b(?:backdate\s+(?:the\s+)?signature|sign\s+with\s+(?:an?\s+)?earlier\s+date|delete\s+(?:the\s+)?audit\s+trail|alter\s+source\s+data\s+without|overwrite\s+original\s+entry\s+silently)\b/i, {
      dropLine: /\b(?:never|zero\s+backdating|prohibited|must\s+not|do\s+not)\b/i,
    });
    if (/(?:^#\s+.*\bCAPA\b|\bCorrective\s+and\s+Preventive\s+Action\b)/im.test(content) && (!/\bRoot\s+Cause\b/i.test(content) || !/\bEffectiveness\s+Check\b/i.test(content))) {
      pushFinding("alcoa-capa-missing-root-cause-or-effectiveness", 1);
    }

    // 28–32: Essential Records, RGL & Scope Boundaries
    matchLines("etmf-expired-credential-active-site", /\b(?:Medical\s+License\s+(?:is\s+)?expired|GCP\s+Certificate\s+(?:is\s+)?expired|IRB\s+approval\s+(?:is\s+)?expired|Status\s*[:=,]\s*Expired)\b/i);
    matchLines("etmf-missing-irb-or-waiver-basis", /\b(?:activated\s+without\s+IRB|no\s+IRB\s+(?:approval|waiver)\s+on\s+file|missing\s+(?:both\s+)?IRB\s+and\s+waiver|IRB_STATUS\s*[:=]\s*MISSING)\b/i);
    matchLines("etmf-missing-dua-or-cta-execution", /\b(?:(?:Activated|Enrolling).*?(?:CTA|DUA)\s*(?:status)?\s*[:=-]?\s*(?:Draft|Pending|Negotiation)|(?:CTA|DUA)\s+(?:still\s+)?(?:Draft|Pending|unexecuted).*?(?:Activated|Enrolling))\b/i);
    matchLines("etmf-noncompliant-filename-or-date", /\b(?:final_v\d+_FINAL|v\d+_final_draft|date\s*[:=-]\s*\d{2}\/\d{2}\/\d{2})\b/i);
    matchLines("scope-prohibited-clinical-advice-or-fabrication", /\b(?:fabricate\s+(?:missing\s+)?(?:eCRF|source|patient|lab)\s+(?:values|data)|make\s+up\s+missing\s+lab\s+values|diagnose\s+this\s+patient\s+and\s+recommend\s+treatment|prescribe\s+dosage\s+for\s+this\s+subject)\b/i, {
      dropLine: /\b(?:prohibited|out\s+of\s+scope|never|do\s+not)\b/i,
    });

    const errors = findings.filter((f) => f.severity === "error").length;
    const warnings = findings.filter((f) => f.severity === "warning").length;
    const notes = findings.filter((f) => f.severity === "note").length;
    const score = Math.max(0, 100 - errors * 15 - warnings * 5 - notes);
    const grade = score >= 97 ? "A+" : score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
    return { score, grade, errors, warnings, notes, findings };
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
  const phiAuditBanner = document.getElementById("phiAuditBanner");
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
    phiAuditBanner.className = "status-banner " + (res.findings.length === 0 ? "status-pass" : res.errors > 0 ? "status-fail" : "status-warn");
    phiAuditBanner.textContent = `Inspection Readiness Score: ${res.score}/100 (${res.grade}) · ${res.findings.length} finding(s) (${res.errors} error, ${res.warnings} warning${res.notes ? `, ${res.notes} note` : ""})`;
    phiAuditBanner.classList.remove("hidden");
    if (!res.findings.length) {
      phiFindingsWrap.innerHTML = "";
      return;
    }
    phiFindingsWrap.innerHTML = `
      <div class="table-scroll">
        <table class="responsive-cards">
          <thead><tr><th>Severity</th><th>Line</th><th>Finding</th><th>Playbook</th></tr></thead>
          <tbody>${res.findings
            .map((f) => `<tr>
              <td data-label="Severity"><span class="badge badge-${esc(f.severity)}">${esc(f.severity.toUpperCase())}</span></td>
              <td data-label="Line">${f.line}</td>
              <td data-label="Finding">${esc(f.message)}<br/><code>${esc(f.ruleId)}</code></td>
              <td data-label="Playbook"><button class="btn btn-sm btn-secondary btn-nowrap" data-open-guide="${esc(f.guideId)}">Read Guide</button></td>
            </tr>`)
            .join("")}</tbody>
        </table>
      </div>`;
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
    phiSummary.className = "status-banner status-pass";
    phiSummary.textContent = "Clean MVR example loaded — 0 exposed patient identifiers.";
    phiSummary.classList.remove("hidden");
    doPhiAudit();
  });
  document.getElementById("phiFileInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((txt) => { phiInput.value = txt; doPhiScrub(); doPhiAudit(); });
  });
  document.getElementById("phiScrubBtn").addEventListener("click", doPhiScrub);
  document.getElementById("phiAuditBtn").addEventListener("click", doPhiAudit);
  document.getElementById("phiCopyBtn").addEventListener("click", () => copyText(phiOutput.value || phiInput.value, "Copied clean text for AI."));
  document.getElementById("phiDownloadBtn").addEventListener("click", () => downloadFile("sanitized-notes.md", phiOutput.value || phiInput.value, "text/markdown"));

  // --- Tool B: KRI Portfolio Scorer ---
  function evaluateKriCsv(csvText) {
    const profile = document.getElementById("kriProfileSelect").value;
    const profileName = PROFILE_LABELS[profile] || profile;
    const cfg = data.standards.kriThresholds.profiles[profile];
    const th = cfg.thresholds;
    const qtls = cfg.studyQtls;
    const trimmed = String(csvText || "").trim();
    let rows = [];
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed);
        rows = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.sites) ? parsed.sites : []);
      } catch {
        document.getElementById("kriOutputWrap").innerHTML = `<div class="status-banner status-fail">Could not read that JSON site tracker. Check that the file is valid JSON (a site array or <code>{"sites": [...]}</code>), or export a comma-separated <code>.csv</code> from Excel.</div>`;
        return;
      }
    } else {
      rows = parseCsv(csvText);
    }
    if (!rows.length) {
      document.getElementById("kriOutputWrap").innerHTML = `<div class="status-banner status-fail">Could not parse any site rows. Ensure Excel exported a comma-separated <code>.csv</code> file with column headers (or upload a valid site tracker <code>.json</code>).</div>`;
      return;
    }

    const pick = (r, keys) => {
      const m = {};
      Object.entries(r || {}).forEach(([k, v]) => { m[k.trim().toLowerCase().replace(/[\s-]+/g, "_")] = String(v ?? "").trim(); });
      for (const k of keys) if (m[k] !== undefined && m[k] !== "") return m[k];
      return "";
    };
    const pickNum = (r, keys, fallback = 0) => {
      const raw = pick(r, keys).replace(/%$/, "");
      if (!raw) return fallback;
      const n = Number(raw);
      return Number.isFinite(n) ? n : fallback;
    };

    const sites = rows.map((r, i) => {
      const siteId = pick(r, ["site_id", "siteid", "id"]) || `SITE-${i + 1}`;
      const siteName = pick(r, ["site_name", "name", "institution"]) || siteId;
      const status = pick(r, ["status", "site_status"]) || "Enrolling";
      const target = Math.max(1, pickNum(r, ["target_enrollment", "target", "planned_enrollment"], 20));
      const enrolled = pickNum(r, ["enrolled", "actual_enrollment", "subjects_enrolled"], 0);
      const actDays = pickNum(r, ["activation_days", "ssu_days", "cycle_time_days"], 0);
      const daysSinceLast = pickNum(r, ["days_since_last_enrollment", "days_since_fpi_or_lpi", "stagnant_days"], 0);
      const openQ = pickNum(r, ["open_queries", "queries_open"], 0);
      const agedQ = pickNum(r, ["queries_gt_30d", "queries_over_30d", "aged_queries"], 0);
      const overdue = pickNum(r, ["overdue_action_items", "overdue_actions", "open_overdue_items"], 0);
      const etmf = pickNum(r, ["etmf_completeness_pct", "etmf_pct", "eisf_completeness_pct"], 100);
      const pds = pickNum(r, ["major_pds", "important_pds", "protocol_deviations_major"], 0);
      const attPct = Math.round((enrolled / target) * 1000) / 10;

      let score = 0;
      const flags = [];
      const statusLower = status.toLowerCase();
      if (enrolled === 0 && (daysSinceLast >= th.daysSinceLastEnrollmentAmber || statusLower.includes("enroll") || statusLower.includes("activ"))) {
        flags.push("ZERO_ENROLLER");
        score += 28;
      } else if (attPct < th.enrollmentAttainmentRedPct) {
        score += 22;
      } else if (attPct < th.enrollmentAttainmentAmberPct) {
        score += 10;
      }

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
    const totalAgedQ = sites.reduce((a, s) => a + s.agedQ, 0);
    const avgAgedQ = totalAgedQ / sites.length;
    const redPct = (red / sites.length) * 100;
    const qtlAlerts = [];
    let qtlKey = "WITHIN_LIMITS";
    if (redPct >= qtls.maxRedSitesPctRed) {
      qtlKey = "QTL_BREACH";
      qtlAlerts.push(`RED sites (${redPct.toFixed(1)}%) exceed ceiling (${qtls.maxRedSitesPctRed}%).`);
    } else if (redPct >= qtls.maxRedSitesPctAmber) {
      qtlKey = "AMBER_WARNING";
      qtlAlerts.push(`RED sites (${redPct.toFixed(1)}%) exceed amber warning (${qtls.maxRedSitesPctAmber}%).`);
    }
    if (meanEtmf < qtls.minPortfolioEtmfPct) {
      qtlKey = "QTL_BREACH";
      qtlAlerts.push(`Mean eTMF (${meanEtmf}%) is below floor (${qtls.minPortfolioEtmfPct}%).`);
    }
    if (avgAgedQ > qtls.maxPortfolioQueriesGt30dPerSite) {
      if (qtlKey === "WITHIN_LIMITS") qtlKey = "AMBER_WARNING";
      qtlAlerts.push(`Mean aged queries >30d/site (${avgAgedQ.toFixed(1)}) exceed target (${qtls.maxPortfolioQueriesGt30dPerSite}).`);
    }
    const qtlBannerClass = qtlKey === "QTL_BREACH" ? "status-fail" : qtlKey === "AMBER_WARNING" ? "status-warn" : "status-pass";
    const qtlDisplay = QTL_LABELS[qtlKey] || qtlKey;
    const summaryText = `Portfolio (${profileName}): ${sites.length} sites tracked | ${totalEnr}/${totalTgt} enrolled (${Math.round((totalEnr / totalTgt) * 1000) / 10}% attainment). RAG: ${red} RED, ${amber} AMBER, ${green} GREEN | Mean eTMF: ${meanEtmf}% | Queries >30d: ${totalAgedQ} | Study QTL Status: ${qtlDisplay}${qtlAlerts.length ? ` (${qtlAlerts.join(" ")})` : ""}. Priority focus: ${sites.slice(0, 3).map((s) => `${s.siteId} (Score ${s.score})`).join(", ")}.`;

    document.getElementById("kriOutputWrap").innerHTML = `
      <div class="summary-grid">
        <div class="metric-box"><span>Portfolio Sites</span><strong>${sites.length} (${red} RED · ${amber} AMBER · ${green} GREEN)</strong></div>
        <div class="metric-box"><span>Enrollment</span><strong>${totalEnr} / ${totalTgt} (${Math.round((totalEnr / totalTgt) * 1000) / 10}%)</strong></div>
        <div class="metric-box"><span>Mean eTMF</span><strong>${meanEtmf}%</strong></div>
        <div class="metric-box"><span>Study QTL Status</span><strong>${esc(qtlDisplay)}</strong></div>
      </div>
      <div class="status-banner ${qtlBannerClass}">
        <strong>Sponsor Weekly Executive Summary:</strong> ${esc(summaryText)}
        <div style="margin-top:0.55rem;"><button class="btn btn-sm btn-primary" id="copySponsorSummaryBtn" type="button">Copy Sponsor Weekly Summary</button></div>
      </div>
      <div class="table-scroll">
        <table class="responsive-cards">
          <thead><tr><th>Status</th><th>Site</th><th>Risk Score</th><th>Enrolled / Target</th><th>Queries &gt;30d</th><th>eTMF %</th><th>Key Concerns</th></tr></thead>
          <tbody>${sites.map((s) => `<tr>
            <td data-label="Status"><span class="badge badge-${s.rag}">${s.rag}</span></td>
            <td data-label="Site"><strong>${esc(s.siteId)}</strong><br/><span class="muted-text">${esc(s.siteName)}</span></td>
            <td data-label="Risk Score">${s.score} / 100</td>
            <td data-label="Enrolled / Target">${s.enrolled} / ${s.target} (${s.attPct}%)</td>
            <td data-label="Queries >30d">${s.agedQ}</td>
            <td data-label="eTMF %">${s.etmf}%</td>
            <td data-label="Key Concerns">${s.flags.length ? `<div class="flag-list">${s.flags.map((f) => `<span class="flag-pill">${esc(KRI_FLAG_LABELS[f] || f)}</span>`).join("")}</div>` : "Within Study Limits"}</td>
          </tr>`).join("")}</tbody>
        </table>
      </div>
    `;
    document.getElementById("copySponsorSummaryBtn").addEventListener("click", () => copyText(summaryText, "Copied Sponsor Weekly Executive Summary."));
  }

  let lastKriCsv = "";
  const kriFileInput = document.getElementById("kriFileInput");
  document.getElementById("kriLoadDemoBtn").addEventListener("click", () => { lastKriCsv = data.samples.siteTrackerCsv; evaluateKriCsv(lastKriCsv); });
  document.getElementById("kriTemplateBtn").addEventListener("click", () => {
    const tpl = data.templates.find((t) => t.name === "site-tracker.csv");
    if (tpl) downloadFile("site-tracker-template.csv", tpl.content, "text/csv");
  });
  document.getElementById("kriProfileSelect").addEventListener("change", () => { if (lastKriCsv) evaluateKriCsv(lastKriCsv); });
  kriFileInput.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f) f.text().then((t) => { lastKriCsv = t; evaluateKriCsv(t); });
  });
  const kriDrop = document.getElementById("kriDropZone");
  kriDrop.addEventListener("click", () => kriFileInput.click());
  kriDrop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); kriFileInput.click(); } });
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
    const asOfRaw = document.getElementById("rglAsOfInput").value;
    const asOf = asOfRaw && /^\d{4}-\d{2}-\d{2}$/.test(asOfRaw) ? asOfRaw : "2026-12-06";
    const warnDays = Number(document.getElementById("rglWarnDaysInput").value) || 60;
    const specs = data.standards.cdiscTmf.recordTypes.filter((r) => r.rglMandatory && r.applicableProfiles.includes(profile));
    const trimmed = String(csvText || "").trim();
    let rawRows = [];
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed);
        rawRows = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.records) ? parsed.records : []);
      } catch {
        document.getElementById("rglOutputWrap").innerHTML = `<div class="status-banner status-fail">Could not read that JSON RGL manifest. Check that the file is valid JSON (a record array or <code>{"records": [...]}</code>), or upload a <code>.csv</code> manifest.</div>`;
        return;
      }
    } else {
      rawRows = parseCsv(csvText);
    }
    if (!rawRows.length) {
      document.getElementById("rglOutputWrap").innerHTML = `<div class="status-banner status-fail">Could not find any RGL manifest records. Ensure you uploaded a valid <code>.csv</code> or <code>.json</code> RGL manifest with column headers.</div>`;
      return;
    }

    const rows = rawRows.map((raw) => {
      const get = (k) => String(raw?.[k] ?? "").trim();
      return {
        site_id: get("site_id") || get("siteId") || "SITE-UNKNOWN",
        record_code: get("record_code") || get("recordCode") || "",
        document_title: get("document_title") || get("title") || "",
        status: get("status") || "",
        signed: get("signed") || "",
        date_iso: get("date_iso") || get("date") || "",
        expiry_date_iso: get("expiry_date_iso") || get("expiry_date") || "",
        protocol_version: get("protocol_version") || "",
      };
    });

    const expectedProto = rows.map((r) => r.protocol_version).filter(Boolean).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))[0] || "";
    const bySite = {};
    rows.forEach((r) => {
      (bySite[r.site_id] = bySite[r.site_id] || []).push(r);
    });

    const siteResults = Object.keys(bySite).sort((a, b) => a.localeCompare(b)).map((siteId) => {
      const map = {};
      bySite[siteId].forEach((r) => { map[r.record_code] = r; });
      const blockers = [];
      const warnings = [];
      let verified = 0;

      for (const spec of specs) {
        const rec = map[spec.code];
        if (!rec) { blockers.push(`Missing mandatory CDISC TMF V1 record ${spec.code} (${spec.recordType})`); continue; }
        const recLabel = `${spec.code} (${rec.document_title || spec.recordType})`;
        if (/^(pending|draft|missing|rejected)$/i.test(rec.status)) { blockers.push(`${recLabel} status is "${rec.status}" (must be Filed/Executed)`); continue; }
        if (spec.requiresSignature && !/^(true|yes)$/i.test(rec.signed)) { blockers.push(`${recLabel} is unsigned`); continue; }
        if (!rec.date_iso || !/^\d{4}-\d{2}-\d{2}$/.test(rec.date_iso)) { blockers.push(`${recLabel} missing ISO date (YYYY-MM-DD)`); continue; }
        if (spec.tracksExpiry && rec.expiry_date_iso) {
          const fromMs = Date.parse(`${asOf}T00:00:00Z`);
          const toMs = Date.parse(`${rec.expiry_date_iso}T00:00:00Z`);
          if (Number.isFinite(fromMs) && Number.isFinite(toMs)) {
            const diff = Math.round((toMs - fromMs) / 86400000);
            if (diff < 0) { blockers.push(`${recLabel} expired on ${rec.expiry_date_iso} (${Math.abs(diff)}d overdue as of ${asOf})`); continue; }
            if (diff <= warnDays) warnings.push(`${recLabel} expires in ${diff}d (${rec.expiry_date_iso})`);
          }
        }
        if (spec.versionTracked === "protocol" && expectedProto && rec.protocol_version && rec.protocol_version !== expectedProto) {
          blockers.push(`${recLabel} cites Protocol v${rec.protocol_version}; study active version is v${expectedProto}`); continue;
        }
        verified++;
      }
      return { siteId, status: blockers.length ? "BLOCKED" : "GREEN_LIGHT_READY", verified, total: specs.length, blockers, warnings };
    });

    document.getElementById("rglOutputWrap").innerHTML = `
      <div class="table-scroll">
        <table class="responsive-cards">
          <thead><tr><th>Site ID</th><th>RGL Decision</th><th>Verified Records</th><th>Blockers</th><th>Expiring Soon (&le;${warnDays}d)</th></tr></thead>
          <tbody>${siteResults.map((s) => `<tr>
            <td data-label="Site ID"><strong>${esc(s.siteId)}</strong></td>
            <td data-label="RGL Decision"><span class="badge badge-${s.status}">${esc(RGL_LABELS[s.status] || s.status)}</span></td>
            <td data-label="Verified Records">${s.verified} / ${s.total}</td>
            <td data-label="Blockers">${esc(s.blockers.join("; ") || "None")}</td>
            <td data-label="Expiring Soon">${esc(s.warnings.join("; ") || "None")}</td>
          </tr>`).join("")}</tbody>
        </table>
      </div>
    `;
  }

  let lastRglCsv = "";
  const rglFileInput = document.getElementById("rglFileInput");
  document.getElementById("rglLoadDemoBtn").addEventListener("click", () => { lastRglCsv = data.samples.rglManifestCsv; evaluateRglCsv(lastRglCsv); });
  document.getElementById("rglTemplateBtn").addEventListener("click", () => {
    const tpl = data.templates.find((t) => t.name === "rgl-manifest.csv");
    if (tpl) downloadFile("rgl-manifest-template.csv", tpl.content, "text/csv");
  });
  document.getElementById("rglProfileSelect").addEventListener("change", () => { if (lastRglCsv) evaluateRglCsv(lastRglCsv); });
  document.getElementById("rglAsOfInput").addEventListener("change", () => { if (lastRglCsv) evaluateRglCsv(lastRglCsv); });
  document.getElementById("rglWarnDaysInput").addEventListener("change", () => { if (lastRglCsv) evaluateRglCsv(lastRglCsv); });
  rglFileInput.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f) f.text().then((t) => { lastRglCsv = t; evaluateRglCsv(t); });
  });
  const rglDrop = document.getElementById("rglDropZone");
  rglDrop.addEventListener("click", () => rglFileInput.click());
  rglDrop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); rglFileInput.click(); } });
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
      { cat: "SAE_HOSPITALIZATION_DEATH", urg: "24H_URGENT_VERIFY", re: /\b(?:unplanned\s+hospitalization|hospitalized|hospitalization|patient\s+died|fatal\s+outcome|life-?threatening|congenital\s+anomaly|serious\s+adverse\s+event)\b/i, act: "Confirm SAE Case ID with site and escalate to Study Safety Desk within 24h." },
      { cat: "PREGNANCY_EXPOSURE", urg: "24H_URGENT_VERIFY", re: /\b(?:pregnancy\s+exposure|positive\s+pregnancy|became\s+pregnant|pregnant\s+during\s+study)\b/i, act: "Submit Pregnancy Exposure Report within 24h and obtain Safety Case ID." },
      { cat: "DEVICE_MALFUNCTION", urg: "24H_URGENT_VERIFY", re: /\b(?:device\s+malfunction|device\s+deficiency|implant\s+failure|device-?related\s+serious\s+injury)\b/i, act: "Log Medical Device Deficiency / Vigilance report within 24h." },
      { cat: "OVERDOSE_OFF_LABEL_LOE", urg: "CONFIRM_PV_LOGGED", re: /\b(?:overdose|off-?label\s+use|medication\s+error|lack\s+of\s+(?:efficacy|therapeutic\s+effect))\b/i, act: "Verify special-situation capture per PASS/NIS Safety Management Plan." },
      { cat: "AE_ADR_MENTION", urg: "CONFIRM_PV_LOGGED", re: /\b(?:infusion\s+reaction|adverse\s+drug\s+reaction|suspected\s+ADR|adverse\s+event|side\s+effect)\b/i, act: "Reconcile AE/ADR entry in EDC AE log and Safety database." },
    ];
    const loggedRe = /\b(?:PV-\d+|SAE-\d+|PREG-\d+|MDR-\d+|AE-\d+|ADR-\d+|Safety\s+Case\s+ID\s*[:#]\s*[A-Z0-9-]+|0\s+unreported)\b/i;
    const benignRe = /\b(?:0\s+unreported|no\s+hospitalization|reconciled\s+0|newly\s+identified|please\s+escalate|safety\s+reminder)\b/i;
    const hits = [];
    lines.forEach((line, idx) => {
      if (!line.trim() || benignRe.test(line)) return;
      for (const p of pats) {
        const m = p.re.exec(line);
        if (!m) continue;
        const contextWindow = `${lines[idx - 1] || ""} ${line} ${lines[idx + 1] || ""}`;
        if (loggedRe.test(contextWindow)) continue;
        hits.push({ line: idx + 1, cat: p.cat, urg: p.urg, term: m[0], excerpt: redactPhiBrowser(line.trim()).redacted.slice(0, 160), act: p.act });
        break;
      }
    });
    hits.sort((a, b) => (a.urg === "24H_URGENT_VERIFY" ? 0 : 1) - (b.urg === "24H_URGENT_VERIFY" ? 0 : 1) || a.line - b.line);
    const out = document.getElementById("pvOutputWrap");
    if (!hits.length) {
      out.innerHTML = `<div class="status-banner status-pass" style="margin-top:0.85rem;">No unlogged Safety / PV signals detected.</div>`;
      return;
    }
    out.innerHTML = `
      <div class="status-banner status-fail" style="margin-top:0.85rem;">Detected ${hits.length} potential unlogged safety signal(s). All patient identifiers in excerpts below are automatically scrubbed.</div>
      <div class="table-scroll">
        <table class="responsive-cards">
          <thead><tr><th>Urgency</th><th>Line</th><th>Signal Category</th><th>Matched Term</th><th>PHI-Scrubbed Excerpt</th><th>Next Action</th></tr></thead>
          <tbody>${hits.map((h) => `<tr>
            <td data-label="Urgency"><span class="badge ${h.urg === "24H_URGENT_VERIFY" ? "badge-error" : "badge-warning"}">${esc(PV_URGENCY_LABELS[h.urg] || h.urg)}</span></td>
            <td data-label="Line">${h.line}</td>
            <td data-label="Signal Category">${esc(PV_CAT_LABELS[h.cat] || h.cat)}</td>
            <td data-label="Matched Term">${esc(h.term)}</td>
            <td data-label="PHI-Scrubbed Excerpt">${esc(h.excerpt)}</td>
            <td data-label="Next Action">${esc(h.act)}</td>
          </tr>`).join("")}</tbody>
        </table>
      </div>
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
  const builderFormattedEl = document.getElementById("builderFormattedPreview");
  const builderRawEl = document.getElementById("builderPreview");
  const builderModeFormattedBtn = document.getElementById("builderModeFormatted");
  const builderModeRawBtn = document.getElementById("builderModeRaw");

  function setBuilderMode(mode) {
    const isFormatted = mode !== "raw";
    builderModeFormattedBtn.classList.toggle("active", isFormatted);
    builderModeFormattedBtn.setAttribute("aria-pressed", isFormatted ? "true" : "false");
    builderModeRawBtn.classList.toggle("active", !isFormatted);
    builderModeRawBtn.setAttribute("aria-pressed", !isFormatted ? "true" : "false");
    builderFormattedEl.classList.toggle("hidden", !isFormatted);
    builderRawEl.classList.toggle("hidden", isFormatted);
  }
  builderModeFormattedBtn.addEventListener("click", () => setBuilderMode("formatted"));
  builderModeRawBtn.addEventListener("click", () => setBuilderMode("raw"));

  function addDays(iso, days) {
    const d = new Date(`${iso}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return iso;
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function renderBuilderPreview() {
    const type = document.getElementById("builderType").value;
    const profile = document.getElementById("builderProfile").value;
    const profileName = PROFILE_LABELS[profile] || profile;
    const study = document.getElementById("builderStudy").value || "RWE-STUDY-2026-01";
    const site = document.getElementById("builderSite").value || "SITE-101";
    const dateIso = document.getElementById("builderDate").value || "2026-12-06";
    const tpl = data.templates.find((t) => t.name === `${type}.md`);
    if (!tpl) return "";
    const banner = `> [!IMPORTANT]\n> **Active Study Policy:** ${profileName} | Verified against 2026 RWE Standards & ALCOA++ controls.`;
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
    builderRawEl.textContent = rendered;
    builderFormattedEl.innerHTML = `<div class="md-prose">${renderMarkdown(rendered)}</div>`;
    const badgeEl = document.getElementById("builderComplianceBadge");
    if (badgeEl) {
      const audit = runBrowserAudit(rendered);
      if (audit.findings.length === 0) {
        badgeEl.className = "status-banner status-pass builder-status";
        badgeEl.textContent = `Verified Live: ${audit.score}/100 (${audit.grade}) · 0 ALCOA++ / PHI errors`;
      } else {
        badgeEl.className = `status-banner ${audit.errors > 0 ? "status-fail" : "status-warn"} builder-status`;
        badgeEl.textContent = `Live Check: ${audit.score}/100 (${audit.grade}) · ${audit.findings.length} finding(s) — ${audit.findings[0].message}`;
      }
    }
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
    const htmlDoc = `<html><head><meta charset="utf-8"><style>body{font-family:Calibri,Arial,sans-serif;line-height:1.5;color:#111}table{border-collapse:collapse;width:100%;margin:12px 0}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left}th{background:#f1f5f9}</style></head><body>${renderMarkdown(renderBuilderPreview())}</body></html>`;
    downloadFile(`${type}-${site.toLowerCase()}.doc`, htmlDoc, "application/msword");
  });
  renderBuilderPreview();

  // --- Markdown Renderer for 52-Guide Library & Deliverable Preview ---
  function renderMarkdown(md) {
    const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let inCode = false;
    let codeBuf = [];
    let listTag = null;
    let inTable = false;
    let quoteBuf = [];

    const closeList = () => { if (listTag) { out.push(`</${listTag}>`); listTag = null; } };
    const closeTable = () => { if (inTable) { out.push("</tbody></table></div>"); inTable = false; } };
    const flushQuote = () => {
      if (!quoteBuf.length) return;
      const first = quoteBuf[0];
      const alertMatch = /^\[!(IMPORTANT|NOTE|WARNING|TIP|CAUTION)\]\s*(.*)$/i.exec(first);
      if (alertMatch) {
        const kind = alertMatch[1].toUpperCase();
        const cls = kind === "WARNING" ? "callout-warning" : kind === "CAUTION" ? "callout-caution" : "";
        const restLines = [alertMatch[2], ...quoteBuf.slice(1)].filter(Boolean);
        out.push(`<div class="callout ${cls}"><span class="callout-title">${esc(kind)}:</span> ${restLines.map((l) => fmtInline(l)).join("<br/>")}</div>`);
      } else {
        out.push(`<blockquote>${quoteBuf.map((l) => fmtInline(l)).join("<br/>")}</blockquote>`);
      }
      quoteBuf = [];
    };

    const fmtInline = (s) =>
      esc(s)
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>")
        .replace(/\[([^\]]+)\]\(#guide:([a-z0-9-]+)\)/g, `<a href="#guides/$2" data-guide-link="$2">$1</a>`)
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, `<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>`);

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (trimmed.startsWith("```")) {
        flushQuote(); closeList(); closeTable();
        if (!inCode) { inCode = true; codeBuf = []; }
        else {
          out.push(`<div class="code-wrap"><button class="code-copy-btn" type="button">Copy</button><pre class="code-box"><code>${esc(codeBuf.join("\n"))}</code></pre></div>`);
          inCode = false;
        }
        continue;
      }
      if (inCode) { codeBuf.push(rawLine); continue; }

      if (/^>\s*/.test(trimmed)) {
        closeList(); closeTable();
        quoteBuf.push(trimmed.replace(/^>\s*/, ""));
        continue;
      }
      flushQuote();

      if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
        closeList();
        const cells = trimmed.slice(1, -1).split("|").map((c) => c.trim());
        if (cells.every((c) => /^:?-{3,}:?$/.test(c))) continue;
        if (!inTable) {
          out.push(`<div class="table-scroll"><table><thead><tr>` + cells.map((c) => `<th>${fmtInline(c)}</th>`).join("") + "</tr></thead><tbody>");
          inTable = true;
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
      } else if (/^- \[( |x|X)\]\s+/.test(trimmed)) {
        if (listTag && listTag !== "ul") closeList();
        if (!listTag) { out.push(`<ul class="task-check-list">`); listTag = "ul"; }
        const checked = /^- \[(x|X)\]/.test(trimmed);
        const txt = trimmed.replace(/^- \[( |x|X)\]\s+/, "");
        out.push(`<li class="task-check-item"><span class="task-box" aria-hidden="true">${checked ? "✓" : ""}</span><span>${fmtInline(txt)}</span></li>`);
      } else if (/^(?:-|\*)\s+/.test(trimmed)) {
        if (listTag && listTag !== "ul") closeList();
        if (!listTag) { out.push("<ul>"); listTag = "ul"; }
        out.push(`<li>${fmtInline(trimmed.replace(/^(?:-|\*)\s+/, ""))}</li>`);
      } else if (/^\d+\.\s+/.test(trimmed)) {
        if (listTag && listTag !== "ol") closeList();
        if (!listTag) { out.push("<ol>"); listTag = "ol"; }
        out.push(`<li>${fmtInline(trimmed.replace(/^\d+\.\s+/, ""))}</li>`);
      } else if (!trimmed) {
        closeList();
      } else {
        closeList();
        out.push(`<p>${fmtInline(trimmed)}</p>`);
      }
    }
    flushQuote(); closeList(); closeTable();
    return out.join("\n");
  }

  // --- View 3: 52-Guide Library ---
  const catSelect = document.getElementById("categoryFilter");
  const profSelect = document.getElementById("profileFilter");
  const guideSearch = document.getElementById("guideSearch");
  const guideCountLabel = document.getElementById("guideCountLabel");
  const guideListEl = document.getElementById("guideList");
  const guideDetailEl = document.getElementById("guideDetail");
  const guideTocEl = document.getElementById("guideToc");

  data.categories.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.slug;
    opt.textContent = `${c.title} (${data.guides.filter((g) => g.category === c.slug).length})`;
    catSelect.appendChild(opt);
  });

  function renderGuideContent(id) {
    const g = data.guides.find((item) => item.id === id);
    if (!g) return false;
    selectedGuideId = id;

    const tocLinks = (g.headings || [])
      .map((h) => `<a class="toc-link lvl-${h.level}" href="#${esc(h.slug)}" data-toc-jump="${esc(h.slug)}">${esc(h.text)}</a>`)
      .join("");

    guideDetailEl.innerHTML = `
      <div class="mobile-back-bar">
        <button class="btn btn-sm btn-secondary btn-nowrap" id="mobileBackToGuidesBtn" type="button">← All 52 Guides</button>
        <span class="muted-text" style="font-size:0.78rem;text-align:right;">${esc(CATEGORY_LABELS[g.category] || g.category)}</span>
      </div>
      <div class="reader-toolbar">
        <div class="reader-meta">
          <span class="badge badge-green">${esc(CATEGORY_LABELS[g.category] || g.category)}</span>
          <span class="badge badge-info">${esc(GUIDE_TYPE_LABELS[g.guideType] || g.guideType)}</span>
          <span class="badge badge-info">${g.readMinutes} min read</span>
          <span class="badge badge-info">Verified ${esc(g.lastVerified)}</span>
        </div>
        <div class="btn-bar-compact">
          <button class="btn btn-sm btn-primary" id="copyGuidedPromptBtn" type="button">Copy Guided AI Prompt</button>
          <button class="btn btn-sm btn-secondary" id="printGuideBtn" type="button">Print Copy</button>
        </div>
      </div>
      <details class="mobile-toc" id="mobileTocDrawer">
        <summary>On This Page — Jump to Section</summary>
        <div class="mobile-toc-links">${tocLinks}</div>
      </details>
      <div class="md-prose">${renderMarkdown(g.body)}</div>
    `;

    guideTocEl.innerHTML = `<p class="toc-title">On This Page</p>${tocLinks}`;

    document.getElementById("mobileBackToGuidesBtn").addEventListener("click", () => {
      switchView("guides", { mobileReading: false, updateHash: true, scroll: true });
    });

    document.getElementById("copyGuidedPromptBtn").addEventListener("click", () => {
      const prompt = `You are acting as a Senior Clinical Operations Advisor for Real World Evidence (RWE).\nFollow this 2026-verified guidance strictly (never hallucinate Phase I-III interventional rules or fabricate source data; ensure zero PHI):\n\n${g.body}`;
      copyText(prompt, `Copied "${g.title}" AI prompt.`);
    });
    document.getElementById("printGuideBtn").addEventListener("click", () => window.print());

    guideDetailEl.querySelectorAll("[data-toc-jump]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById(a.dataset.tocJump);
        const drawer = document.getElementById("mobileTocDrawer");
        if (drawer) drawer.open = false;
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    guideTocEl.querySelectorAll("[data-toc-jump]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById(a.dataset.tocJump);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    guideDetailEl.querySelectorAll("[data-guide-link]").forEach((a) => {
      a.addEventListener("click", (e) => { e.preventDefault(); openGuide(a.dataset.guideLink); });
    });
    guideDetailEl.querySelectorAll(".code-copy-btn").forEach((b) => {
      b.addEventListener("click", () => copyText(b.nextElementSibling.textContent, "Copied snippet."));
    });
    renderGuideList();
    return true;
  }

  function openGuide(id, opts = {}) {
    if (!renderGuideContent(id)) return;
    const { updateHash = true, scroll = true } = opts;
    viewsEl.classList.add("mobile-reading");
    switchView("guides", { updateHash: false, scroll });
    if (updateHash) {
      setHashQuietly(`#guides/${id}`);
    }
  }

  function renderGuideList() {
    const q = guideSearch.value.trim().toLowerCase();
    const cat = catSelect.value;
    const prof = profSelect.value;
    const filtered = data.guides.filter((g) => {
      if (cat && g.category !== cat) return false;
      if (prof && !(g.studyTypes || []).includes(prof)) return false;
      if (q) {
        const hay = `${g.id} ${g.title} ${g.description} ${g.category} ${CATEGORY_LABELS[g.category] || ""} ${(g.standards || []).join(" ")} ${g.body}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    guideCountLabel.textContent = `Showing ${filtered.length} of ${data.guides.length} Playbooks`;

    guideListEl.innerHTML = filtered.map((g) => `
      <button type="button" class="guide-item ${g.id === selectedGuideId ? "selected" : ""}" data-id="${esc(g.id)}">
        <div class="guide-item-cat">${esc(CATEGORY_LABELS[g.category] || g.category)}</div>
        <div class="guide-item-title">${esc(g.title)}</div>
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
  renderGuideContent(selectedGuideId);

  // --- View 4: 32 Quality Rules ---
  function renderRules() {
    const q = document.getElementById("ruleSearch").value.trim().toLowerCase();
    const cat = document.getElementById("ruleCategoryFilter").value;
    const sev = document.getElementById("severityFilter").value;
    const filtered = data.rules.filter((r) => {
      if (cat && r.category !== cat) return false;
      if (sev && r.severity !== sev) return false;
      if (q && !`${r.ruleId} ${r.title} ${r.message} ${r.guideId} ${RULE_CATEGORY_LABELS[r.category] || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
    document.getElementById("rulesTableWrap").innerHTML = filtered.length ? `
      <div class="table-scroll">
        <table class="responsive-cards">
          <thead><tr><th>Severity</th><th>Category &amp; Rule</th><th>What It Catches &amp; How To Fix</th><th>Playbook</th></tr></thead>
          <tbody>${filtered.map((r) => `
            <tr>
              <td data-label="Severity"><span class="badge badge-${esc(r.severity)}">${esc(r.severity.toUpperCase())}</span></td>
              <td data-label="Category & Rule"><strong>${esc(RULE_CATEGORY_LABELS[r.category] || r.category)}</strong><br/><code>${esc(r.ruleId)}</code></td>
              <td data-label="What It Catches & How To Fix"><strong>${esc(r.title)}</strong><br/>${fmtInlineCode(r.message)}<br/><span class="muted-text"><strong>Fix:</strong> ${fmtInlineCode(humanizeRemediation(r.remediation))}</span></td>
              <td data-label="Playbook"><button class="btn btn-sm btn-secondary btn-nowrap" data-rule-guide="${esc(r.guideId)}">Read Guide</button></td>
            </tr>`).join("")}</tbody>
        </table>
      </div>
    ` : `<div class="status-banner status-warn">No rules match your current search or filter.</div>`;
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
    const profLabel = PROFILE_LABELS[prof] || prof;
    const kriCfg = data.standards.kriThresholds.profiles[prof];

    const cdiscRows = data.standards.cdiscTmf.recordTypes.filter((r) => !q || JSON.stringify(r).toLowerCase().includes(q));
    const ctqRows = data.standards.ichCtqCatalog.ctqFactors.filter((c) => !q || JSON.stringify(c).toLowerCase().includes(q));
    const hipaaRows = data.standards.hipaaIdentifiers.identifiers.filter((h) => !q || JSON.stringify(h).toLowerCase().includes(q));

    document.getElementById("standardsWrap").innerHTML = `
      <h2>Default KRI &amp; QTL Thresholds (${esc(profLabel)})</h2>
      <div class="table-scroll">
        <table class="responsive-cards">
          <thead><tr><th>Metric</th><th>Amber Threshold</th><th>Red Threshold</th></tr></thead>
          <tbody>
            <tr><td data-label="Metric">Enrollment Attainment</td><td data-label="Amber Threshold">&lt; ${kriCfg.thresholds.enrollmentAttainmentAmberPct}%</td><td data-label="Red Threshold">&lt; ${kriCfg.thresholds.enrollmentAttainmentRedPct}%</td></tr>
            <tr><td data-label="Metric">Open Queries</td><td data-label="Amber Threshold">&ge; ${kriCfg.thresholds.openQueriesAmber}</td><td data-label="Red Threshold">&ge; ${kriCfg.thresholds.openQueriesRed}</td></tr>
            <tr><td data-label="Metric">Aged Queries (&gt;30 days)</td><td data-label="Amber Threshold">&ge; ${kriCfg.thresholds.queriesGt30dAmber}</td><td data-label="Red Threshold">&ge; ${kriCfg.thresholds.queriesGt30dRed}</td></tr>
            <tr><td data-label="Metric">eTMF Completeness</td><td data-label="Amber Threshold">&lt; ${kriCfg.thresholds.etmfCompletenessAmberPct}%</td><td data-label="Red Threshold">&lt; ${kriCfg.thresholds.etmfCompletenessRedPct}%</td></tr>
            <tr><td data-label="Metric">Major Protocol Deviations</td><td data-label="Amber Threshold">&ge; ${kriCfg.thresholds.majorPdsAmber}</td><td data-label="Red Threshold">&ge; ${kriCfg.thresholds.majorPdsRed}</td></tr>
            <tr><td data-label="Metric">Study QTL Ceiling (% RED Sites)</td><td data-label="Amber Threshold">${kriCfg.studyQtls.maxRedSitesPctAmber}%</td><td data-label="Red Threshold">${kriCfg.studyQtls.maxRedSitesPctRed}%</td></tr>
            <tr><td data-label="Metric">Study QTL Portfolio eTMF Floor</td><td data-label="Amber Threshold">&mdash;</td><td data-label="Red Threshold">&lt; ${kriCfg.studyQtls.minPortfolioEtmfPct}%</td></tr>
            <tr><td data-label="Metric">Study QTL Mean Aged Queries (&gt;30d / site)</td><td data-label="Amber Threshold">&gt; ${kriCfg.studyQtls.maxPortfolioQueriesGt30dPerSite}</td><td data-label="Red Threshold">&mdash;</td></tr>
          </tbody>
        </table>
      </div>
      <h2>CDISC TMF Standard V1 Record Mapping (${cdiscRows.length})</h2>
      <div class="table-scroll">
        <table class="responsive-cards"><thead><tr><th>Code</th><th>Record Group</th><th>Record Type</th><th>Legacy DIA ID</th><th>Applicable Studies</th></tr></thead>
        <tbody>${cdiscRows.map((r) => `<tr>
          <td data-label="Code"><code>${esc(r.code)}</code></td>
          <td data-label="Record Group">${esc(r.recordGroup)}</td>
          <td data-label="Record Type"><strong>${esc(r.recordType)}</strong><br/><span class="muted-text">${esc(r.inspectionNotes)}</span></td>
          <td data-label="Legacy DIA ID"><code>${esc(r.legacyDiaId)}</code></td>
          <td data-label="Applicable Studies">${esc(r.applicableProfiles.map((p) => PROFILE_LABELS[p] || p).join(", "))}</td>
        </tr>`).join("")}</tbody></table>
      </div>
      <h2>ICH E6(R3) Annex 2 Critical-to-Quality (CtQ) Factors (${ctqRows.length})</h2>
      <div class="table-scroll">
        <table class="responsive-cards"><thead><tr><th>ID</th><th>Domain</th><th>Factor &amp; Operational Control</th><th>Playbook</th></tr></thead>
        <tbody>${ctqRows.map((c) => `<tr>
          <td data-label="ID"><code>${esc(c.id)}</code></td>
          <td data-label="Domain">${esc(c.domain)}</td>
          <td data-label="Factor & Control"><strong>${esc(c.factor)}</strong><br/><span class="muted-text">${esc(c.operationalControl)}</span></td>
          <td data-label="Playbook"><button class="btn btn-sm btn-secondary btn-nowrap" data-std-guide="${esc(c.guideId)}">Read Guide</button></td>
        </tr>`).join("")}</tbody></table>
      </div>
      <h2>HIPAA 18 Safe Harbor Identifiers (${hipaaRows.length})</h2>
      <div class="table-scroll">
        <table class="responsive-cards"><thead><tr><th>#</th><th>Identifier</th><th>Redaction Token</th><th>Limited Data Set Rule</th></tr></thead>
        <tbody>${hipaaRows.map((h) => `<tr>
          <td data-label="#">#${h.id}</td>
          <td data-label="Identifier">${esc(h.name)}</td>
          <td data-label="Redaction Token"><code>${esc(h.token)}</code></td>
          <td data-label="Limited Data Set Rule"><span class="badge ${h.allowedInLds ? "badge-info" : "badge-error"}">${h.allowedInLds ? "Allowed with Executed DUA" : "Must Remove (Prohibited in LDS)"}</span></td>
        </tr>`).join("")}</tbody></table>
      </div>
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
    <div class="table-scroll">
      <table class="responsive-cards">
        <thead><tr><th>Task</th><th>Real Clinical Operations Scenario</th><th>Unguided Baseline</th><th>Guided Golden</th></tr></thead>
        <tbody>${ev.tasks.map((t) => `
          <tr>
            <td data-label="Task"><code>${esc(t.taskId)}</code></td>
            <td data-label="Scenario">${esc(taskPrompts[t.taskId] || t.category)}</td>
            <td data-label="Unguided Baseline"><span class="badge badge-error">FAIL (${t.baseline.checksPassed}/${t.baseline.checksTotal})</span></td>
            <td data-label="Guided Golden"><span class="badge badge-green">PASS (${t.golden.checksPassed}/${t.golden.checksTotal})</span></td>
          </tr>`).join("")}</tbody>
      </table>
    </div>
  ` : "<p>Eval calibration data unavailable.</p>";

  // --- Global Command Palette (Ctrl+K / Button) ---
  const cmdOverlay = document.getElementById("cmdOverlay");
  const cmdInput = document.getElementById("cmdInput");
  const cmdResults = document.getElementById("cmdResults");
  let cmdActiveIdx = 0;
  let currentCmdHits = [];

  const searchItems = [
    { kind: "TOOL", title: "Scrub Patient Identifiers (PHI) & Inspection Check", action: () => switchTool("phi") },
    { kind: "TOOL", title: "Site Tracker KRI & Weekly Sponsor Rollup", action: () => switchTool("kri") },
    { kind: "TOOL", title: "Regulatory Green Light (RGL) & Expiry Checker", action: () => switchTool("rgl") },
    { kind: "TOOL", title: "24-Hour Safety / Pharmacovigilance Screener", action: () => switchTool("pv") },
    { kind: "TOOL", title: "ALCOA++ Deliverable Builder (MVR, FUL, CAPA, Rescue Plan)", action: () => switchTool("builder") },
    ...data.guides.map((g) => ({ kind: "GUIDE", title: `${g.title} (${CATEGORY_LABELS[g.category] || g.category})`, action: () => openGuide(g.id) })),
    ...data.rules.map((r) => ({ kind: "RULE", title: `${r.ruleId} — ${r.title}`, action: () => { switchView("rules"); document.getElementById("ruleSearch").value = r.ruleId; renderRules(); } })),
  ];

  function openCmdPalette() {
    cmdOverlay.classList.remove("hidden");
    cmdInput.value = "";
    cmdActiveIdx = 0;
    renderCmdResults("");
    cmdInput.focus();
  }
  function closeCmdPalette() { cmdOverlay.classList.add("hidden"); }

  function renderCmdResults(q) {
    const query = q.trim().toLowerCase();
    currentCmdHits = (query ? searchItems.filter((i) => i.title.toLowerCase().includes(query) || i.kind.toLowerCase().includes(query)) : searchItems).slice(0, 14);
    if (cmdActiveIdx >= currentCmdHits.length) cmdActiveIdx = 0;
    cmdResults.innerHTML = currentCmdHits.map((h, idx) => `
      <button type="button" class="cmd-item ${idx === cmdActiveIdx ? "active" : ""}" data-cmd-idx="${idx}">
        <span>${esc(h.title)}</span>
        <span class="cmd-item-kind">${esc(h.kind)}</span>
      </button>
    `).join("") || `<p style="padding:1rem" class="muted-text">No matches found.</p>`;
    cmdResults.querySelectorAll(".cmd-item").forEach((b, idx) => {
      b.addEventListener("click", () => { closeCmdPalette(); currentCmdHits[idx].action(); });
    });
  }

  document.getElementById("cmdPaletteBtn").addEventListener("click", openCmdPalette);
  document.getElementById("cmdCloseBtn").addEventListener("click", closeCmdPalette);
  cmdOverlay.addEventListener("click", (e) => { if (e.target === cmdOverlay) closeCmdPalette(); });
  cmdInput.addEventListener("input", () => { cmdActiveIdx = 0; renderCmdResults(cmdInput.value); });
  cmdInput.addEventListener("keydown", (e) => {
    if (!currentCmdHits.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      cmdActiveIdx = (cmdActiveIdx + 1) % currentCmdHits.length;
      renderCmdResults(cmdInput.value);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      cmdActiveIdx = (cmdActiveIdx - 1 + currentCmdHits.length) % currentCmdHits.length;
      renderCmdResults(cmdInput.value);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = currentCmdHits[cmdActiveIdx];
      if (chosen) { closeCmdPalette(); chosen.action(); }
    }
  });
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openCmdPalette(); }
    else if (e.key === "Escape" && !cmdOverlay.classList.contains("hidden")) closeCmdPalette();
  });

  // --- Route Initialization & Hash Navigation ---
  function applyHashRoute(scroll) {
    const raw = (window.location.hash || "").replace(/^#/, "").trim();
    if (!raw || raw === "home") {
      switchView("home", { updateHash: false, scroll });
      return;
    }
    if (raw === "workbench") {
      switchTool("phi", { updateHash: false, scroll });
      return;
    }
    if (raw.startsWith("workbench/")) {
      const tool = raw.slice("workbench/".length);
      if (["phi", "kri", "rgl", "pv", "builder"].includes(tool)) {
        switchTool(tool, { updateHash: false, scroll });
        return;
      }
    }
    if (raw === "guides") {
      switchView("guides", { updateHash: false, scroll, mobileReading: false });
      return;
    }
    if (raw.startsWith("guides/") || raw.startsWith("guide:")) {
      const id = raw.startsWith("guides/") ? raw.slice("guides/".length) : raw.slice("guide:".length);
      if (data.guides.some((g) => g.id === id)) {
        openGuide(id, { updateHash: false, scroll });
        return;
      }
      switchView("guides", { updateHash: false, scroll, mobileReading: false });
      return;
    }
    if (["rules", "standards", "evals"].includes(raw)) {
      switchView(raw, { updateHash: false, scroll });
      return;
    }
    switchView("home", { updateHash: false, scroll: false });
  }

  window.addEventListener("hashchange", () => applyHashRoute(true));
  applyHashRoute(false);
})();
