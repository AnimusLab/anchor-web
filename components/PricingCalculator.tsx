"use client";

import { useState, useCallback, useEffect } from "react";
import { TIERS } from "@/lib/pricing/tiers";

/* ─────────────────────────────────────────────────────────────
   ANCHOR GOVERNANCE — INTERACTIVE PRICING CALCULATOR (guided)

   Three simple steps (Package → Team → Add-ons) with term and tax
   settings pinned at the top and a live Order Summary alongside.

   Discount policy:
   • All packages and individual items use the same published list rate card
   • No bundle discount — only term commitment lowers the annual rate
   • Multi-year term (non-fixed): 3yr=12%, 4yr=15%, 5+yr=18%
   • Sovereign Enterprise: fixed annual fee (no term discounts)
   • Professional services shown with ranges, midpoint used for calc
   ───────────────────────────────────────────────────────────── */

/* ── RATE CARD ───────────────────────────────────────────────── */

const SEATS = [
  { key: "hub_mgr",   label: "Hub Manager",        sub: "L3 · Dual-key cryptographic sovereignty",  rate: 9000 },
  { key: "proj_lead", label: "Project Lead",        sub: "L2 · API keys, triage, telemetry stream",  rate: 4500 },
  { key: "dev",       label: "Developer",           sub: "L1 · CLI scans, @anchor.guard runtime",    rate: 1500 },
  { key: "std_aud",   label: "Standard Auditor",    sub: "L1 · DAC forensics, single-hub scope",     rate: 4500 },
  { key: "cross_aud", label: "Cross-Hub Auditor",   sub: "L2 · Multi-hub global scope",              rate: 8500 },
] as const;

const ADDONS = [
  { key: "proj_pack",  label: "AI Governance Capacity Pack",      sub: "1 model slot + 1 PL + 10 Devs + 1 Auditor · Unlimited projects",  rate: 23500 },
  { key: "dev_pack",   label: "Developer Pack (10 seats)",        sub: "@anchor.guard + CLI + AST linting",           rate: 15000 },
  { key: "pl_pack",    label: "Project Lead Pack (3 seats)",      sub: "Key issuance, triage velocity",               rate: 10500 },
  { key: "aud_pack",   label: "Standard Auditor Pack (5 seats)",  sub: "DAC forensics, single-hub scope",             rate: 22500 },
  { key: "xaud_pack",  label: "Cross-Hub Auditor Pack (3 seats)", sub: "Multi-hub global scope + consolidated filings", rate: 25500 },
  { key: "hub_mgr2",   label: "Extra Hub Manager (1 seat)",       sub: "L3 · sold individually",                     rate: 9000  },
  { key: "hub_extra",  label: "Additional Hub Container",         sub: "Isolated branch infrastructure",              rate: 7000  },
  { key: "model_slot", label: "Governed AI Model Slot",           sub: "Statutory mapping per production model",      rate: 2500 },
] as const;

const SERVICES = [
  { key: "svc_assess",  label: "Governance Assessment",             range: "$800–$1,500",   mid: 1150,  note: "3–5 days" },
  { key: "svc_impl",    label: "Implementation & Onboarding",       range: "$2,000–$15,000", mid: 8500, note: "2–4 weeks" },
  { key: "svc_train",   label: "On-site Training & Deployment",     range: "from $3,000/day + travel", mid: 3000, note: "custom scope" },
  { key: "svc_dialect", label: "Custom Jurisdiction Dialect",       range: "$8,000–$20,000", mid: 14000, note: "2–3 weeks" },
  { key: "svc_reg",     label: "Regulatory Compliance Assessment",  range: "$1,000–$2,500",  mid: 1750,  note: "3–5 days" },
] as const;

// Confirmed policy: list rates, with multi-year term discounts only
const TERM_DISC: Record<number, number> = { 1: 0, 3: 0.12, 4: 0.15, 5: 0.18 };
const TAX_OPTIONS = [
  { label: "No Tax / Exempt", rate: 0 },
  { label: "India — GST 18%", rate: 18 },
  { label: "UK — VAT 20%", rate: 20 },
  { label: "EU Standard — VAT 21%", rate: 21 },
  { label: "Custom Rate", rate: -1 },
];

const TERMS: Array<{ val: 1 | 3 | 4 | 5; label: string; disc?: string }> = [
  { val: 1, label: "1 Year" },
  { val: 3, label: "3 Years", disc: "+12%" },
  { val: 4, label: "4 Years", disc: "+15%" },
  { val: 5, label: "5+ Years", disc: "+18%" },
];

