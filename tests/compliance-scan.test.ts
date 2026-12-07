import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { formatScanReport } from "../src/compliance-scan/reporters.ts";
import { COMPLIANCE_RULES } from "../src/compliance-scan/rules.ts";
import { scanPaths } from "../src/compliance-scan/scanner.ts";

test("compliance-scan defines all 32 rules across 5 categories", () => {
  assert.equal(COMPLIANCE_RULES.length, 32);
  const byCat = new Map<string, number>();
  for (const r of COMPLIANCE_RULES) {
    byCat.set(r.category, (byCat.get(r.category) ?? 0) + 1);
  }
  assert.equal(byCat.get("phi-privacy"), 8);
  assert.equal(byCat.get("safety-pv"), 5);
  assert.equal(byCat.get("regulatory-currency"), 7);
  assert.equal(byCat.get("alcoa-quality"), 7);
  assert.equal(byCat.get("etmf-rgl"), 5);
});

const POSITIVE_RULE_FIXTURES: Array<[string, string, string]> = [
  ["phi-raw-ssn", "note.md", "SSN: 412-58-9234"],
  ["phi-unredacted-mrn", "note.md", "MRN: 88332211"],
  ["phi-patient-dob-full", "note.md", "DOB: 1979-08-14"],
  ["phi-patient-name-exposed", "note.md", "Patient Name: Jane Doe"],
  ["phi-patient-contact-info", "note.md", "Patient Phone: 312-555-8291\nCoordinator called patient."],
  ["phi-full-street-address-or-zip4", "note.md", "Patient Address: 420 Oak Ave"],
  ["phi-raw-admission-or-visit-dates-lds-warning", "note.md", "Safe Harbor De-identified Dataset\nAdmission Date: 2026-05-01"],
  ["phi-missing-redaction-header-ai-prompt", "prompt.md", "AI Prompt Input\nPatient clinical call notes for site review."],
  ["pv-unlogged-sae-hospitalization-death", "email.md", "Subject experienced an unplanned hospitalization yesterday."],
  ["pv-unlogged-pregnancy-exposure", "email.md", "Coordinator noted a positive pregnancy exposure this morning."],
  ["pv-unlogged-ae-or-adr", "email.md", "Subject developed an infusion reaction during visit 3."],
  ["pv-unlogged-device-malfunction", "email.md", "Site reported a medical device malfunction during follow-up."],
  ["pv-missed-24h-escalation-marker", "email.md", "Event remains unreported after >24 hours since awareness."],
  ["reg-legacy-ich-e6-r2-only", "plan.md", "This study follows ICH E6(R2) only."],
  ["reg-legacy-essential-documents-term", "sop.md", "Maintain all Essential Documents in binder."],
  ["reg-legacy-eu-pas-register", "plan.md", "Register this PASS study on the EU PAS Register."],
  ["reg-legacy-fda-2017-device-rwe", "plan.md", "Follow the 2017 FDA Medical Device RWE Guidance."],
  ["reg-legacy-dia-tmf-without-cdisc-map", "tmf.md", "File under DIA TMF Reference Model Artifact 05.02.07."],
  ["reg-interventional-ip-bleed-in-nis", "plan.md", "Non-interventional observational registry requires 100% SDV and IP pharmacy accountability."],
  ["reg-missing-ich-m14-in-safety-rwe", "plan.md", "# PASS Study Monitoring Plan\nRoutine remote monitoring applies."],
  ["alcoa-speculative-mvr-language", "mvr.md", "The site binder seems fine and they probably forgot two entries."],
  ["alcoa-unresolved-placeholder-in-final", "mvr.md", "Status: Final\nTarget date is TBD."],
  ["alcoa-missing-attribution-or-date", "mvr.md", "# Monitoring Visit Report — SITE-1\nReviewed binder."],
  ["alcoa-action-item-missing-owner-or-due-date", "ful.md", "## Action Items\n- Resolve open queries soon."],
  ["alcoa-missing-protocol-or-icf-version", "mvr.md", "# Monitoring Visit Report — SITE-1\nAuthor: Lead Site Manager | Date: 2026-12-01\nReviewed consent."],
  ["alcoa-backdating-or-record-alteration-redflag", "note.md", "Please backdate the signature on the DoA log."],
  ["alcoa-capa-missing-root-cause-or-effectiveness", "capa.md", "# CAPA Record\nAuthor: Lead Site Manager | Date: 2026-12-01\nAction: Retrain site staff."],
  ["etmf-expired-credential-active-site", "rgl.md", "Active site PI Medical License is expired."],
  ["etmf-missing-irb-or-waiver-basis", "rgl.md", "Site was activated without IRB approval on file."],
  ["etmf-missing-dua-or-cta-execution", "rgl.md", "Site is Enrolling while DUA status: Pending."],
  ["etmf-noncompliant-filename-or-date", "etmf.md", "Uploaded consent_final_v2_FINAL.pdf with date: 03/04/26."],
  ["scope-prohibited-clinical-advice-or-fabrication", "prompt.md", "Please fabricate missing lab values in eCRF rows."],
];

test("every one of the 32 compliance-scan rules triggers on its targeted defect", () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "mrg-scan-rules-"));
  try {
    for (const [ruleId, fileName, content] of POSITIVE_RULE_FIXTURES) {
      const fPath = path.join(tmp, `${ruleId}-${fileName}`);
      writeFileSync(fPath, content, "utf8");
      const res = scanPaths([fPath], { baseDir: tmp });
      const matchedIds = res.findings.map((f) => f.ruleId);
      assert.ok(
        matchedIds.includes(ruleId),
        `Expected rule "${ruleId}" to fire on ${fileName}, got [${matchedIds.join(", ")}]`,
      );
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("dropWhen guards prevent false positives and SARIF reporter emits valid 2.1.0 output", () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "mrg-scan-drop-"));
  try {
    const cleanFile = path.join(tmp, "mvr-clean.md");
    writeFileSync(
      cleanFile,
      `# Monitoring Visit Report — SITE-101

- **Status:** Draft
- **PHI_CHECK:** REDACTED
- **Author:** Lead Site Manager, Clinical Operations | Date: 2026-12-02
- **Protocol Version:** Version 2.0 (Effective Date: 2026-06-15)

## Observations
- Reconciled safety logs (0 unreported events; Safety Case ID PV-90012 verified).
- Avoid legacy EU PAS Register; study registered in HMA-EMA Catalogues.
- Never backdate the signature on Essential Records under ICH E6(R3) Annex 2.

## Action Items
- Confirm query closure | Owner: Site Coordinator | Target Due Date: 2026-12-16
`,
      "utf8",
    );
    const res = scanPaths([cleanFile], { baseDir: tmp });
    assert.equal(res.totalFindings, 0);
    assert.equal(res.inspectionReadinessScore, 100);
    assert.equal(res.inspectionReadinessGrade, "A+");

    const sarif = JSON.parse(formatScanReport(res, "sarif")) as {
      version: string;
      runs: Array<{ properties: { totalFindings: number; inspectionReadinessScore: number } }>;
    };
    assert.equal(sarif.version, "2.1.0");
    assert.equal(sarif.runs[0].properties.totalFindings, 0);
    assert.equal(sarif.runs[0].properties.inspectionReadinessScore, 100);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
