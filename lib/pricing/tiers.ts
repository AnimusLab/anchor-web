/* ─────────────────────────────────────────────────────────────
   ANCHOR GOVERNANCE — PRICING TIERS (shared source of truth)

   Used by the pricing page (tier cards) and the interactive
   pricing calculator (package dropdown + tile selection).
   ───────────────────────────────────────────────────────────── */

export type PricingTerm = 1 | 3 | 4 | 5;

export type TierSeatKey = "hub_mgr" | "proj_lead" | "dev" | "std_aud" | "cross_aud";

export type TierAddonKey =
  | "proj_pack"
  | "dev_pack"
  | "pl_pack"
  | "aud_pack"
  | "xaud_pack"
  | "hub_mgr2"
  | "hub_extra"
  | "model_slot";

export type TierServiceKey =
  | "svc_assess"
  | "svc_impl"
  | "svc_train"
  | "svc_dialect"
  | "svc_reg";

export type TierCalculatorInit = { hubs: number } & Record<TierSeatKey, number>;

export type PricingTier = {
  name: string;
  price: string;
  period: string;
  tagline: string;
  badge: string;
  badgeDark: boolean;
  highlight: boolean;
  /** Contract term selected in the calculator when this package is chosen. */
  term: PricingTerm;
  /**
   * Fixed all-in annual fee for enterprise agreements where seat/hub
   * arithmetic does not apply (e.g. air-gapped Sovereign Enterprise).
   * When set, the calculator bills this fee directly and applies no term
   * discounts on top.
   */
  fixedAnnual?: number;
  /** Base calculator configuration for this package. */
  calculatorInit: TierCalculatorInit;
  addonsInit: TierAddonKey[];
  servicesInit: TierServiceKey[];
  specs: {
    hubs: string;
    leadership: string;
    devs: string;
    auditors: string;
    capacity: string;
    retention: string;
    deployment: string;
  };
  features: string[];
};

