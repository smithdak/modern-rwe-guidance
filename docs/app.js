(function () {
  const data = window.__MRG_DOCS_DATA__;
  if (!data) {
    document.body.innerHTML = "<p style='padding:2rem'>Missing docs/data.js. Run <code>npm run build:docs</code>.</p>";
    return;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function renderSimpleMarkdown(md) {
    const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let inCode = false;
    let inList = false;

    const closeList = () => {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
    };

    const inlineFmt = (s) =>
      esc(s)
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

    for (const line of lines) {
      if (line.trim().startsWith("```")) {
        closeList();
        if (!inCode) {
          out.push("<pre><code>");
          inCode = true;
        } else {
          out.push("</code></pre>");
          inCode = false;
        }
        continue;
      }
      if (inCode) {
        out.push(esc(line) + "\n");
        continue;
      }
      if (/^###\s+/.test(line)) {
        closeList();
        out.push("<h3>" + inlineFmt(line.slice(4)) + "</h3>");
      } else if (/^##\s+/.test(line)) {
        closeList();
        out.push("<h2>" + inlineFmt(line.slice(3)) + "</h2>");
      } else if (/^#\s+/.test(line)) {
        closeList();
        out.push("<h1>" + inlineFmt(line.slice(2)) + "</h1>");
      } else if (/^[-*]\s+/.test(line.trim())) {
        if (!inList) {
          out.push("<ul>");
          inList = true;
        }
        out.push("<li>" + inlineFmt(line.trim().slice(2)) + "</li>");
      } else if (!line.trim()) {
        closeList();
      } else {
        closeList();
        out.push("<p>" + inlineFmt(line) + "</p>");
      }
    }
    closeList();
    return out.join("\n");
  }

  // Meta pills
  document.getElementById("metaPills").innerHTML = [
    `<span class="pill">v${esc(data.version)}</span>`,
    `<span class="pill">${data.guides.length} Guides</span>`,
    `<span class="pill">${data.rules.length} Scanner Rules</span>`,
    `<span class="pill">Zero Runtime Deps</span>`,
    `<span class="pill">100% Offline</span>`,
  ].join("");

  // Tab navigation
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("view-" + btn.dataset.view).classList.add("active");
    });
  });

  // 1. Guides Explorer
  const catFilter = document.getElementById("categoryFilter");
  const profileFilter = document.getElementById("profileFilter");
  const guideSearch = document.getElementById("guideSearch");
  const guideListEl = document.getElementById("guideList");
  const guideDetailEl = document.getElementById("guideDetail");

  data.categories.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.slug;
    opt.textContent = `${c.slug} (${data.guides.filter((g) => g.category === c.slug).length})`;
    catFilter.appendChild(opt);
  });

  let selectedGuideId = data.guides[0]?.id || "";

  function showGuide(id) {
    selectedGuideId = id;
    const g = data.guides.find((item) => item.id === id);
    if (!g) return;
    guideDetailEl.innerHTML = `
      <div style="margin-bottom:0.85rem;display:flex;flex-wrap:wrap;gap:0.4rem;">
        <span class="badge badge-green">${esc(g.category)}</span>
        <span class="badge badge-note">${esc(g.guideType)}</span>
        <span class="badge badge-note">Verified ${esc(g.lastVerified)}</span>
      </div>
      <div class="md-body">${renderSimpleMarkdown(g.body)}</div>
    `;
    renderGuideList();
  }

  function renderGuideList() {
    const q = guideSearch.value.trim().toLowerCase();
    const cat = catFilter.value;
    const prof = profileFilter.value;
    const filtered = data.guides.filter((g) => {
      if (cat && g.category !== cat) return false;
      if (prof && !(g.studyTypes || []).includes(prof)) return false;
      if (q) {
        const hay = `${g.id} ${g.description} ${g.category} ${(g.standards || []).join(" ")} ${g.body}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    guideListEl.innerHTML = filtered
      .map(
        (g) => `
      <div class="guide-item ${g.id === selectedGuideId ? "selected" : ""}" data-id="${esc(g.id)}">
        <div class="guide-item-cat">${esc(g.category)}</div>
        <div class="guide-item-title">${esc(g.id)}</div>
        <div class="guide-item-desc">${esc(g.description)}</div>
      </div>`,
      )
      .join("");

    guideListEl.querySelectorAll(".guide-item").forEach((el) => {
      el.addEventListener("click", () => showGuide(el.dataset.id));
    });
  }

  guideSearch.addEventListener("input", renderGuideList);
  categoryFilter.addEventListener("change", renderGuideList);
  profileFilter.addEventListener("change", renderGuideList);
  showGuide(selectedGuideId);

  // 2. Scanner Rules
  const ruleSearch = document.getElementById("ruleSearch");
  const ruleCatFilter = document.getElementById("ruleCategoryFilter");
  const sevFilter = document.getElementById("severityFilter");
  const rulesWrap = document.getElementById("rulesTableWrap");

  function renderRules() {
    const q = ruleSearch.value.trim().toLowerCase();
    const cat = ruleCatFilter.value;
    const sev = sevFilter.value;
    const filtered = data.rules.filter((r) => {
      if (cat && r.category !== cat) return false;
      if (sev && r.severity !== sev) return false;
      if (q) {
        const hay = `${r.ruleId} ${r.title} ${r.message} ${r.guideId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    rulesWrap.innerHTML = `<table>
      <thead><tr><th>Severity</th><th>Rule ID</th><th>Category</th><th>Detection &amp; Guards</th><th>Guide</th></tr></thead>
      <tbody>
        ${filtered
          .map(
            (r) => `<tr>
          <td><span class="badge badge-${esc(r.severity)}">${esc(r.severity)}</span></td>
          <td><code>${esc(r.ruleId)}</code></td>
          <td>${esc(r.category)}</td>
          <td><strong>${esc(r.title)}</strong><br/>${esc(r.message)}<br/><small><strong>keepWhen:</strong> ${esc(r.keepWhen)} | <strong>dropWhen:</strong> ${esc(r.dropWhen)}</small></td>
          <td><code>${esc(r.guideId)}</code></td>
        </tr>`,
          )
          .join("")}
      </tbody>
    </table>`;
  }
  ruleSearch.addEventListener("input", renderRules);
  ruleCatFilter.addEventListener("change", renderRules);
  sevFilter.addEventListener("change", renderRules);
  renderRules();

  // 3. Automation & Templates
  const automations = [
    {
      name: "redact",
      cmd: "modern-rwe-guidance redact <paths...> --out ./redacted",
      desc: "Masks HIPAA 18 identifiers into typed tokens without altering source files.",
    },
    {
      name: "kri-report",
      cmd: "modern-rwe-guidance kri-report tracker.csv --format markdown",
      desc: "Computes site RAG, Risk Score, study QTL status, Weekly Intervention Queue, and Sponsor Brief.",
    },
    {
      name: "rgl-check",
      cmd: "modern-rwe-guidance rgl-check rgl-manifest.csv --expiry-warn-days 60",
      desc: "Audits site Essential Records against CDISC TMF Standard V1 and credential expirations.",
    },
    {
      name: "pv-triage",
      cmd: "modern-rwe-guidance pv-triage correspondence/ --format markdown",
      desc: "Screens correspondence for unlogged 24h SAE/ADR/pregnancy/device signals with PHI-redacted snippets.",
    },
    {
      name: "scaffold",
      cmd: "modern-rwe-guidance scaffold mvr --site SITE-101 --study RWE-2026",
      desc: "Generates ALCOA++ inspection-ready MVRs, FULs, CAPAs, Rescue Plans, and Study Workspaces.",
    },
  ];
  document.getElementById("automationCards").innerHTML = automations
    .map(
      (a) => `<div class="card">
        <h3>${esc(a.name)}</h3>
        <p>${esc(a.desc)}</p>
        <code>${esc(a.cmd)}</code>
      </div>`,
    )
    .join("");

  const templateSelect = document.getElementById("templateSelect");
  const templateViewer = document.getElementById("templateViewer");
  data.templates.forEach((t) => {
    const opt = document.createElement("option");
    opt.value = t.name;
    opt.textContent = `templates/${t.name}`;
    templateSelect.appendChild(opt);
  });
  function showTemplate() {
    const t = data.templates.find((x) => x.name === templateSelect.value) || data.templates[0];
    templateViewer.textContent = t ? t.content : "";
  }
  templateSelect.addEventListener("change", showTemplate);
  showTemplate();

  // 4. 2026 Standards & KRI Matrix
  const standardsWrap = document.getElementById("standardsWrap");
  const cdiscRows = (data.standards.cdiscTmf?.recordTypes || [])
    .map(
      (r) => `<tr>
        <td><code>${esc(r.code)}</code></td>
        <td>${esc(r.recordGroup)}</td>
        <td>${esc(r.recordType)}</td>
        <td><code>${esc(r.legacyDiaId)}</code></td>
        <td>${esc(r.applicableProfiles.join(", "))}</td>
      </tr>`,
    )
    .join("");

  const ctqRows = (data.standards.ichCtqCatalog?.ctqFactors || [])
    .map(
      (c) => `<tr>
        <td><code>${esc(c.id)}</code></td>
        <td>${esc(c.domain)}</td>
        <td>${esc(c.factor)}</td>
        <td>${esc(c.operationalControl)}</td>
        <td><code>${esc(c.guideId)}</code></td>
      </tr>`,
    )
    .join("");

  const hipaaRows = (data.standards.hipaaIdentifiers?.identifiers || [])
    .map(
      (h) => `<tr>
        <td>#${h.id}</td>
        <td>${esc(h.name)}</td>
        <td><code>${esc(h.token)}</code></td>
        <td>${esc(String(h.allowedInLds))}</td>
      </tr>`,
    )
    .join("");

  standardsWrap.innerHTML = `
    <h2>CDISC TMF Standard V1 to RWE Mapping</h2>
    <table><thead><tr><th>Code</th><th>Record Group</th><th>Record Type</th><th>Legacy DIA ID</th><th>Profiles</th></tr></thead><tbody>${cdiscRows}</tbody></table>
    <h2>ICH E6(R3) Annex 2 Critical-to-Quality (CtQ) Factors</h2>
    <table><thead><tr><th>ID</th><th>Domain</th><th>CtQ Factor</th><th>Operational Control</th><th>Guide</th></tr></thead><tbody>${ctqRows}</tbody></table>
    <h2>HIPAA 18 Safe Harbor Identifiers</h2>
    <table><thead><tr><th>#</th><th>Identifier</th><th>Redaction Token</th><th>Limited Data Set Allowed</th></tr></thead><tbody>${hipaaRows}</tbody></table>
  `;

  // 5. Eval Calibration Dashboard
  const evalWrap = document.getElementById("evalsWrap");
  const ev = data.evalResults;
  if (!ev || !ev.tasks) {
    evalWrap.innerHTML = "<p>Run <code>npm run eval:calibrate</code> and <code>npm run build:docs</code> to populate eval results.</p>";
  } else {
    evalWrap.innerHTML = `
      <div class="cards-grid" style="margin-bottom:1.25rem;">
        <div class="card"><h3>Tasks Calibrated</h3><strong>${ev.tasks.length} / 14</strong></div>
        <div class="card"><h3>Baseline Score</h3><strong style="color:var(--red)">${ev.summary.baselinePassCount}/${ev.summary.totalTasks} (${ev.summary.baselinePassRatePct}%)</strong></div>
        <div class="card"><h3>Golden Score</h3><strong style="color:var(--green)">${ev.summary.goldenPassCount}/${ev.summary.totalTasks} (${ev.summary.goldenPassRatePct}%)</strong></div>
      </div>
      <table>
        <thead><tr><th>Task ID</th><th>Category</th><th>Baseline</th><th>Golden</th></tr></thead>
        <tbody>
          ${ev.tasks
            .map(
              (t) => `<tr>
            <td><code>${esc(t.taskId)}</code></td>
            <td>${esc(t.category)}</td>
            <td><span class="badge badge-error">${t.baseline.passed ? "PASS" : "FAIL"} (${t.baseline.checksPassed}/${t.baseline.checksTotal})</span></td>
            <td><span class="badge badge-green">${t.golden.passed ? "PASS" : "FAIL"} (${t.golden.checksPassed}/${t.golden.checksTotal})</span></td>
          </tr>`,
            )
            .join("")}
        </tbody>
      </table>
    `;
  }
})();