const STEPS = [
  { label: "Package", hint: "Choose a starting point" },
  { label: "Team", hint: "Hubs and seats" },
  { label: "Add-ons", hint: "Optional extras" },
] as const;

/* ── HELPERS ───────────────────────────────────────────────── */
const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const fmtYr = (n: number) => fmt(n) + " / yr";

type SeatKey   = typeof SEATS[number]["key"];
type AddonKey  = typeof ADDONS[number]["key"];
type ServiceKey = typeof SERVICES[number]["key"];

type Counts<T extends string> = Record<T, number>;

/* ── STEPPER ───────────────────────────────────────────────── */
function Stepper({
  value, min = 0, max = 500,
  onChange,
}: { value: number; min?: number; max?: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center border border-[#DDD8CE] dark:border-white/15 rounded-lg overflow-hidden bg-white dark:bg-white/5 flex-shrink-0">
      <button
        type="button"
        aria-label="Decrease"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="w-9 h-9 flex items-center justify-center text-base text-[#1C1B19] dark:text-white hover:bg-[#F3F1EC] dark:hover:bg-white/10 transition-colors disabled:opacity-25 disabled:cursor-not-allowed flex-shrink-0"
      >−</button>
      <span className="w-11 text-center font-mono text-[13px] font-medium text-[#1C1B19] dark:text-white border-x border-[#DDD8CE] dark:border-white/15 h-9 flex items-center justify-center select-none">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="w-9 h-9 flex items-center justify-center text-base text-[#1C1B19] dark:text-white hover:bg-[#F3F1EC] dark:hover:bg-white/10 transition-colors disabled:opacity-25 disabled:cursor-not-allowed flex-shrink-0"
      >+</button>
    </div>
  );
}

/* ── TOGGLE ────────────────────────────────────────────────── */
function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-[22px] rounded-full flex-shrink-0 transition-colors duration-200 ${
        checked ? "bg-[#1E3A5F]" : "bg-[#DDD8CE] dark:bg-white/20"
      }`}
    >
      <span className={`absolute top-[3px] left-[3px] w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${checked ? "translate-x-[18px]" : "translate-x-0"}`} />
    </button>
  );
}

/* ── SUMMARY ROW ───────────────────────────────────────────── */
function Row({
  label, sub, amount, deduct = false, strong = false, muted = false,
}: {
  label: string; sub?: string; amount: string;
  deduct?: boolean; strong?: boolean; muted?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5">
      <div className="min-w-0">
        <p className={`text-[13px] leading-snug ${
          strong ? "font-semibold" : ""
        } ${
          deduct ? "text-[#3F6E4E]" : muted ? "text-[#6B6762] dark:text-white/45" : "text-[#1C1B19] dark:text-white"
        }`}>
          {deduct && "−"}{label}
        </p>
        {sub && <p className="text-[11px] text-[#6B6762] dark:text-white/45 mt-0.5 leading-snug">{sub}</p>}
      </div>
      <span className={`font-mono text-[13px] whitespace-nowrap flex-shrink-0 ${
        deduct ? "text-[#3F6E4E]" : muted ? "text-[#6B6762] dark:text-white/45" : "text-[#1C1B19] dark:text-white"
      } ${strong ? "font-semibold" : ""}`}>
        {amount}
      </span>
    </div>
  );
}

/* ── OPTION CARD (package picker) ──────────────────────────── */
function OptionCard({
  active, title, subtitle, price, period, onClick,
}: {
  active: boolean; title: string; subtitle: string;
  price: string; period: string; onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`text-left rounded-2xl border-2 p-4 transition-all ${
        active
          ? "border-[#1E3A5F] dark:border-blue-400 bg-[#1E3A5F]/[0.04] dark:bg-blue-400/10 shadow-sm"
          : "border-[#DDD8CE] dark:border-white/12 hover:border-[#1C1B19]/35 dark:hover:border-white/30 bg-white dark:bg-white/[0.02]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[14px] font-bold text-[#1C1B19] dark:text-white">{title}</p>
          <p className="text-[11px] mt-0.5 text-[#6B6762] dark:text-white/45 leading-snug">{subtitle}</p>
        </div>
        <span className={`mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 transition-colors ${
          active
            ? "border-[#1E3A5F] dark:border-blue-400 bg-[#1E3A5F] dark:bg-blue-400"
            : "border-[#DDD8CE] dark:border-white/25"
        }`} />
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="font-mono text-[15px] font-bold text-[#1C1B19] dark:text-white">{price}</span>
        <span className="text-[10px] font-mono text-[#6B6762] dark:text-white/40 text-right">{period}</span>
      </div>
    </button>
  );
}

