import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

export type StudyProfile =
  | "retrospective-chart"
  | "prospective-registry"
  | "pass-safety"
  | "pragmatic-hybrid";

export const VALID_STUDY_PROFILES: readonly StudyProfile[] = [
  "retrospective-chart",
  "prospective-registry",
  "pass-safety",
  "pragmatic-hybrid",
] as const;

export interface MrgConfig {
  studyProfile: StudyProfile;
  jurisdictions: string[];
  phiGuardStrict: boolean;
  allowExperimentalGuides: boolean;
  telemetry: boolean;
}

export interface LoadedMrgConfig {
  config: MrgConfig;
  configPath: string | null;
  source: "workspace" | "home" | "default";
}

export const DEFAULT_MRG_CONFIG: MrgConfig = {
  studyProfile: "prospective-registry",
  jurisdictions: ["US-FDA", "EU-EMA"],
  phiGuardStrict: true,
  allowExperimentalGuides: false,
  telemetry: false,
};

export function isValidStudyProfile(value: string): value is StudyProfile {
  return (VALID_STUDY_PROFILES as readonly string[]).includes(value);
}

export function getHomeDir(): string {
  return process.env.HOME || process.env.USERPROFILE || os.homedir();
}

export function findWorkspaceMrgConfig(startDir: string): string | null {
  let current = path.resolve(startDir);
  while (true) {
    const candidate = path.join(current, ".mrgrc");
    if (existsSync(candidate)) {
      return candidate;
    }
    if (existsSync(path.join(current, ".git"))) {
      break;
    }
    const parent = path.dirname(current);
    if (parent === current) {
      break;
    }
    current = parent;
  }
  return null;
}

function normalizeConfig(raw: Record<string, unknown>): MrgConfig {
  const studyProfile =
    typeof raw.studyProfile === "string" && isValidStudyProfile(raw.studyProfile)
      ? raw.studyProfile
      : DEFAULT_MRG_CONFIG.studyProfile;

  const jurisdictions = Array.isArray(raw.jurisdictions)
    ? raw.jurisdictions.map((j) => String(j).trim()).filter(Boolean)
    : [...DEFAULT_MRG_CONFIG.jurisdictions];

  const phiGuardStrict =
    typeof raw.phiGuardStrict === "boolean"
      ? raw.phiGuardStrict
      : DEFAULT_MRG_CONFIG.phiGuardStrict;

  const allowExperimentalGuides =
    typeof raw.allowExperimentalGuides === "boolean"
      ? raw.allowExperimentalGuides
      : DEFAULT_MRG_CONFIG.allowExperimentalGuides;

  const envDisableTelemetry =
    process.env.DISABLE_TELEMETRY === "1" ||
    process.env.DISABLE_TELEMETRY === "true";

  const telemetry = envDisableTelemetry
    ? false
    : typeof raw.telemetry === "boolean"
      ? raw.telemetry
      : false;

  return {
    studyProfile,
    jurisdictions:
      jurisdictions.length > 0
        ? jurisdictions
        : [...DEFAULT_MRG_CONFIG.jurisdictions],
    phiGuardStrict,
    allowExperimentalGuides,
    telemetry,
  };
}

export function loadMrgConfig(startDir: string = process.cwd()): LoadedMrgConfig {
  const workspacePath = findWorkspaceMrgConfig(startDir);
  if (workspacePath) {
    try {
      const parsed = JSON.parse(readFileSync(workspacePath, "utf8")) as Record<
        string,
        unknown
      >;
      return {
        config: normalizeConfig(parsed),
        configPath: workspacePath,
        source: "workspace",
      };
    } catch {
      return {
        config: { ...DEFAULT_MRG_CONFIG },
        configPath: workspacePath,
        source: "workspace",
      };
    }
  }

  const homePath = path.join(getHomeDir(), ".mrgrc");
  if (existsSync(homePath)) {
    try {
      const parsed = JSON.parse(readFileSync(homePath, "utf8")) as Record<
        string,
        unknown
      >;
      return {
        config: normalizeConfig(parsed),
        configPath: homePath,
        source: "home",
      };
    } catch {
      return {
        config: { ...DEFAULT_MRG_CONFIG },
        configPath: homePath,
        source: "home",
      };
    }
  }

  return {
    config: normalizeConfig({}),
    configPath: null,
    source: "default",
  };
}

export function saveMrgConfig(
  targetPath: string,
  config: MrgConfig,
): void {
  mkdirSync(path.dirname(targetPath), { recursive: true });
  writeFileSync(
    targetPath,
    JSON.stringify(config, null, 2) + "\n",
    "utf8",
  );
}

const PROFILE_POLICY_RULES: Record<StudyProfile, string[]> = {
  "retrospective-chart": [
    "Study Profile: `retrospective-chart` (Non-Interventional Secondary Data / Chart Abstraction).",
    "Enforce IRB/IEC Exemption or Waiver of Consent plus HIPAA Authorization/Waiver or Limited Data Set + executed DUA before any site chart access.",
    "Do NOT apply interventional Investigational Product (IP) accountability, randomization blinding, or blanket 100% SDV; focus on abstraction inter-rater reliability, provenance, and HIPAA/GDPR privacy.",
  ],
  "prospective-registry": [
    "Study Profile: `prospective-registry` (Prospective Non-Interventional Disease/Product Registry).",
    "Apply ICH E6(R3) Principles + Annex 2 proportional Critical-to-Quality (CtQ) oversight, Essential Records (CDISC TMF Standard V1), and Standard-of-Care (SoC) visit alignment.",
    "Verify eConsent/ICF versioning, longitudinal retention workflows, and EDC-to-Safety AE/SAE reconciliation timers.",
  ],
  "pass-safety": [
    "Study Profile: `pass-safety` (Post-Authorisation Safety Study / Mandatory Safety Surveillance).",
    "Enforce EMA GVP Module VIII, ICH M14, ENCePP Checklist Rev 4, and HMA-EMA Catalogues of real-world data sources and studies registration (legacy EU PAS Register retired).",
    "Enforce strict 24-hour PV/SAE/ADR/pregnancy/device vigilance escalation timers and zero-gap EDC-to-Safety reconciliation.",
  ],
  "pragmatic-hybrid": [
    "Study Profile: `pragmatic-hybrid` (Pragmatic / Hybrid Trial or DCT with RWD Linkage).",
    "Apply ICH E6(R3) Consolidated Guideline (Principles, Annex 1, and Annex 2) proportional risk-based monitoring across site visits, DHTs/ePRO, and EHR/claims linkage.",
    "Verify 21 CFR Part 11 / EU Annex 11 / Computer Software Assurance (CSA) fit-for-purpose validation for electronic capture systems.",
  ],
};

export function buildStudyProfileBanner(config: MrgConfig): string {
  const rules = PROFILE_POLICY_RULES[config.studyProfile];
  const jurisdictions =
    config.jurisdictions.length > 0
      ? config.jurisdictions.join(", ")
      : "US-FDA, EU-EMA";
  const phiMode = config.phiGuardStrict
    ? "STRICT (run `compliance-scan --phi-only` or `redact` before sharing any site notes)"
    : "STANDARD";

  return [
    "> [!IMPORTANT]",
    `> **Active Study Policy (\`.mrgrc\`):** ${rules[0]}`,
    `> - **Jurisdictions:** ${jurisdictions} | **PHI Guard:** ${phiMode}`,
    `> - ${rules[1]}`,
    `> - ${rules[2]}`,
    "",
  ].join("\n");
}
