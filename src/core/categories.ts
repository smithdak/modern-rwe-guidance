export type CategorySlug =
  | "rwe-foundations"
  | "site-id-feasibility"
  | "site-startup-regulatory"
  | "site-initiation-training"
  | "monitoring-oversight"
  | "recruitment-rescue"
  | "data-ehr-dct"
  | "privacy-phi-security"
  | "quality-etmf-safety"
  | "rbqm-metrics-analytics"
  | "cro-leadership-ai-ops";

export interface CategoryMeta {
  slug: CategorySlug;
  title: string;
  description: string;
  requiresCroLifecycleH3: boolean;
}

export const VALID_CATEGORIES: readonly CategoryMeta[] = [
  {
    slug: "rwe-foundations",
    title: "RWE Foundations & 2026 Regulatory Frameworks",
    description:
      "Study archetypes, ICH E6(R3) Annex 2, ICH M14, FDA RWE/Device/AI Credibility, and EMA GVP Module VIII / HMA-EMA Catalogues.",
    requiresCroLifecycleH3: false,
  },
  {
    slug: "site-id-feasibility",
    title: "Site Identification & Feasibility",
    description:
      "Community/hospital/EHR network sourcing, objective feasibility scoring, remote/hybrid PSVs, and accrual funnel forecasting.",
    requiresCroLifecycleH3: false,
  },
  {
    slug: "site-startup-regulatory",
    title: "Site Start-Up, IRB/Ethics & Contracts",
    description:
      "SSU critical path, sIRB vs. local IRB waivers, CTA/CSA/DUA/FMV budgets, Regulatory Green Light gating, and global regional nuances.",
    requiresCroLifecycleH3: true,
  },
  {
    slug: "site-initiation-training",
    title: "Site Initiation & Onboarding",
    description:
      "Risk-proportionate SIVs, chart abstraction/eCRF/registry onboarding, Delegation of Authority & PI oversight, and SIV-to-FPI acceleration.",
    requiresCroLifecycleH3: false,
  },
  {
    slug: "monitoring-oversight",
    title: "Monitoring & High-Volume Site Oversight",
    description:
      "Risk-based remote/hybrid monitoring, ALCOA++ MVRs, SLA-driven FULs, managing 15-60+ active sites, and close-out/retention.",
    requiresCroLifecycleH3: true,
  },
  {
    slug: "recruitment-rescue",
    title: "Enrollment, Longitudinal Retention & Site Rescue",
    description:
      "Enrollment funnel diagnostics, multi-year retention & LTFU prevention, 30/60/90-day site rescue plans, and probation/early closure.",
    requiresCroLifecycleH3: true,
  },
  {
    slug: "data-ehr-dct",
    title: "RWD Flows, EHR/Claims Linkage, EDC & DCTs",
    description:
      "Site RWD provenance, chart abstraction workflows, OMOP/FHIR linkage, EDC query aging SLAs, and eConsent/ePRO/DHT/CSA.",
    requiresCroLifecycleH3: false,
  },
  {
    slug: "privacy-phi-security",
    title: "Privacy, HIPAA/GDPR & Zero-PHI AI Hygiene",
    description:
      "Clinical privacy architecture, HIPAA authorization/waiver/LDS/Safe Harbor, GDPR Art. 6/9 transfers, and pre-prompt redaction.",
    requiresCroLifecycleH3: false,
  },
  {
    slug: "quality-etmf-safety",
    title: "Quality, CDISC TMF V1, eTMF/eISF & Pharmacovigilance",
    description:
      "QMS & Essential Records, CDISC TMF Standard V1 migration, eTMF CTQ readiness, PD classification, SMART CAPAs, and 24h PV/PASS safety.",
    requiresCroLifecycleH3: false,
  },
  {
    slug: "rbqm-metrics-analytics",
    title: "RBQM, KRIs/QTLs, KPIs & Site Financials",
    description:
      "QbD & CtQ architecture, KRI/QTL centralized monitoring, site RACT risk tiering, sponsor QBR reporting, and site payment controls.",
    requiresCroLifecycleH3: true,
  },
  {
    slug: "cro-leadership-ai-ops",
    title: "CRO Matrix Leadership & Responsible AI Ops",
    description:
      "CRO matrix operating model, mentoring SMAs/CRAs, executive sponsor escalations, FDA GMLP/Credibility AI ops, and strict scope guardrails.",
    requiresCroLifecycleH3: true,
  },
] as const;

const CATEGORY_SET = new Set<string>(VALID_CATEGORIES.map((c) => c.slug));
const CATEGORY_MAP = new Map<string, CategoryMeta>(
  VALID_CATEGORIES.map((c) => [c.slug, c]),
);

export function isValidCategory(value: string): value is CategorySlug {
  return CATEGORY_SET.has(value);
}

export function getCategoryMeta(slug: string): CategoryMeta | undefined {
  return CATEGORY_MAP.get(slug);
}

export const CRO_LIFECYCLE_CATEGORIES: readonly CategorySlug[] =
  VALID_CATEGORIES.filter((c) => c.requiresCroLifecycleH3).map((c) => c.slug);