export const TIERS: PricingTier[] = [
  {
    name: "Launch",
    price: "$32,500",
    period: "per year · Annual Contract",
    tagline: "Seed-stage fintechs · NBFCs · Single-department pilots · Immediate deployment",
    badge: "Entry Package",
    badgeDark: false,
    highlight: false,
    term: 1,
    calculatorInit: { hubs: 1, hub_mgr: 1, proj_lead: 1, dev: 5, std_aud: 1, cross_aud: 0 },
    addonsInit: [],
    servicesInit: [],
    specs: {
      hubs: "1 Isolated Hub ($7K)",
      leadership: "1 Hub Manager · 1 Project Lead",
      devs: "5 Developers",
      auditors: "1 Standard Auditor",
      capacity: "Unlimited Projects · 1 Governed AI Model",
      retention: "2 Years DAC Retention",
      deployment: "Hybrid Telemetry Isolation",
    },
    features: [
      "1 Isolated Organization Hub Container ($7,000/yr)",
      "1 Hub Manager ($9K) · 1 Project Lead ($4.5K)",
      "5 Developers ($7.5K) · 1 Standard Auditor ($4.5K)",
      "1-year price $32,500 · multi-year term discounts available",
      "Unlimited Projects & 1 Governed AI Model Slot",
      "2 years Decision Audit Chain (DAC) SHA-256 retention",
      "Pre-commit CLI scanning & @anchor.guard runtime interceptor",
      "All jurisdictional dialects (EU AI Act, RBI, SEC, FCA)",
    ],
  },
  {
    name: "Starter",
    price: "$71,500",
    period: "per year · Annual Contract",
    tagline: "The Reference Single Hub · One branch / business unit with full project team deployment",
    badge: "Reference Single Hub",
    badgeDark: true,
    highlight: true,
    term: 1,
    calculatorInit: { hubs: 1, hub_mgr: 1, proj_lead: 2, dev: 25, std_aud: 2, cross_aud: 0 },
    addonsInit: [],
    servicesInit: [],
    specs: {
      hubs: "1 Isolated Hub ($7K infra)",
      leadership: "1 Hub Manager · 2 Project Leads",
      devs: "25 Developers",
      auditors: "2 Standard Auditors",
      capacity: "Unlimited Projects · 2 Governed AI Models",
      retention: "3 Years DAC Retention",
      deployment: "Hybrid Telemetry Isolation",
    },
    features: [
      "1 Isolated Branch Hub ($7,000 base infrastructure)",
      "1 Hub Manager ($9K) · 2 Project Leads ($9K)",
      "25 Developers ($37.5K) · 2 Standard Auditors ($9K)",
      "Unlimited Projects & 2 Governed AI Model Slots included",
      "1-year price $71,500 · multi-year term discounts available",
      "3 years Decision Audit Chain immutable retention",
      "Dual-key cryptographic access requests & DAC explorer",
    ],
  },
  {
    name: "Professional",
    price: "$112,000",
    period: "per year · Annual Contract",
    tagline: "Single fully-loaded Hub · Sized for 4 concurrent project teams with heavy audit capacity",
    badge: "Fully-Loaded Hub",
    badgeDark: false,
    highlight: false,
    term: 1,
    calculatorInit: { hubs: 1, hub_mgr: 1, proj_lead: 4, dev: 40, std_aud: 4, cross_aud: 0 },
    addonsInit: [],
    servicesInit: [],
    specs: {
      hubs: "1 Isolated Hub ($7K infra)",
      leadership: "1 Hub Manager · 4 Project Leads",
      devs: "40 Developers",
      auditors: "4 Standard Auditors",
      capacity: "Unlimited Projects · 4 Governed AI Models",
      retention: "4 Years DAC Retention",
      deployment: "Hybrid Telemetry Isolation",
    },
    features: [
      "1 Isolated Branch Hub ($7,000 base infrastructure)",
      "1 Hub Manager ($9K) · 4 Project Leads ($18K)",
      "40 Developers ($60K) · 4 Standard Auditors ($18K)",
      "Unlimited Projects & 4 Governed AI Model Slots included",
      "1-year price $112,000 · multi-year term discounts available",
      "4 years Decision Audit Chain immutable retention",
      "Low-latency in-process runtime interception",
    ],
  },
  {
    name: "Growth",
    price: "Custom ($180K – $350K+)",
    period: "per year · Multi-Hub Agreement",
    tagline: "Growth-stage companies · Series B+ funding · Multi-branch expansion · Quant funds",
    badge: "Multi-Branch Scale",
    badgeDark: false,
    highlight: false,
    term: 1,
    calculatorInit: { hubs: 3, hub_mgr: 1, proj_lead: 2, dev: 100, std_aud: 4, cross_aud: 2 },
    addonsInit: [],
    servicesInit: [],
    specs: {
      hubs: "3 – 8+ Isolated Hubs",
      leadership: "Co-Managers & Project Leads",
      devs: "80 – 160+ Developers",
      auditors: "Cross-Hub & Standard Auditors",
      capacity: "Multi-Project & Mesh Auditing",
      retention: "5 Years DAC Retention",
      deployment: "Distributed Hybrid Mesh",
    },
    features: [
      "Multi-Hub Architecture (3–8+ Regional / Business Unit Hubs)",
      "Co-Managers & Deputy Managers with L3 sovereignty",
      "Cross-Hub Auditors (L2) for enterprise-wide risk aggregation",
      "Baseline annual list $224,000 (3 hubs · 100 Devs · 4 Std Aud · 2 Cross-Hub Aud)",
      "5 years immutable DAC retention with inter-hub agent mesh",
      "Dedicated Technical Account Manager & 4-hr guaranteed SLA",
    ],
  },
  {
    name: "Sovereign Enterprise",
    price: "$600,000",
    period: "per year · Multi-Year Contract",
    tagline: "Tier-1 Banks · Central Banks · Sovereign Defense & Government Entities",
    badge: "Air-Gapped / On-Prem",
    badgeDark: true,
    highlight: false,
    term: 5,
    fixedAnnual: 600000,
    calculatorInit: { hubs: 1, hub_mgr: 1, proj_lead: 0, dev: 0, std_aud: 0, cross_aud: 0 },
    addonsInit: [],
    servicesInit: [],
    specs: {
      hubs: "Unlimited Air-Gapped Hubs",
      leadership: "Custom Enterprise Seats",
      devs: "Unlimited Developer Access",
      auditors: "Air-Gapped Forensic Views",
      capacity: "Enterprise-Wide AI Systems",
      retention: "7+ Years DAC Retention",
      deployment: "Fully Air-Gapped / On-Prem",
    },
    features: [
      "Fixed annual fee of $600,000 — no discounts applied · unlimited seats, hubs & models",
      "Fully air-gapped / on-premises deployment (Zero external data egress)",
      "Audit summaries isolated to auditors only — zero telemetry to third parties",
      "Founder-led on-site installation, configuration & team training",
      "Quarterly on-site health checks, disaster recovery verification & upgrades",
      "7+ years Decision Audit Chain retention for statutory subpoena readiness",
      "Custom regulatory dialect compiler for national / sovereign frameworks",
    ],
  },
];
