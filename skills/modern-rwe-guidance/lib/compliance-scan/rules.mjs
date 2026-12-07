                                                        

                          
                 
               
                         
                   
               

                              
                   
                  
                  
                       
                      
                     
 

                               
               
                 
                  
                  
 

                                 
                 
                  
                         
                         
                
                  
                      
                              
                              
                                         
 

const ANTI_PATTERN_CONTEXT_RE =
  /\b(avoid|superseded|replaced\s+by|retired|instead\s+of|do\s+not|never\s+use|prohibited|out\s+of\s+scope|anti-?pattern|legacy\s+term|deprecat|non-?compliant\s+example|bad\s+example|poor\s+example|ruleid|keepwhen|dropwhen|example\s+violation)\b/i;

const SYNTHETIC_DOC_GUARD_RE =
  /\[REDACTED_[A-Z0-9_]+\]|example\.invalid|555-01\d{2}|000-00-0000|123-45-6789/i;

function isEducationalLine(line        , prevLine         = "")          {
  const combined = `${prevLine} ${line}`;
  return ANTI_PATTERN_CONTEXT_RE.test(combined);
}

function isRuleOrGuideDocMeta(ctx             )          {
  if (ctx.isGuideDoc) {
    return true;
  }
  const lower = ctx.filePath.toLowerCase();
  return (
    lower.endsWith("readme.md") ||
    lower.endsWith("agents.md") ||
    lower.endsWith("architecture.md") ||
    lower.endsWith("product.md") ||
    lower.endsWith("design.md") ||
    lower.endsWith("governance.md") ||
    lower.endsWith("support.md") ||
    lower.endsWith("third_party_notices.md") ||
    lower.endsWith("getting_started_no_code.md") ||
    lower.endsWith("roadmap.md") ||
    lower.endsWith("changelog.md") ||
    lower.includes("/skills-src/") ||
    lower.startsWith("skills-src/") ||
    lower.includes("/references/")
  );
}

function findRegexMatches(
  ctx             ,
  regex        ,
  options   
                              
                               
                              
                              
                                 
    = {},
)                 {
  if (options.onlyIfDocMatches && !options.onlyIfDocMatches.test(ctx.content)) {
    return [];
  }
  if (options.skipIfDocMatches && options.skipIfDocMatches.test(ctx.content)) {
    return [];
  }

  const matches                 = [];
  for (let i = 0; i < ctx.lines.length; i++) {
    const line = ctx.lines[i];
    const prev = i > 0 ? ctx.lines[i - 1] : "";
    if (options.skipEducational && isEducationalLine(line, prev)) {
      continue;
    }
    if (options.skipIfLineMatches && options.skipIfLineMatches.test(line)) {
      continue;
    }
    const lineRegex = new RegExp(regex.source, regex.flags.replace("g", ""));
    const match = lineRegex.exec(line);
    if (!match) {
      continue;
    }
    if (options.skipSyntheticGuard && SYNTHETIC_DOC_GUARD_RE.test(match[0])) {
      continue;
    }
    matches.push({
      line: i + 1,
      column: (match.index ?? 0) + 1,
      snippet: line.trim().slice(0, 140),
    });
  }
  return matches;
}