/* ══════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════ */
export function PricingCalculator() {
  const [step, setStep] = useState(0);
  const [term, setTerm] = useState<1 | 3 | 4 | 5>(1);
  const [seats,    setSeats]   = useState<Counts<SeatKey>>({ hub_mgr: 1, proj_lead: 1, dev: 5, std_aud: 1, cross_aud: 0 });
  const [addons,   setAddons]  = useState<Counts<AddonKey>>(Object.fromEntries(ADDONS.map(a => [a.key, 0])) as Counts<AddonKey>);
  const [hubs,     setHubs]    = useState(1);
  const [svcs,     setSvcs]    = useState<Counts<ServiceKey>>(Object.fromEntries(SERVICES.map(s => [s.key, 0])) as Counts<ServiceKey>);
  const [taxIdx,   setTaxIdx]  = useState(0);
  const [customTax, setCustomTax] = useState(9);
  const [selectedPackage, setSelectedPackage] = useState(0); // 0 = Launch (default base package); -1 = custom build

  const adjSeat  = useCallback((k: SeatKey,  v: number) => setSeats(p  => ({ ...p, [k]: v })), []);
  const adjAddon = useCallback((k: AddonKey, v: number) => setAddons(p => ({ ...p, [k]: v })), []);
  const adjSvc   = useCallback((k: ServiceKey, v: boolean) => setSvcs(p => ({ ...p, [k]: v ? 1 : 0 })), []);

  /* ── CALC ── */
  const activeTier = selectedPackage >= 0 ? TIERS[selectedPackage] : undefined;
  const fixedAnnual = activeTier?.fixedAnnual ?? 0;
  const isFixed = fixedAnnual > 0;
  const hubRate = 7000;

  const seatTotal  = SEATS.reduce((s, r) => s + r.rate * seats[r.key], 0);
  const addonTotal = ADDONS.reduce((s, a) => s + a.rate * addons[a.key], 0);
  const infraTotal = isFixed ? 0 : hubs * hubRate;
  const svcTotal   = SERVICES.reduce((s, r) => s + r.mid * svcs[r.key], 0);

  const annualList  = isFixed ? fixedAnnual : seatTotal + infraTotal + addonTotal;
  const termPct     = isFixed ? 0 : (TERM_DISC[term] ?? 0);
  const termDisc    = annualList * termPct;
  const netAnnual   = annualList - termDisc;

  const contractBase = netAnnual * term + svcTotal;
  const taxRate = TAX_OPTIONS[taxIdx].rate === -1 ? customTax / 100 : (TAX_OPTIONS[taxIdx].rate ?? 0) / 100;
  const taxAmt  = contractBase * taxRate;
  const finalTotal = contractBase + taxAmt;

  const totalSaving = termDisc * term;
  const savingsPct  = annualList > 0 ? Math.round(termDisc / annualList * 100) : 0;
  const hasConfig   = annualList > 0 || svcTotal > 0;

  const taxLabel = TAX_OPTIONS[taxIdx].rate === -1 ? `${customTax}% custom` : TAX_OPTIONS[taxIdx].label;

  /* ── apply a package tier's base config to the calculator ─────────── */
  const applyTier = useCallback((index: number) => {
    const tier = TIERS[index];
    if (!tier) {
      setSelectedPackage(-1);
      return;
    }
    setSelectedPackage(index);
    setTerm(tier.term);
    setHubs(tier.calculatorInit.hubs);
    setSeats({
      hub_mgr: tier.calculatorInit.hub_mgr,
      proj_lead: tier.calculatorInit.proj_lead,
      dev: tier.calculatorInit.dev,
      std_aud: tier.calculatorInit.std_aud,
      cross_aud: tier.calculatorInit.cross_aud,
    });
    setAddons(
      Object.fromEntries(ADDONS.map(a => [a.key, tier.addonsInit.includes(a.key) ? 1 : 0])) as Counts<AddonKey>,
    );
    setSvcs(
      Object.fromEntries(SERVICES.map(s => [s.key, tier.servicesInit.includes(s.key) ? 1 : 0])) as Counts<ServiceKey>,
    );
  }, []);

  /* ── listen for package selection from pricing page tiles ──────────── */
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ index?: number }>).detail;
      if (detail && typeof detail.index === "number") {
        applyTier(detail.index);
        setStep(0);
      }
    };
    window.addEventListener("anchor:selectPackage", handler);
    return () => window.removeEventListener("anchor:selectPackage", handler);
  }, [applyTier]);

  /* ── MAILTO ── */
  const mailtoHref = (() => {
    const subj = encodeURIComponent(`Anchor Quote Request — ${fmt(finalTotal)} estimate (${term}-yr)`);
    const rows = [
      "Anchor Governance Hub — Formal Quote Request", "",
      `Contract Term: ${term} year${term > 1 ? "s" : ""}`,
      selectedPackage >= 0 ? `Selected Package: ${TIERS[selectedPackage].name}` : "",
      `Tax Jurisdiction: ${taxLabel}`,
      "",
      "— Seat Configuration —",
      ...(isFixed
        ? [`  Enterprise agreement: fixed annual fee of ${fmt(fixedAnnual)} — unlimited seats & hubs`]
        : [
            ...SEATS.filter(s => seats[s.key] > 0).map(s => `  ${s.label}: ${seats[s.key]} seats`),
            `  Hub Containers: ${hubs}`,
            ...ADDONS.filter(a => addons[a.key] > 0).map(a => `  ${a.label}: ${addons[a.key]}`),
          ]),
      "",
      "— Pricing Summary —",
      ...(isFixed
        ? ["  Enterprise fixed fee: term discounts not applicable"]
        : termDisc > 0
          ? [`  ${term}-Year Term Discount (${(termPct * 100).toFixed(0)}%): −${fmt(termDisc)} / yr`]
          : ["  Term: 1 year — list rate (no term discount)"]),
      `  ${termDisc > 0 ? "Discounted annual rate" : "Annual rate"}: ${fmt(netAnnual)}`,
      ...(svcTotal > 0 ? [`  Professional Services (one-time): ${fmt(svcTotal)}`] : []),
      ...(taxRate > 0  ? [`  Tax (${(taxRate * 100).toFixed(1)}%): ${fmt(taxAmt)}`] : []),
      "",
      `ESTIMATED TOTAL (${term}-yr): ${fmt(finalTotal)}`,
      "",
      "Please send a formal order form with final terms.",
    ];
    return `mailto:tan@animuslab.dev?subject=${subj}&body=${encodeURIComponent(rows.join("\n"))}`;
  })();

  return (
    <section id="pricing-calculator" className="py-20 px-4 sm:px-8 border-y border-slate-200 dark:border-white/10 bg-[#FAFAF7] dark:bg-[#0E0E12]">
      <div className="max-w-[1240px] mx-auto">

        {/* Section header */}
        <div className="text-center space-y-3 mb-10">
          <p className="text-[11px] font-mono font-semibold tracking-widest text-blue-600 dark:text-blue-400 uppercase">
            03 // Interactive Pricing Calculator
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-black dark:text-white">
            Build Your Estimate
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Three quick steps — pick a package, size your team, add optional extras. Contract term and tax
            jurisdiction stay pinned at the top, and the Order Summary updates live.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start">

          {/* ══════ LEFT: GUIDED BUILDER ══════ */}
          <div className="rounded-3xl border border-[#DDD8CE] dark:border-white/12 bg-white dark:bg-[#0E0E12] shadow-sm overflow-hidden">

            {/* ── PINNED SETTINGS: package, term, tax ── */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto] p-6 sm:p-7 border-b border-[#DDD8CE] dark:border-white/10 bg-[#FAFAF7] dark:bg-white/[0.02]">

              {/* Package quick switch */}
              <div>
                <label htmlFor="calc-package" className="text-[10px] font-bold tracking-[0.13em] uppercase font-mono text-[#6B6762] dark:text-white/45 block mb-2">
                  Package
                </label>
                <select
                  id="calc-package"
                  value={selectedPackage}
                  onChange={e => {
                    const idx = Number(e.target.value);
                    if (idx >= 0) applyTier(idx);
                    else setSelectedPackage(-1);
                  }}
                  className="w-full bg-white dark:bg-white/5 border border-[#DDD8CE] dark:border-white/15 rounded-lg px-3 py-2 text-[13px] text-[#1C1B19] dark:text-white outline-none focus:border-[#1E3A5F] transition-colors"
                >
                  <option value="-1">Custom configuration</option>
                  {TIERS.map((t, i) => (
                    <option key={i} value={i}>
                      {t.name} – {t.price}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tax jurisdiction — kept at the top so the summary starts with tax */}
              <div>
                <label htmlFor="calc-tax" className="text-[10px] font-bold tracking-[0.13em] uppercase font-mono text-[#6B6762] dark:text-white/45 block mb-2">
                  Tax jurisdiction
                </label>
                <div className="flex gap-2">
                  <select
                    id="calc-tax"
                    value={taxIdx}
                    onChange={e => setTaxIdx(Number(e.target.value))}
                    className="flex-1 min-w-0 bg-white dark:bg-white/5 border border-[#DDD8CE] dark:border-white/15 rounded-lg px-3 py-2 text-[13px] text-[#1C1B19] dark:text-white outline-none focus:border-[#1E3A5F] transition-colors"
                  >
                    {TAX_OPTIONS.map((t, i) => (
                      <option key={i} value={i}>{t.label}</option>
                    ))}
                  </select>
                  {TAX_OPTIONS[taxIdx].rate === -1 && (
                    <input
                      type="number" min={0} max={50} step={0.5}
                      aria-label="Custom tax rate percent"
                      value={customTax}
                      onChange={e => setCustomTax(parseFloat(e.target.value) || 0)}
                      className="w-20 bg-white dark:bg-white/5 border border-[#DDD8CE] dark:border-white/15 rounded-lg px-2 py-2 text-[13px] text-[#1C1B19] dark:text-white outline-none focus:border-[#1E3A5F] transition-colors"
                      placeholder="%"
                    />
                  )}
                </div>
              </div>

              {/* Contract term */}
              <div className="sm:col-span-2 lg:col-span-2">
                <span className="text-[10px] font-bold tracking-[0.13em] uppercase font-mono text-[#6B6762] dark:text-white/45 block mb-2">
                  Contract term
                </span>
                <div className="flex flex-wrap gap-2">
                  {TERMS.map(t => (
                    <button
                      key={t.val}
                      type="button"
                      onClick={() => setTerm(t.val)}
                      aria-pressed={term === t.val}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[12px] font-mono border transition-all duration-150 ${
                        term === t.val
                          ? "bg-[#1E3A5F] border-[#1E3A5F] text-white"
                          : "bg-white dark:bg-white/5 border-[#DDD8CE] dark:border-white/15 text-[#6B6762] dark:text-white/50 hover:border-[#1C1B19] dark:hover:border-white/30 hover:text-[#1C1B19] dark:hover:text-white"
                      }`}
                    >
                      {t.label}
                      {t.disc && (
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-semibold border ${
                          term === t.val
                            ? "bg-white/15 border-white/25 text-white/90"
                            : "bg-[#EEF5F1] border-[#B4D4C0] text-[#3F6E4E]"
                        }`}>
                          {t.disc}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                {isFixed && (
                  <p className="text-[11px] text-[#6B6762] dark:text-white/40 mt-2">
                    {activeTier?.name} is a fixed annual fee — term discounts do not apply.
                  </p>
                )}
              </div>
            </div>

            {/* ── STEP TABS ── */}
            <div className="flex border-b border-[#DDD8CE] dark:border-white/10">
              {STEPS.map((s, i) => {
                const active = step === i;
                return (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => setStep(i)}
                    aria-current={active ? "step" : undefined}
                    className={`flex-1 flex items-center gap-2 px-4 sm:px-6 py-4 text-left border-b-2 transition-colors ${
                      active
                        ? "border-[#1E3A5F] dark:border-blue-400 text-[#1C1B19] dark:text-white"
                        : "border-transparent text-[#6B6762] dark:text-white/45 hover:text-[#1C1B19] dark:hover:text-white"
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold flex-shrink-0 ${
                      active ? "bg-[#1E3A5F] dark:bg-blue-500 text-white" : "bg-[#F3F1EC] dark:bg-white/10"
                    }`}>
                      {i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[12px] font-semibold leading-tight">{s.label}</span>
                      <span className="hidden sm:block text-[10px] font-normal opacity-70 leading-tight mt-0.5">{s.hint}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* ── STEP CONTENT ── */}
            <div className="p-6 sm:p-8">

              {/* STEP 1 — PACKAGE */}
              {step === 0 && (
                <div className="space-y-4">
                  <p className="text-[13px] text-[#6B6762] dark:text-white/50 leading-relaxed">
                    Pick a package to prefill a recommended team and term, or build a custom configuration from the
                    same published rate card. Every item is priced at the same list rate — multi-year contracts earn
                    a term discount automatically. You can fine-tune everything in the next steps.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {TIERS.map((tier, i) => (
                      <OptionCard
                        key={tier.name}
                        active={selectedPackage === i}
                        title={tier.name}
                        subtitle={tier.tagline}
                        price={tier.price}
                        period={tier.period}
                        onClick={() => applyTier(i)}
                      />
                    ))}
                    <OptionCard
                      active={selectedPackage < 0}
                      title="Custom build"
                      subtitle="Start from the published rate card and set every seat yourself."
                      price="List rates"
                      period="No package preset"
                      onClick={() => setSelectedPackage(-1)}
                    />
                  </div>
                </div>
              )}

              {/* STEP 2 — TEAM & HUBS */}
              {step === 1 && (
                isFixed ? (
                  <div className="rounded-2xl border border-[#DDD8CE] dark:border-white/10 bg-[#FAFAF7] dark:bg-white/[0.03] p-5 text-[13px] leading-relaxed text-[#1C1B19] dark:text-white">
                    <p className="font-semibold">{activeTier?.name}</p>
                    <p className="text-[12px] text-[#6B6762] dark:text-white/50 mt-1">
                      A fixed annual agreement of {fmt(fixedAnnual)}/yr — unlimited seats, hubs and governed models.
                      There is nothing to size here; continue to choose optional professional services.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div>
                      <p className="text-[13px] font-semibold text-[#1C1B19] dark:text-white">Hub containers</p>
                      <p className="text-[11px] text-[#6B6762] dark:text-white/45 mt-0.5">
                        Each hub is an isolated branch environment · {fmt(hubRate)} / hub / yr
                      </p>
                      <div className="mt-3 rounded-2xl border border-[#DDD8CE] dark:border-white/10 bg-white dark:bg-white/[0.02] p-4 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[13px] font-semibold text-[#1C1B19] dark:text-white">Hub Container</p>
                          <p className="text-[11px] text-[#6B6762] dark:text-white/45 mt-0.5">Isolated branch infrastructure</p>
                        </div>
                        <Stepper value={hubs} min={1} max={20} onChange={setHubs} />
                      </div>
                    </div>

                    <div>
                      <p className="text-[13px] font-semibold text-[#1C1B19] dark:text-white">Clearance seats</p>
                      <p className="text-[11px] text-[#6B6762] dark:text-white/45 mt-0.5">
                        Set a role to 0 to remove it. Seats are billed annually.
                      </p>
                      <div className="mt-3 rounded-2xl border border-[#DDD8CE] dark:border-white/10 bg-white dark:bg-white/[0.02] divide-y divide-[#DDD8CE] dark:divide-white/10">
                        {SEATS.map(s => (
                          <div key={s.key} className="flex items-center justify-between gap-3 p-4">
                            <div className="min-w-0">
                              <p className="text-[13px] font-semibold text-[#1C1B19] dark:text-white">{s.label}</p>
                              <p className="text-[11px] text-[#6B6762] dark:text-white/45 mt-0.5">{s.sub}</p>
                            </div>
                            <div className="flex items-center gap-3 flex-shrink-0">
                              <span className="hidden sm:inline text-[11px] font-mono text-[#6B6762] dark:text-white/45 whitespace-nowrap">
                                {fmt(s.rate)}/yr
                              </span>
                              <Stepper value={seats[s.key]} min={0} max={500} onChange={v => adjSeat(s.key, v)} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              )}

              {/* STEP 3 — ADD-ONS & SERVICES */}
              {step === 2 && (
                <div className="space-y-6">
                  <p className="text-[13px] text-[#6B6762] dark:text-white/50 leading-relaxed">
                    Optional — leave add-ons at 0 and services off if you do not need them.
                  </p>

                  <div>
                    <p className="text-[13px] font-semibold text-[#1C1B19] dark:text-white">Add-ons &amp; expansion packs</p>
                    <p className="text-[11px] text-[#6B6762] dark:text-white/45 mt-0.5">Recurring annual add-ons.</p>
                    <div className="mt-3 rounded-2xl border border-[#DDD8CE] dark:border-white/10 bg-white dark:bg-white/[0.02] divide-y divide-[#DDD8CE] dark:divide-white/10">
                      {ADDONS.map(a => (
                        <div key={a.key} className="flex items-center justify-between gap-3 p-4">
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-[#1C1B19] dark:text-white">{a.label}</p>
                            <p className="text-[11px] text-[#6B6762] dark:text-white/45 mt-0.5">
                              {a.sub} · {fmt(a.rate)} / yr
                            </p>
                          </div>
                          <Stepper value={addons[a.key]} min={0} max={50} onChange={v => adjAddon(a.key, v)} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[13px] font-semibold text-[#1C1B19] dark:text-white">
                      Professional services <span className="font-normal text-[#6B6762] dark:text-white/45">(one-time)</span>
                    </p>
                    <p className="text-[11px] text-[#6B6762] dark:text-white/45 mt-0.5">Midpoint estimates used for the calculation.</p>
                    <div className="mt-3 rounded-2xl border border-[#DDD8CE] dark:border-white/10 bg-white dark:bg-white/[0.02] divide-y divide-[#DDD8CE] dark:divide-white/10">
                      {SERVICES.map(s => (
                        <div key={s.key} className="flex items-center justify-between gap-4 p-4">
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-[#1C1B19] dark:text-white">{s.label}</p>
                            <p className="text-[11px] text-[#6B6762] dark:text-white/45 mt-0.5">{s.range} · {s.note}</p>
                          </div>
                          <Toggle checked={svcs[s.key] === 1} onChange={v => adjSvc(s.key, v)} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* ── FOOTER NAVIGATION ── */}
            <div className="flex items-center justify-between gap-3 border-t border-[#DDD8CE] dark:border-white/10 px-6 sm:px-8 py-4 bg-[#FAFAF7] dark:bg-white/[0.02]">
              <button
                type="button"
                onClick={() => setStep(s => Math.max(0, s - 1))}
                disabled={step === 0}
                className="px-4 py-2.5 rounded-xl text-[12px] font-semibold border border-[#DDD8CE] dark:border-white/15 text-[#1C1B19] dark:text-white hover:bg-white dark:hover:bg-white/5 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ← Back
              </button>

              <span className="lg:hidden font-mono text-[13px] font-semibold text-[#1C1B19] dark:text-white">
                {hasConfig ? fmt(finalTotal) : ""}
              </span>

              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep(s => Math.min(STEPS.length - 1, s + 1))}
                  className="px-5 py-2.5 rounded-xl text-[12px] font-semibold bg-[#1E3A5F] hover:bg-[#1a3356] text-white transition-colors"
                >
                  Next: {STEPS[step + 1].label} →
                </button>
              ) : (
                <a
                  href={mailtoHref}
                  className="px-5 py-2.5 rounded-xl text-[12px] font-semibold bg-[#1E3A5F] hover:bg-[#1a3356] text-white transition-colors"
                  style={{ textDecoration: "none" }}
                >
                  Request formal quote →
                </a>
              )}
            </div>
          </div>

          {/* ══════ RIGHT: LIVE SUMMARY ══════ */}
          <aside className="lg:sticky lg:top-6 rounded-3xl border border-[#DDD8CE] dark:border-white/12 bg-white dark:bg-[#0A0A0E] shadow-sm p-6 sm:p-7">

            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[9px] font-bold tracking-[0.13em] uppercase font-mono text-[#6B6762] dark:text-white/40">
                  Order Summary
                </p>
                <p className="text-[18px] font-bold text-[#1C1B19] dark:text-white">Your estimate</p>
              </div>
              <span className="text-[10px] font-mono text-[#6B6762] dark:text-white/40 pt-1 whitespace-nowrap">
                {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
              </span>
            </div>

            {/* Tax first, per preference */}
            <div className="mt-4 rounded-xl border border-[#DDD8CE] dark:border-white/10 bg-[#FAFAF7] dark:bg-white/[0.03] px-3 py-2.5 flex items-center justify-between gap-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#6B6762] dark:text-white/45">Tax jurisdiction</span>
              <span className="text-[11px] font-semibold text-[#1C1B19] dark:text-white text-right">{taxLabel}</span>
            </div>

            {!hasConfig ? (
              <div className="py-12 text-center text-[#6B6762] dark:text-white/35">
                <p className="text-3xl mb-3 opacity-30">⊟</p>
                <p className="text-[13px] leading-relaxed">Pick a package or add seats<br />to see your estimate.</p>
              </div>
            ) : (
              <div className="mt-4">

                {totalSaving > 0 && (
                  <div className="mb-3">
                    <span className="inline-block text-[11px] font-mono font-medium px-3 py-1.5 rounded border bg-[#EEF5F1] border-[#B4D4C0] text-[#3F6E4E]">
                      Saving {fmt(totalSaving)} over {term} year{term > 1 ? "s" : ""} · {savingsPct}% off list
                    </span>
                  </div>
                )}

                <Row
                  label={isFixed ? "Enterprise annual fee" : "Annual list price"}
                  amount={fmtYr(annualList)}
                />
                {isFixed && (
                  <Row
                    label="Enterprise fixed fee"
                    sub="Term discounts not applied"
                    amount="—"
                    muted
                  />
                )}
                {termDisc > 0 && (
                  <Row
                    label={`${term}-year term discount (${(termPct * 100).toFixed(0)}%)`}
                    amount={fmtYr(termDisc)}
                    deduct
                  />
                )}

                <div className="my-3 border-t border-[#DDD8CE] dark:border-white/10" />

                <Row
                  label={termDisc > 0 ? "Discounted annual rate" : "Annual rate"}
                  amount={fmtYr(netAnnual)}
                  strong
                />
                {term > 1 && (
                  <Row label={`${fmtYr(netAnnual)} × ${term} years`} amount={fmt(netAnnual * term)} />
                )}
                {svcTotal > 0 && (
                  <Row label="Professional services (one-time)" amount={fmt(svcTotal)} />
                )}
                {taxRate > 0 && (
                  <Row label={`Tax / GST / VAT (${(taxRate * 100).toFixed(1)}%)`} amount={fmt(taxAmt)} />
                )}

                {/* Total */}
                <div className="mt-4 flex items-baseline justify-between gap-3 rounded-xl bg-[#F3F1EC] dark:bg-white/5 px-4 py-3">
                  <div>
                    <p className="text-[13px] font-semibold text-[#1C1B19] dark:text-white">
                      {term > 1 ? `${term}-year total` : "Annual total"}
                    </p>
                    {term > 1 && (
                      <p className="text-[10px] font-mono text-[#6B6762] dark:text-white/45 mt-0.5">
                        {fmtYr(finalTotal / term)} effective
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-[22px] font-semibold tracking-tight" style={{ color: "#A6832E" }}>
                    {fmt(finalTotal)}
                  </span>
                </div>

                {/* Itemised configuration (collapsed by default) */}
                {(seatTotal > 0 || addonTotal > 0 || infraTotal > 0) && (
                  <details className="mt-4 group">
                    <summary className="cursor-pointer list-none flex items-center justify-between text-[11px] font-mono font-semibold text-[#6B6762] dark:text-white/50 hover:text-[#1C1B19] dark:hover:text-white transition-colors">
                      <span>Itemised configuration</span>
                      <span className="transition-transform group-open:rotate-180">▾</span>
                    </summary>
                    <div className="mt-2 border-l-2 border-[#DDD8CE] dark:border-white/10 pl-3">
                      {infraTotal > 0 && (
                        <Row label="Hub container" sub={`${hubs} × ${fmt(hubRate)}`} amount={fmtYr(infraTotal)} />
                      )}
                      {SEATS.filter(s => seats[s.key] > 0).map(s => (
                        <Row
                          key={s.key}
                          label={s.label}
                          sub={`${seats[s.key]} × ${fmt(s.rate)}`}
                          amount={fmtYr(s.rate * seats[s.key])}
                        />
                      ))}
                      {ADDONS.filter(a => addons[a.key] > 0).map(a => (
                        <Row
                          key={a.key}
                          label={a.label}
                          sub={`${addons[a.key]} × ${fmt(a.rate)}`}
                          amount={fmtYr(a.rate * addons[a.key])}
                        />
                      ))}
                    </div>
                  </details>
                )}

                <a
                  href={mailtoHref}
                  className="mt-5 block w-full text-center py-3.5 px-4 bg-[#1E3A5F] hover:bg-[#1a3356] text-white text-[14px] font-semibold rounded-xl transition-colors"
                  style={{ textDecoration: "none" }}
                >
                  Request formal quote →
                </a>
                <p className="text-[10px] text-[#6B6762] dark:text-white/35 text-center leading-relaxed mt-2">
                  Reflects published list pricing and multi-year term discounts.<br />
                  Final contract may include negotiated terms.
                </p>
              </div>
            )}
          </aside>

        </div>
      </div>
    </section>
  );
}