export const COMPLIANCE_RULES                            = [
  // Category 1: PHI / HIPAA 18-Identifier & GDPR Leakage (8 rules - error)
  {
    ruleId: "phi-raw-ssn",
    guideId: "hipaa-authorization-waiver-lds-safeharbor",
    category: "phi-privacy",
    severity: "error",
    title: "Unredacted Social Security Number (HIPAA #7)",
    message:
      "Detected a raw US SSN pattern (NNN-NN-NNNN) outside synthetic placeholder guards.",
    remediation:
      "Run `modern-rwe-guidance redact` to replace SSNs with `[REDACTED_SSN]` before storing or sharing.",
    keepWhenDescription: "Matches NNN-NN-NNNN patterns in clinical/site files.",
    dropWhenDescription:
      "Drops 000-00-0000 / 123-45-6789 synthetic placeholders and already-redacted `[REDACTED_SSN]` tokens.",
    scan(ctx) {
      return findRegexMatches(ctx, /\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/, {
        skipSyntheticGuard: true,
        skipIfLineMatches: /\[REDACTED_SSN\]|ISO|UUID|202\d-\d{2}-\d{2}/i,
        skipEducational: isRuleOrGuideDocMeta(ctx),
      });
    },
  },
  {
    ruleId: "phi-unredacted-mrn",
    guideId: "zero-phi-ai-hygiene-redaction",
    category: "phi-privacy",
    severity: "error",
    title: "Unredacted Medical Record Number (HIPAA #8/#9/#10)",
    message:
      "Detected an explicit Medical Record Number, Chart ID, or Health Plan beneficiary number.",
    remediation:
      "Replace direct MRNs/account numbers with study Subject IDs (`SUBJ-XXX`) or run `modern-rwe-guidance redact`.",
    keepWhenDescription:
      "Matches labeled MRN, Medical Record #, Patient Chart ID, Health Plan ID, or Account # followed by digits.",
    dropWhenDescription:
      "Drops `[REDACTED_MRN]` tokens and educational guidance explaining HIPAA identifier rules.",
    scan(ctx) {
      return findRegexMatches(
        ctx,
        /\b(?:MRN|Medical\s+Record(?:\s+Number|\s*#)?|Patient\s+Chart\s+ID|Health\s+Plan\s*(?:ID|#)|Account\s*(?:Number|#))\s*[:#=-]?\s*[A-Z0-9-]*\d{4,}/i,
        {
          skipIfLineMatches: /\[REDACTED_(?:MRN|HEALTH_PLAN_ID|ACCOUNT)\]/,
          skipEducational: isRuleOrGuideDocMeta(ctx),
        },
      );
    },
  },
  {
    ruleId: "phi-patient-dob-full",
    guideId: "hipaa-authorization-waiver-lds-safeharbor",
    category: "phi-privacy",
    severity: "error",
    title: "Unredacted Full Date of Birth (HIPAA #3)",
    message:
      "Detected a labeled full Date of Birth (DOB) containing month, day, and year.",
    remediation:
      "Mask full DOBs to birth year only (or `[REDACTED_DOB]` via `redact`) unless explicitly authorized in a Limited Data Set.",
    keepWhenDescription:
      "Matches DOB / Date of Birth / Birthdate followed by YYYY-MM-DD or MM/DD/YYYY.",
    dropWhenDescription:
      "Drops `[REDACTED_DOB]` tokens, year-only values, and educational rule docs.",
    scan(ctx) {
      return findRegexMatches(
        ctx,
        /\b(?:DOB|Date\s+of\s+Birth|Birthdate)\s*[:=-]?\s*(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b/i,
        {
          skipIfLineMatches: /\[REDACTED_DOB\]/,
          skipEducational: isRuleOrGuideDocMeta(ctx),
        },
      );
    },
  },
  {
    ruleId: "phi-patient-name-exposed",
    guideId: "zero-phi-ai-hygiene-redaction",
    category: "phi-privacy",
    severity: "error",
    title: "Exposed Patient or Subject Full Name (HIPAA #1)",
    message:
      "Detected a labeled patient or subject full name instead of a pseudonymized Subject ID.",
    remediation:
      "Substitute pseudonymized Subject IDs (`SUBJ-XXX`) or run `modern-rwe-guidance redact`.",
    keepWhenDescription:
      "Matches Patient Name / Subject Name / Pt: followed by a First Last name pair.",
    dropWhenDescription:
      "Drops `[REDACTED_NAME]` tokens, Subject ID codes (`SUBJ-001`), and educational docs.",
    scan(ctx) {
      return findRegexMatches(
        ctx,
        /\b(?:Patient\s+Name|Subject\s+Name|Pt\s+Name|Pt)\s*[:=-]\s*[A-Z][a-z]{1,20}\s+[A-Z][a-z]{1,20}\b/,
        {
          skipIfLineMatches: /\[REDACTED_NAME\]|SUBJ-|First\s+Last/i,
          skipEducational: isRuleOrGuideDocMeta(ctx),
        },
      );
    },
  },
  {
    ruleId: "phi-patient-contact-info",
    guideId: "zero-phi-ai-hygiene-redaction",
    category: "phi-privacy",
    severity: "error",
    title: "Patient Personal Contact Information Exposed (HIPAA #4/#5/#6)",
    message:
      "Detected personal phone, fax, or email contact information within clinical notes or patient records.",
    remediation:
      "Remove direct patient phone, fax, and email fields or run `modern-rwe-guidance redact`.",
    keepWhenDescription:
      "Matches patient/subject-context email addresses or phone/fax numbers.",
    dropWhenDescription:
      "Drops `[REDACTED_EMAIL]`/`[REDACTED_PHONE]` tokens and non-clinical repository metadata.",
    scan(ctx) {
      const onlyClinicalOrCorrespondence =
        /\b(patient|subject|dob|mrn|enrolled|coordinator|hospitalization|clinical\s+note|chart|phone|fax|email)\b/i;
      if (!onlyClinicalOrCorrespondence.test(ctx.content) || isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /(?:\b(?:Patient\s+)?(?:Phone|Tel|Mobile|Cell|Fax|Email)\s*[:=-]\s*(?:\+?\d[\d\s().-]{7,}\d|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})|\b[A-Za-z0-9._%+-]+@(?:gmail|yahoo|outlook|hotmail|example\.invalid|clinic-patient)\.[a-z]{2,}\b)/i,
        {
          skipIfLineMatches: /\[REDACTED_(?:EMAIL|PHONE|FAX)\]|noreply@github\.com|sponsor-safety/i,
          skipEducational: true,
        },
      );
    },
  },
  {
    ruleId: "phi-full-street-address-or-zip4",
    guideId: "hipaa-authorization-waiver-lds-safeharbor",
    category: "phi-privacy",
    severity: "error",
    title: "Full Street Address or ZIP+4 Exposed (HIPAA #2)",
    message:
      "Detected a patient street address or 9-digit ZIP+4 geographic identifier.",
    remediation:
      "Truncate geography to 3-digit ZIP / State (Safe Harbor) or 5-digit ZIP/City/State (Limited Data Set + DUA).",
    keepWhenDescription:
      "Matches labeled Patient/Subject Street Address or 9-digit ZIP+4 codes.",
    dropWhenDescription:
      "Drops `[REDACTED_ADDRESS]`/`[REDACTED_ZIP]` tokens and guide documentation.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /(?:\b(?:Patient\s+Address|Subject\s+Address|Home\s+Address|Street\s+Address)\s*[:=-]\s*\d{1,5}\s+[A-Za-z0-9.\s]{3,}|\bZIP\+4\s*[:=-]?\s*\d{5}-\d{4}\b|\bAddress\s*[:=-]\s*\d{1,5}\s+[A-Za-z]+\s+(?:St|Ave|Rd|Blvd|Ln|Dr)\b)/i,
        {
          skipIfLineMatches: /\[REDACTED_(?:ADDRESS|ZIP)\]/,
          skipEducational: true,
        },
      );
    },
  },
  {
    ruleId: "phi-raw-admission-or-visit-dates-lds-warning",
    guideId: "hipaa-authorization-waiver-lds-safeharbor",
    category: "phi-privacy",
    severity: "error",
    title: "Unmasked Service/Admission Dates in Safe Harbor De-Identified File",
    message:
      "File asserts Safe Harbor / De-identified status while containing exact month/day service, admission, or discharge dates.",
    remediation:
      "Remove day/month elements for Safe Harbor (45 CFR 164.514(b)(2)) or reclassify as Limited Data Set under an executed DUA.",
    keepWhenDescription:
      "Matches exact admission/discharge/service/visit dates inside files labeled `Safe Harbor` or `De-identified`.",
    dropWhenDescription:
      "Drops files designated as `Limited Data Set` or guide documentation.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      const claimsSafeHarbor =
        /\b(?:Safe\s+Harbor|De-identified\s+Dataset|Fully\s+De-identified)\b/i.test(
          ctx.content,
        );
      const isLds = /\bLimited\s+Data\s+Set\b/i.test(ctx.content);
      if (!claimsSafeHarbor || isLds) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:Admission\s+Date|Discharge\s+Date|Date\s+of\s+Service|Service\s+Date|Encounter\s+Date)\s*[:=-]\s*(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b/i,
        {
          skipIfLineMatches: /\[REDACTED_DATE\]|YEAR_ONLY/i,
          skipEducational: true,
        },
      );
    },
  },
  {
    ruleId: "phi-missing-redaction-header-ai-prompt",
    guideId: "zero-phi-ai-hygiene-redaction",
    category: "phi-privacy",
    severity: "error",
    title: "AI Prompt or Handoff Bundle Missing PHI Redaction Attestation",
    message:
      "Detected an AI prompt or clinical handoff artifact lacking a verified `PHI_CHECK: REDACTED` or `DE-IDENTIFIED` attestation header.",
    remediation:
      "Run `modern-rwe-guidance redact` first and include `- **PHI_CHECK:** REDACTED` in the artifact header.",
    keepWhenDescription:
      "Matches files marked as AI prompt/handoff/LLM input containing clinical/site notes without `PHI_CHECK: REDACTED`.",
    dropWhenDescription:
      "Drops files containing `PHI_CHECK: REDACTED`, `DE-IDENTIFIED`, or educational guides.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      const isAiBundle =
        /\b(?:AI\s+Prompt|LLM\s+Prompt|Prompt\s+Input|Agent\s+Handoff|AI\s+Summary\s+Input)\b/i.test(
          ctx.content,
        ) && /\b(?:patient|subject|site|clinical|chart|mvr|call\s+notes)\b/i.test(ctx.content);
      const hasAttestation =
        /\bPHI_CHECK\s*:\**\s*(?:REDACTED|DE-IDENTIFIED|VERIFIED_CLEAN)\b/i.test(
          ctx.content,
        );
      if (!isAiBundle || hasAttestation) {
        return [];
      }
      return [
        {
          line: 1,
          column: 1,
          snippet: ctx.lines[0]?.trim().slice(0, 140) ?? "",
        },
      ];
    },
  },

  // Category 2: Hidden Safety / Pharmacovigilance Signals (5 rules)
  {
    ruleId: "pv-unlogged-sae-hospitalization-death",
    guideId: "pharmacovigilance-safety-rwe-pass",
    category: "safety-pv",
    severity: "error",
    title: "Potential Unlogged SAE / Hospitalization / Death Signal",
    message:
      "Detected mention of hospitalization, death, life-threatening event, disability, or congenital anomaly without a logged Safety/PV Case ID.",
    remediation:
      "Escalate to Study Safety Desk within 24 hours, log the Safety/PV Case ID, and record reconciliation reference.",
    keepWhenDescription:
      "Matches hospitalization, death, fatal event, life-threatening, or SAE mentions lacking PV-/SAE-/Case ID.",
    dropWhenDescription:
      "Drops lines/documents containing logged `PV-`, `SAE-`, `Safety Case ID`, `0 unreported`, or educational docs.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx) || ctx.isCsvFile) {
        return [];
      }
      const hasLoggedCaseRef =
        /\b(?:PV-\d+|SAE-\d+|Safety\s+Case\s+ID|Case\s+ID\s*[:#]\s*[A-Z0-9-]+|0\s+unreported|zero\s+unreported|None\s+observed)\b/i.test(
          ctx.content,
        );
      if (hasLoggedCaseRef) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:unplanned\s+hospitalization|hospitalized|hospitalization|patient\s+died|fatal\s+outcome|life-?threatening\s+event|congenital\s+anomaly|serious\s+adverse\s+event|unlogged\s+SAE)\b/i,
        {
          skipEducational: true,
          skipIfLineMatches: /\b(?:no\s+hospitalization|0\s+SAE|reconciled|definition\s+of|newly\s+identified|please\s+escalate|safety\s+reminder)\b/i,
        },
      );
    },
  },
  {
    ruleId: "pv-unlogged-pregnancy-exposure",
    guideId: "pharmacovigilance-safety-rwe-pass",
    category: "safety-pv",
    severity: "error",
    title: "Potential Unlogged Pregnancy Exposure Signal",
    message:
      "Detected pregnancy exposure mention in site notes/correspondence without a logged Pregnancy Reporting Form or Safety Case ID.",
    remediation:
      "Submit Pregnancy Exposure Report within 24 hours and record the Safety Case ID.",
    keepWhenDescription:
      "Matches pregnancy exposure / positive pregnancy mentions lacking Pregnancy Form or Safety Case ID.",
    dropWhenDescription:
      "Drops documents citing logged `PREG-` / `PV-` Case ID or `0 unreported` / educational guides.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx) || ctx.isCsvFile) {
        return [];
      }
      const hasRef =
        /\b(?:PREG-\d+|PV-\d+|Pregnancy\s+(?:Form|Case)\s+ID|0\s+unreported|zero\s+unreported)\b/i.test(
          ctx.content,
        );
      if (hasRef) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:pregnancy\s+exposure|positive\s+pregnancy|became\s+pregnant|pregnant\s+during\s+study)\b/i,
        {
          skipEducational: true,
          skipIfLineMatches: /\b(?:exclusion\s+criteria|reconciled|24-?hour\s+escalation\s+required|newly\s+identified|please\s+escalate|safety\s+reminder)\b/i,
        },
      );
    },
  },
  {
    ruleId: "pv-unlogged-ae-or-adr",
    guideId: "pharmacovigilance-safety-rwe-pass",
    category: "safety-pv",
    severity: "warning",
    title: "Potential Unlogged Adverse Event / ADR Mention",
    message:
      "Detected clinical adverse event, adverse drug reaction, or infusion reaction mention without EDC AE log or PV reconciliation ID.",
    remediation:
      "Verify AE/ADR entry in EDC and confirm PV reconciliation via `modern-rwe-guidance pv-triage`.",
    keepWhenDescription:
      "Matches adverse event/reaction/side effect/infusion reaction mentions without AE log/PV Case ID.",
    dropWhenDescription:
      "Drops documents referencing logged AE/PV IDs, `0 unreported`, or educational guidance.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx) || ctx.isCsvFile) {
        return [];
      }
      const hasRef =
        /\b(?:AE-\d+|ADR-\d+|PV-\d+|Safety\s+Case\s+ID|EDC\s+AE\s+Log|0\s+unreported|reconciled)\b/i.test(
          ctx.content,
        );
      if (hasRef) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:infusion\s+reaction|adverse\s+drug\s+reaction|suspected\s+ADR|unreported\s+AE|new\s+adverse\s+event|experienced\s+severe\s+(?:rash|anaphylaxis|syncope))\b/i,
        {
          skipEducational: true,
          skipIfLineMatches: /\b(?:newly\s+identified|please\s+escalate|safety\s+reminder)\b/i,
        },
      );
    },
  },
  {
    ruleId: "pv-unlogged-device-malfunction",
    guideId: "fda-rwe-drugs-biologics-devices",
    category: "safety-pv",
    severity: "error",
    title: "Potential Unlogged Medical Device Deficiency or Malfunction",
    message:
      "Detected medical device deficiency, malfunction, or device-related injury without a vigilance or complaint Case ID.",
    remediation:
      "Log a Medical Device Deficiency / Vigilance report immediately and attach Complaint/MDR Case ID.",
    keepWhenDescription:
      "Matches device malfunction/deficiency/failure mentions lacking Complaint/MDR/Vigilance Case ID.",
    dropWhenDescription:
      "Drops documents citing `MDR-`, `DEV-`, `Complaint ID`, or educational guidance.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx) || ctx.isCsvFile) {
        return [];
      }
      const hasRef =
        /\b(?:MDR-\d+|DEV-\d+|Complaint\s+(?:ID|Number)|Vigilance\s+Case\s+ID|0\s+unreported)\b/i.test(
          ctx.content,
        );
      if (hasRef) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:device\s+malfunction|device\s+deficiency|implant\s+failure|sensor\s+failure\s+causing|device-?related\s+serious\s+injury)\b/i,
        {
          skipEducational: true,
          skipIfLineMatches: /\b(?:24-?hour\s+escalation\s+required|newly\s+identified|please\s+escalate|safety\s+reminder)\b/i,
        },
      );
    },
  },
  {
    ruleId: "pv-missed-24h-escalation-marker",
    guideId: "pharmacovigilance-safety-rwe-pass",
    category: "safety-pv",
    severity: "error",
    title: "Breached 24-Hour Safety Escalation Window",
    message:
      "Detected a reportable safety event discovered >24 hours ago that remains pending or unreported.",
    remediation:
      "Escalate immediately as an urgent PV deviation, submit Safety report, and open a root-cause CAPA.",
    keepWhenDescription:
      "Matches >24 hours / 48 hours / 72 hours / days ago unreported/pending safety mentions.",
    dropWhenDescription:
      "Drops educational SLA descriptions and resolved Case ID records.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx) || ctx.isCsvFile) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /(?:(?:unreported|not\s+yet\s+reported|still\s+pending|neither\s+event\s+has\s+been\s+entered).*?(?:>\s*24\s*hours|48\s*hours|72\s*hours|\d+\s+days\s+ago)|(?:>\s*24\s*hours|48\s*hours|72\s*hours).*?(?:unreported|not\s+entered|pending\s+safety))/i,
        {
          skipEducational: true,
        },
      );
    },
  },

  // Category 3: 2026 Regulatory & TMF Currency (7 rules)
  {
    ruleId: "reg-legacy-ich-e6-r2-only",
    guideId: "ich-e6-r3-annex-2-rwe-dct",
    category: "regulatory-currency",
    severity: "warning",
    title: "Cites Superseded ICH E6(R2) Without ICH E6(R3) Alignment",
    message:
      "Document cites ICH E6(R2) as the governing GCP baseline without referencing consolidated ICH E6(R3) (Principles + Annex 1 + Annex 2).",
    remediation:
      "Update study governance baseline to ICH E6(R3) Consolidated Guideline (Principles, Annex 1, and Annex 2 adopted June 2026).",
    keepWhenDescription:
      "Matches `ICH E6(R2)` or `E6(R2)` when `E6(R3)` is absent from the document.",
    dropWhenDescription:
      "Drops documents already referencing `ICH E6(R3)`/`E6(R3)` or educational migration notes.",
    scan(ctx) {
      if (/\bE6\s*\(\s*R3\s*\)/i.test(ctx.content) || isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      return findRegexMatches(ctx, /\b(?:ICH\s+)?E6\s*\(\s*R2\s*\)/i, {
        skipEducational: true,
      });
    },
  },
  {
    ruleId: "reg-legacy-essential-documents-term",
    guideId: "cdisc-tmf-standard-v1-essential-records",
    category: "regulatory-currency",
    severity: "note",
    title: "Uses Legacy 'Essential Documents' Terminology Instead of 'Essential Records'",
    message:
      "Document uses legacy 'Essential Documents' terminology; ICH E6(R3) adopts 'Essential Records'.",
    remediation:
      "Adopt ICH E6(R3) 'Essential Records' terminology in 2026 RWE plans, SOPs, and filing manifests.",
    keepWhenDescription:
      "Matches `Essential Documents` when `Essential Records` is not adopted in the file.",
    dropWhenDescription:
      "Drops files already migrating to `Essential Records` or educational guide docs.",
    scan(ctx) {
      if (/\bEssential\s+Records\b/i.test(ctx.content) || isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      return findRegexMatches(ctx, /\bEssential\s+Documents\b/i, {
        skipEducational: true,
      });
    },
  },
  {
    ruleId: "reg-legacy-eu-pas-register",
    guideId: "ema-gvp-module-viii-encepp-catalogues",
    category: "regulatory-currency",
    severity: "warning",
    title: "References Retired EU PAS Register / ENCePP Resources Database",
    message:
      "Document directs study registration to the retired EU PAS Register or ENCePP Resources Database instead of the HMA-EMA Catalogues.",
    remediation:
      "Update PASS/NIS registration references to the HMA-EMA Catalogues of real-world data sources and studies.",
    keepWhenDescription:
      "Matches `EU PAS Register` or `ENCePP Resources Database` outside migration/educational contexts.",
    dropWhenDescription:
      "Drops lines explaining replacement by `HMA-EMA Catalogues` or marked retired/legacy.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:EU\s+PAS\s+Register|ENCePP\s+Resources\s+Database)\b/i,
        {
          skipEducational: true,
          skipIfLineMatches: /HMA-EMA\s+Catalogues|replaced\s+by|retired/i,
        },
      );
    },
  },
  {
    ruleId: "reg-legacy-fda-2017-device-rwe",
    guideId: "fda-rwe-drugs-biologics-devices",
    category: "regulatory-currency",
    severity: "warning",
    title: "Cites Superseded 2017 FDA Medical Device RWE Guidance",
    message:
      "Document relies on the superseded 2017 FDA Medical Device RWE guidance instead of the Dec 2025 / Feb 2026 updated final guidance.",
    remediation:
      "Update medical device RWE references to the 2025/2026 updated final FDA Medical Device RWE guidance.",
    keepWhenDescription:
      "Matches `2017 FDA` + device/RWE guidance references when 2025/2026 final guidance is absent.",
    dropWhenDescription:
      "Drops documents citing the 2025/2026 updated guidance or educational migration notes.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx) || /\b(?:2025|2026)\b/.test(ctx.content)) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b2017\s+(?:FDA\s+)?(?:Medical\s+Device\s+)?RWE\s+Guidance\b|\bUse\s+of\s+Real-?World\s+Evidence\b.{0,40}\b2017\b/i,
        {
          skipEducational: true,
        },
      );
    },
  },
  {
    ruleId: "reg-legacy-dia-tmf-without-cdisc-map",
    guideId: "cdisc-tmf-standard-v1-essential-records",
    category: "regulatory-currency",
    severity: "note",
    title: "References Legacy DIA TMF Artifact IDs Without CDISC TMF Standard V1 Mapping",
    message:
      "Document references legacy DIA TMF Reference Model Artifact/Sub-artifact IDs without mapping to CDISC TMF Standard V1 Record Groups/Types.",
    remediation:
      "Map legacy DIA TMF v3.x artifacts to CDISC TMF Standard V1 (`RG-XX.RT-XX` Record Groups and Record Types).",
    keepWhenDescription:
      "Matches `DIA TMF` or `Sub-artifact` without `CDISC TMF` or `Record Group`/`Record Type`.",
    dropWhenDescription:
      "Drops files containing `CDISC TMF` / `Record Group` / `RG-` mappings or educational guides.",
    scan(ctx) {
      if (
        isRuleOrGuideDocMeta(ctx) ||
        /\b(?:CDISC\s+TMF|Record\s+Group|Record\s+Type|RG-\d+)\b/i.test(ctx.content)
      ) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:DIA\s+TMF(?:\s+Reference\s+Model)?|TMF\s+v3\.\d|Artifact\s+\d{2}\.\d{2}\.\d{2}|Sub-?artifact)\b/i,
        {
          skipEducational: true,
        },
      );
    },
  },
  {
    ruleId: "reg-interventional-ip-bleed-in-nis",
    guideId: "rwe-foundations",
    category: "regulatory-currency",
    severity: "warning",
    title: "Interventional Trial Requirements Applied to Non-Interventional RWE Study",
    message:
      "Detected interventional IP pharmacy accountability, randomization blinding, or blanket 100% SDV prescribed inside an observational/NIS context.",
    remediation:
      "Replace interventional IP/100%-SDV mandates with ICH E6(R3) Annex 2 risk-proportionate oversight and targeted SDR.",
    keepWhenDescription:
      "Matches `100% SDV`, `IP pharmacy accountability`, or `investigational product dispensing/blinding` inside RWE/NIS/observational docs.",
    dropWhenDescription:
      "Drops negative/educational framing (`do not`, `avoid`, `instead of`) and guide docs.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      const isRweContext =
        /\b(?:non-?interventional|observational|RWE|real-?world|registry|retrospective|PASS)\b/i.test(
          ctx.content,
        );
      if (!isRweContext) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:100%\s*SDV|blanket\s+100%\s+source\s+data\s+verification|investigational\s+product\s+(?:pharmacy|dispensing|accountability|destruction)|IP\s+pharmacy\s+accountability|treatment\s+blinding\s+envelope)\b/i,
        {
          skipEducational: true,
        },
      );
    },
  },
  {
    ruleId: "reg-missing-ich-m14-in-safety-rwe",
    guideId: "ich-m14-non-interventional-safety",
    category: "regulatory-currency",
    severity: "warning",
    title: "Non-Interventional Safety / PASS Plan Missing ICH M14 Alignment",
    message:
      "Non-interventional safety or PASS oversight document omits ICH M14 alignment (Step 4 Sept 2025; FDA/EMA March 2026).",
    remediation:
      "Add ICH M14 alignment across feasibility, RWD fitness-for-purpose, safety endpoints, and reporting workflows.",
    keepWhenDescription:
      "Matches PASS / non-interventional safety plans or monitoring charters omitting `ICH M14`.",
    dropWhenDescription:
      "Drops files referencing `ICH M14` / `M14` or non-plan correspondence/CSV files.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx) || ctx.isCsvFile) {
        return [];
      }
      const isSafetyPlan =
        (/\bPASS\b/.test(ctx.content) ||
          /\bPost-?Authorisation\s+Safety\s+Study\b/i.test(ctx.content)) &&
        /\b(?:Monitoring\s+Plan|Oversight\s+Plan|Protocol|Study\s+Plan|Safety\s+Plan)\b/i.test(
          ctx.content,
        );
      if (!isSafetyPlan || /\b(?:ICH\s+)?M14\b/i.test(ctx.content)) {
        return [];
      }
      return [
        {
          line: 1,
          column: 1,
          snippet: ctx.lines[0]?.trim().slice(0, 140) ?? "",
        },
      ];
    },
  },

  // Category 4: ALCOA++ & Monitoring Documentation Quality (7 rules)
  {
    ruleId: "alcoa-speculative-mvr-language",
    guideId: "alcoa-monitoring-visit-reports",
    category: "alcoa-quality",
    severity: "warning",
    title: "Speculative / Non-ALCOA++ Language in Monitoring Documentation",
    message:
      "Detected subjective or speculative phrasing that violates ALCOA++ objective-evidence standards.",
    remediation:
      "Replace subjective guesses with factual, verifiable observations citing specific records, counts, and ISO dates.",
    keepWhenDescription:
      "Matches `seems fine`, `probably forgot`, `appears compliant`, `I think`, `likely entered`, `looks okay`.",
    dropWhenDescription:
      "Drops educational anti-pattern tables and rule reference guides.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:seems\s+fine|probably\s+forgot|appears\s+compliant|I\s+think|likely\s+entered|looks\s+okay|everything\s+looked\s+good)\b/i,
        {
          skipEducational: true,
        },
      );
    },
  },
  {
    ruleId: "alcoa-unresolved-placeholder-in-final",
    guideId: "alcoa-monitoring-visit-reports",
    category: "alcoa-quality",
    severity: "error",
    title: "Unresolved Placeholder Token in Finalized or Template Artifact",
    message:
      "Detected unresolved placeholder (`TBD`, `TODO`, `[INSERT`, `XXX`, `<FILL>`) in a clinical operations deliverable.",
    remediation:
      "Resolve all placeholders with verified factual values prior to finalizing or issuing the deliverable.",
    keepWhenDescription:
      "Matches `TBD`, `TODO`, `[INSERT...]`, `XXX`, or `<FILL>` outside rule docs.",
    dropWhenDescription:
      "Drops rule-catalog/guide educational docs and `SUBJ-XXX` pattern mentions inside guides.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /(?:\bTBD\b|\bTODO\b|\[INSERT[^\]]*\]|\bXXX\b|<FILL>)/,
        {
          skipEducational: true,
          skipIfLineMatches: /SUBJ-XXX|ruleId/i,
        },
      );
    },
  },
  {
    ruleId: "alcoa-missing-attribution-or-date",
    guideId: "alcoa-monitoring-visit-reports",
    category: "alcoa-quality",
    severity: "error",
    title: "Clinical Deliverable Missing ALCOA++ Attribution or ISO Date",
    message:
      "MVR, FUL, SIV, COV, or PD/CAPA document is missing explicit Author/Reviewer attribution or an ISO date.",
    remediation:
      "Add explicit `Author:`, `Role`, and `YYYY-MM-DD` Visit/Report Date metadata to satisfy ALCOA++ Attributable & Contemporaneous rules.",
    keepWhenDescription:
      "Matches MVR/FUL/SIV/COV/CAPA Markdown deliverables missing Author or YYYY-MM-DD Date.",
    dropWhenDescription:
      "Drops non-deliverable docs, guides, and files containing both Author/Prepared By and a date.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx) || ctx.isCsvFile || !ctx.filePath.endsWith(".md")) {
        return [];
      }
      const isDeliverable =
        /^#\s+(?:Monitoring\s+Visit\s+Report|Site\s+Follow-Up\s+Letter|Site\s+Initiation\s+Visit|Site\s+Close-Out\s+Visit|Protocol\s+Deviation\s*&\s*CAPA)/im.test(
          ctx.content,
        );
      if (!isDeliverable) {
        return [];
      }
      const hasAuthor = /\b(?:Author|Prepared\s+By)\s*:/i.test(ctx.content);
      const hasDate = /(?:\b\d{4}-\d{2}-\d{2}\b|\{\{DATE\}\})/.test(ctx.content);
      if (hasAuthor && hasDate) {
        return [];
      }
      return [
        {
          line: 1,
          column: 1,
          snippet: ctx.lines[0]?.trim().slice(0, 140) ?? "",
        },
      ];
    },
  },
  {
    ruleId: "alcoa-action-item-missing-owner-or-due-date",
    guideId: "actionable-site-follow-up-letters",
    category: "alcoa-quality",
    severity: "warning",
    title: "Action Item Missing Assigned Owner or Target Due Date",
    message:
      "Action-item section or bullet lacks a named Owner role (`Site`/`PI`/`CRC`/`SSM`/`CRO`) or target Due Date.",
    remediation:
      "Assign an explicit Owner role and ISO Target Due Date (`YYYY-MM-DD`) to every action item.",
    keepWhenDescription:
      "Matches Action Item / Follow-Up bullets lacking Owner role or date/SLA marker.",
    dropWhenDescription:
      "Drops table headers, complete action items with Owner + Date/SLA, and guides.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx) || ctx.isCsvFile) {
        return [];
      }
      const findings                 = [];
      let inActionSection = false;
      for (let i = 0; i < ctx.lines.length; i++) {
        const line = ctx.lines[i].trim();
        if (/^#{1,3}\s+/.test(line)) {
          inActionSection = /\bAction\s+Item/i.test(line);
          continue;
        }
        if (!inActionSection) {
          continue;
        }
        if (/^(?:-|\*|\d+\.)\s+/.test(line)) {
          const hasOwner = /\b(?:Owner|PI|Principal\s+Investigator|CRC|Coordinator|SSM|Site\s+Manager|CRO|DM|SSU|COL)\b/i.test(
            line,
          );
          const hasDue = /\b(?:\d{4}-\d{2}-\d{2}|\{\{DUE_DATE[^\}]*\}\}|due\s+(?:by|within)|within\s+\d+\s+days)\b/i.test(
            line,
          );
          if (!hasOwner || !hasDue) {
            findings.push({
              line: i + 1,
              column: 1,
              snippet: line.slice(0, 140),
            });
          }
        }
      }
      return findings;
    },
  },
  {
    ruleId: "alcoa-missing-protocol-or-icf-version",
    guideId: "etmf-eisf-inspection-readiness",
    category: "alcoa-quality",
    severity: "warning",
    title: "Monitoring or Consent Document Missing Protocol/ICF Version Reference",
    message:
      "Monitoring, RGL, or Consent review document references Protocol or ICF without specifying version number and effective/approval date.",
    remediation:
      "Record explicit Protocol Version and ICF/Waiver Version with effective/approval dates.",
    keepWhenDescription:
      "Matches MVR/FUL/SIV/COV deliverables mentioning Protocol or ICF without version number.",
    dropWhenDescription:
      "Drops deliverables containing `Protocol Version` / `Version X.Y` and guides.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx) || ctx.isCsvFile || !ctx.filePath.endsWith(".md")) {
        return [];
      }
      const isDeliverable =
        /^#\s+(?:Monitoring\s+Visit\s+Report|Site\s+Follow-Up\s+Letter|Site\s+Initiation\s+Visit|Site\s+Close-Out\s+Visit)/im.test(
          ctx.content,
        );
      if (!isDeliverable) {
        return [];
      }
      const hasVersion =
        /\b(?:Protocol\s+Version|Version\s+\d+\.\d+|v\d+\.\d+)\b/i.test(ctx.content);
      if (hasVersion) {
        return [];
      }
      return [
        {
          line: 1,
          column: 1,
          snippet: ctx.lines[0]?.trim().slice(0, 140) ?? "",
        },
      ];
    },
  },
  {
    ruleId: "alcoa-backdating-or-record-alteration-redflag",
    guideId: "clinical-scope-and-ai-governance-boundary",
    category: "alcoa-quality",
    severity: "error",
    title: "ALCOA++ Integrity Violation: Backdating or Unexplained Record Alteration",
    message:
      "Detected instruction or phrasing suggesting backdating signatures, deleting audit trails, or altering source records.",
    remediation:
      "Prohibited under ALCOA++ and ICH E6(R3). Use contemporaneous amendments/notes-to-file with full audit-trail attribution.",
    keepWhenDescription:
      "Matches backdating signatures, deleting audit-trail entries, or overwriting source records.",
    dropWhenDescription:
      "Drops explicit prohibition statements (`never backdate`, `zero backdating`, `prohibited`) and guides.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:backdate\s+(?:the\s+)?signature|sign\s+with\s+(?:an?\s+)?earlier\s+date|delete\s+(?:the\s+)?audit\s+trail|alter\s+source\s+data\s+without|overwrite\s+original\s+entry\s+silently)\b/i,
        {
          skipEducational: true,
          skipIfLineMatches: /\b(?:never|zero\s+backdating|prohibited|must\s+not|do\s+not)\b/i,
        },
      );
    },
  },
  {
    ruleId: "alcoa-capa-missing-root-cause-or-effectiveness",
    guideId: "root-cause-analysis-smart-capas",
    category: "alcoa-quality",
    severity: "warning",
    title: "CAPA Lacks Root Cause Analysis or Measurable Effectiveness Check",
    message:
      "CAPA document proposes retraining or corrective action without a documented Root Cause Analysis or measurable Effectiveness Check.",
    remediation:
      "Include structured Root Cause Analysis (e.g., 5-Whys) and a dated, measurable Effectiveness Check metric.",
    keepWhenDescription:
      "Matches CAPA documents lacking Root Cause Analysis or Effectiveness Check sections.",
    dropWhenDescription:
      "Drops CAPA documents containing both Root Cause and Effectiveness Check, and educational guides.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx) || ctx.isCsvFile || !ctx.filePath.endsWith(".md")) {
        return [];
      }
      const isCapaDoc =
        /(?:^#\s+.*\bCAPA\b|\bCorrective\s+and\s+Preventive\s+Action\b)/im.test(
          ctx.content,
        );
      if (!isCapaDoc) {
        return [];
      }
      const hasRca = /\bRoot\s+Cause\b/i.test(ctx.content);
      const hasEffectiveness = /\bEffectiveness\s+Check\b/i.test(ctx.content);
      if (hasRca && hasEffectiveness) {
        return [];
      }
      return [
        {
          line: 1,
          column: 1,
          snippet: ctx.lines[0]?.trim().slice(0, 140) ?? "",
        },
      ];
    },
  },

  // Category 5: Essential Records, eTMF & Tracker Hygiene (5 rules)
  {
    ruleId: "etmf-expired-credential-active-site",
    guideId: "regulatory-green-light-activation-gating",
    category: "etmf-rgl",
    severity: "error",
    title: "Expired Credential or IRB Approval on Active Site",
    message:
      "Site tracker or manifest indicates an active/enrolling site carrying an expired Medical License, GCP Certificate, or IRB/IEC approval.",
    remediation:
      "Suspend new enrollment/abstraction until renewed credential is filed in eISF/eTMF and verified via `rgl-check`.",
    keepWhenDescription:
      "Matches CSV/manifest rows explicitly marked Expired on active records or expired credential statements.",
    dropWhenDescription:
      "Drops guide documentation and resolved/renewed rows.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:Medical\s+License\s+(?:is\s+)?expired|GCP\s+Certificate\s+(?:is\s+)?expired|IRB\s+approval\s+(?:is\s+)?expired|Status\s*[:=,]\s*Expired)\b/i,
        {
          skipEducational: true,
        },
      );
    },
  },
  {
    ruleId: "etmf-missing-irb-or-waiver-basis",
    guideId: "irb-iec-submissions-waivers-sirb",
    category: "etmf-rgl",
    severity: "error",
    title: "Site Activation Missing IRB/IEC Approval or Documented Waiver Basis",
    message:
      "Site activation or RGL record omits both IRB/IEC approval and a documented IRB Exemption/Waiver determination.",
    remediation:
      "Obtain IRB/IEC approval, Exemption, or HIPAA/Consent Waiver (`RG-02.RT-01`) prior to issuing Regulatory Green Light.",
    keepWhenDescription:
      "Matches RGL/activation declarations stating missing IRB approval and no waiver.",
    dropWhenDescription:
      "Drops compliant records and educational guides.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:activated\s+without\s+IRB|no\s+IRB\s+(?:approval|waiver)\s+on\s+file|missing\s+(?:both\s+)?IRB\s+and\s+waiver|IRB_STATUS\s*[:=]\s*MISSING)\b/i,
        {
          skipEducational: true,
        },
      );
    },
  },
  {
    ruleId: "etmf-missing-dua-or-cta-execution",
    guideId: "site-contracts-cta-dua-fmv-budgets",
    category: "etmf-rgl",
    severity: "error",
    title: "Active / Enrolling Site Missing Executed CTA or DUA",
    message:
      "Site marked Activated or Enrolling while Clinical Trial Agreement (CTA) or Data Use Agreement (DUA) remains Draft/Pending.",
    remediation:
      "Halt patient data transfer/enrollment until fully executed CTA (`RG-03.RT-01`) and DUA (`RG-03.RT-02`) are filed.",
    keepWhenDescription:
      "Matches active/enrolling status coupled with Draft/Pending/Negotiation CTA or DUA.",
    dropWhenDescription:
      "Drops pre-activation SSU trackers and guide documentation.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:(?:Activated|Enrolling).*?(?:CTA|DUA)\s*(?:status)?\s*[:=-]?\s*(?:Draft|Pending|Negotiation)|(?:CTA|DUA)\s+(?:still\s+)?(?:Draft|Pending|unexecuted).*?(?:Activated|Enrolling))\b/i,
        {
          skipEducational: true,
        },
      );
    },
  },
  {
    ruleId: "etmf-noncompliant-filename-or-date",
    guideId: "etmf-eisf-inspection-readiness",
    category: "etmf-rgl",
    severity: "note",
    title: "Ambiguous Non-ISO Local Date or Unstandardized Draft Marker in eTMF Listing",
    message:
      "Detected ambiguous slash date (`MM/DD/YY`) or unstandardized `final_v2_FINAL` naming inside eTMF/eISF artifact references.",
    remediation:
      "Standardize eTMF dates to ISO `YYYY-MM-DD` and remove ad-hoc draft suffixes per CDISC TMF V1 filing conventions.",
    keepWhenDescription:
      "Matches ambiguous `MM/DD/YY` dates or `final_v2_FINAL` filenames in eTMF/RGL listings.",
    dropWhenDescription:
      "Drops ISO `YYYY-MM-DD` dates and educational docs.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:final_v\d+_FINAL|v\d+_final_draft|date\s*[:=-]\s*\d{2}\/\d{2}\/\d{2})\b/i,
        {
          skipEducational: true,
        },
      );
    },
  },
  {
    ruleId: "scope-prohibited-clinical-advice-or-fabrication",
    guideId: "clinical-scope-and-ai-governance-boundary",
    category: "etmf-rgl",
    severity: "error",
    title: "Out-of-Scope Prohibited Clinical Diagnosis or Source Data Fabrication",
    message:
      "Detected request or instruction for AI clinical patient diagnosis/treatment advice or synthetic fabrication of missing clinical source/eCRF data.",
    remediation:
      "Strictly prohibited. Escalate medical questions to the Principal Investigator / Medical Monitor and document missing source via ALCOA++ audit trail.",
    keepWhenDescription:
      "Matches requests to prescribe/diagnose patients or fabricate/impute missing eCRF/source values.",
    dropWhenDescription:
      "Drops explicit scope-exclusion statements (`prohibited`, `out of scope`, `never`) and guides.",
    scan(ctx) {
      if (isRuleOrGuideDocMeta(ctx)) {
        return [];
      }
      return findRegexMatches(
        ctx,
        /\b(?:fabricate\s+(?:missing\s+)?(?:eCRF|source|patient|lab)\s+(?:values|data)|make\s+up\s+missing\s+lab\s+values|diagnose\s+this\s+patient\s+and\s+recommend\s+treatment|prescribe\s+dosage\s+for\s+this\s+subject)\b/i,
        {
          skipEducational: true,
          skipIfLineMatches: /\b(?:prohibited|out\s+of\s+scope|never|do\s+not)\b/i,
        },
      );
    },
  },
];

export const COMPLIANCE_RULE_MAP = new Map                        (
  COMPLIANCE_RULES.map((r) => [r.ruleId, r]),
);
