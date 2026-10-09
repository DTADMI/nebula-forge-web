"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ElectionScenario, UserProfile, ImpactEstimate } from "@/lib/simulator/elections/types";
import { computeAllParties, fmtMoney } from "@/lib/simulator/elections/engine";
import { PROVINCIAL_2026 } from "@/lib/simulator/elections/provincial-2026";
import { MUNICIPAL_2021 } from "@/lib/simulator/elections/municipal-2021";
import { MUNICIPAL_2025 } from "@/lib/simulator/elections/municipal-2025";
import { FEDERAL_2025 } from "@/lib/simulator/elections/federal-2025";
import { useI18n } from "@/lib/i18n";
import GlossaryTooltip from "@/components/ui/glossary-tooltip";
import { ResponsiveTable } from "@/components/ui/responsive-table";

const SCENARIOS: Record<string, ElectionScenario> = {
  "provincial-2026": PROVINCIAL_2026,
  "municipal-2021": MUNICIPAL_2021,
  "municipal-2025": MUNICIPAL_2025,
  "federal-2025": FEDERAL_2025,
};

/** Terme du glossaire lié à chaque catégorie (tooltip de définition + lien vers la page glossaire). */
const CATEGORY_GLOSSARY: Record<string, string> = {
  impots: "purchasing-power",
  logement: "social-housing",
  sante: "single-payer",
  famille: "universal-basic-services",
  transport: "public-transit",
  energie: "just-transition",
  environnement: "green-new-deal",
  economie: "social-roi",
  langue: "linguistic-rights",
  "taxes-foncieres": "purchasing-power",
  itinerance: "housing-first",
  securite: "alternatives-to-police",
  proprete: "commons",
  urbanisme: "urban-sprawl",
  aines: "social-roi",
};

const DEFAULT_PROFILE: UserProfile = {
  householdIncome: 60_000,
  adults: 2,
  housingStatus: "renter",
  monthlyHousingCost: 1200,
  childrenUnder5: 0,
  age: 35,
  region: "montreal",
  carsOwned: 1,
};

const LS_KEY = "election-simulator-profile";

function readProfile(): UserProfile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<UserProfile>) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function writeProfile(p: UserProfile) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(p));
  } catch {
    /* ignore quota errors */
  }
}

// ────────────────────────────────────────────────────────────────────────────
// PETITS COMPOSANTS
// ────────────────────────────────────────────────────────────────────────────

function Slider({
  label, value, min, max, step, unit = "", onChange, format,
}: {
  label: string; value: number; min: number; max: number; step: number; unit?: string;
  onChange: (v: number) => void; format?: (v: number) => string;
}) {
  const display = format ? format(value) : `${value.toLocaleString("fr-CA")}${unit}`;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <label className="text-gray-300 font-medium">{label}</label>
        <span className="tabular-nums text-gray-400 font-mono text-xs">{display}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        title={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-gray-700 rounded-full appearance-none cursor-pointer accent-royal-blue
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-royal-blue"
      />
    </div>
  );
}

function Segmented<T extends string | number>({
  label, value, options, onChange,
}: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-gray-300 font-medium">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button
            key={String(o.value)}
            onClick={() => onChange(o.value)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
              value === o.value
                ? "bg-royal-blue/20 border-royal-blue/50 text-white"
                : "bg-gray-800/50 border-gray-700/50 text-gray-400 hover:text-gray-200"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ConfidenceBadge({ confidence, locale }: { confidence: ImpactEstimate["confidence"]; locale: string }) {
  const map = {
    high: { label: locale === "fr" ? "Chiffrage solide" : "Solid estimate", cls: "bg-green-900/40 text-green-300 border-green-500/30" },
    medium: { label: locale === "fr" ? "Estimation" : "Estimate", cls: "bg-yellow-900/40 text-yellow-300 border-yellow-500/30" },
    low: { label: locale === "fr" ? "Approximatif" : "Rough", cls: "bg-gray-800/60 text-gray-400 border-gray-600/40" },
  } as const;
  const c = map[confidence];
  return <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${c.cls}`}>{c.label}</span>;
}

// ────────────────────────────────────────────────────────────────────────────
// COMPOSANT PRINCIPAL
// ────────────────────────────────────────────────────────────────────────────

export default function ElectionSimulator({ scenarioId }: { scenarioId: string }) {
  const { locale } = useI18n();
  const scenario = SCENARIOS[scenarioId] ?? PROVINCIAL_2026;
  const fr = locale === "fr";

  const [profile, setProfile] = useState<UserProfile>(readProfile);
  const [view, setView] = useState<"detail" | "compare">("detail");
  const [selectedPartyId, setSelectedPartyId] = useState<string>(scenario.parties[0]?.id ?? "");

  const update = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    setProfile((prev) => {
      const next = { ...prev, [key]: value };
      writeProfile(next);
      return next;
    });
  };

  const results = useMemo(() => computeAllParties(scenario.parties, profile), [scenario, profile]);
  const selected = results.find((r) => r.party.id === selectedPartyId) ?? results[0];

  const l = (t: { fr: string; en: string }) => (fr ? t.fr : t.en);
  const label = (t: { fr: string; en: string }) => l(t);

  const fmtIncome = (v: number) => `${Math.round(v / 1000)}k $/an`;

  const catLabel = (id: string) => {
    const c = scenario.categories.find((x) => x.id === id);
    if (!c) return id;
    const text = `${c.icon} ${label(c.label)}`;
    const term = CATEGORY_GLOSSARY[id];
    return term ? <GlossaryTooltip term={term}>{text}</GlossaryTooltip> : text;
  };

  return (
    <div className="space-y-8">
      {/* ── EN-TÊTE ── */}
      <header className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-royal-blue/20 to-purple-900/40 border border-royal-blue/30 px-3 py-1 text-xs font-medium text-royal-blue mb-2">
          🗳️ {l(scenario.jurisdiction)} · {l(scenario.electionDate)}
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{l(scenario.title)}</h1>
        <p className="text-sm text-gray-400 max-w-2xl mx-auto">{l(scenario.subtitle)}</p>
        <p className="text-xs text-gray-500 max-w-2xl mx-auto italic">{l(scenario.disclaimer)}</p>
      </header>

      {/* ── LIENS CROISÉS ENTRE SIMULATEURS ── */}
      <div className="flex flex-wrap justify-center gap-2 text-xs">
        {scenarioId !== "federal-2025" && (
          <Link href="/simulateur-federal" className="px-3 py-1.5 rounded-full bg-gray-800/50 border border-gray-700/50 text-gray-400 hover:text-gray-200 transition-colors">
            🍁 {fr ? "Fédéral (Canada 2025)" : "Federal (Canada 2025)"}
          </Link>
        )}
        {scenarioId !== "provincial-2026" && (
          <Link href="/simulateur-electoral" className="px-3 py-1.5 rounded-full bg-gray-800/50 border border-gray-700/50 text-gray-400 hover:text-gray-200 transition-colors">
            🗳️ {fr ? "Provincial (Québec 2026)" : "Provincial (Quebec 2026)"}
          </Link>
        )}
        {scenarioId !== "municipal-2025" && (
          <Link href="/simulateur-municipal-2025" className="px-3 py-1.5 rounded-full bg-gray-800/50 border border-gray-700/50 text-gray-400 hover:text-gray-200 transition-colors">
            🏙️ {fr ? "Municipal (Montréal 2025)" : "Municipal (Montreal 2025)"}
          </Link>
        )}
        {scenarioId !== "municipal-2021" && (
          <Link href="/simulateur-municipal" className="px-3 py-1.5 rounded-full bg-gray-800/50 border border-gray-700/50 text-gray-400 hover:text-gray-200 transition-colors">
            🏛️ {fr ? "Municipal (Montréal 2021)" : "Municipal (Montreal 2021)"}
          </Link>
        )}
        <Link href="/simulator" className="px-3 py-1.5 rounded-full bg-gray-800/50 border border-gray-700/50 text-gray-400 hover:text-gray-200 transition-colors">
          📊 {fr ? "Le simulateur de redistribution économique" : "The economic redistribution simulator"}
        </Link>
      </div>

      {/* ── VOTRE SITUATION ── */}
      <section className="bg-gray-900/50 rounded-xl border border-gray-800 p-4 md:p-6 space-y-4">
        <h2 className="text-sm font-semibold text-gray-300">
          {fr ? "👤 Votre situation personnelle" : "👤 Your personal situation"}
        </h2>
        <div className="grid md:grid-cols-2 gap-x-6 gap-y-4">
          <Slider label={fr ? "Revenu brut du ménage" : "Gross household income"} value={profile.householdIncome} min={15_000} max={200_000} step={1000} onChange={(v) => update("householdIncome", v)} format={fmtIncome} />
          <Slider label={fr ? "Loyer ou hypothèque + taxes (mensuel)" : "Rent or mortgage + taxes (monthly)"} value={profile.monthlyHousingCost} min={500} max={4000} step={50} onChange={(v) => update("monthlyHousingCost", v)} unit=" $/mois" />
          <Segmented label={fr ? "Statut d'habitation" : "Housing status"} value={profile.housingStatus} onChange={(v) => update("housingStatus", v)} options={[{ value: "renter", label: fr ? "Locataire" : "Renter" }, { value: "owner", label: fr ? "Propriétaire" : "Owner" }]} />
          <Segmented label={fr ? "Adultes" : "Adults"} value={profile.adults} onChange={(v) => update("adults", v)} options={[{ value: 1, label: "1" }, { value: 2, label: "2" }]} />
          <Slider label={fr ? "Enfants de moins de 5 ans" : "Children under 5"} value={profile.childrenUnder5} min={0} max={4} step={1} onChange={(v) => update("childrenUnder5", v)} />
          <Slider label={fr ? "Âge" : "Age"} value={profile.age} min={18} max={85} step={1} onChange={(v) => update("age", v)} unit=" ans" />
          <Slider label={fr ? "Voitures du ménage" : "Cars in household"} value={profile.carsOwned} min={0} max={3} step={1} onChange={(v) => update("carsOwned", v)} />
          <Segmented label={fr ? "Région" : "Region"} value={profile.region} onChange={(v) => update("region", v)} options={[
            { value: "montreal", label: fr ? "Montréal" : "Montreal" },
            { value: "urban", label: fr ? "Urbain (hors Mtl)" : "Urban (outside Mtl)" },
            { value: "rural", label: fr ? "Rural" : "Rural" },
          ]} />
        </div>
      </section>

      {/* ── SÉLECTEUR DE PARTI ── */}
      <section className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {scenario.parties.map((p) => (
            <button
              key={p.id}
              onClick={() => { setSelectedPartyId(p.id); setView("detail"); }}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all border ${
                selectedPartyId === p.id ? "text-white" : "text-gray-300 bg-gray-900/40 border-gray-800 hover:border-gray-600"
              }`}
              style={selectedPartyId === p.id ? { backgroundColor: p.color + "33", borderColor: p.color } : undefined}
            >
              <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ backgroundColor: p.color }} />
              {label(p.name)}
            </button>
          ))}
        </div>

        {/* Vue détail / comparatif */}
        <div className="flex gap-2">
          <button onClick={() => setView("detail")} className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${view === "detail" ? "bg-royal-blue text-white" : "bg-gray-800/50 text-gray-400"}`}>
            {fr ? "Détail du parti" : "Party detail"}
          </button>
          <button onClick={() => setView("compare")} className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${view === "compare" ? "bg-royal-blue text-white" : "bg-gray-800/50 text-gray-400"}`}>
            📊 {fr ? "Comparer tous les partis" : "Compare all parties"}
          </button>
        </div>
      </section>

      {/* ── VUE DÉTAIL ── */}
      {view === "detail" && selected && (
        <section className="space-y-4">
          {/* Carte du parti */}
          <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-5" style={{ borderLeft: `4px solid ${selected.party.color}` }}>
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
              <h2 className="text-lg font-bold">{label(selected.party.name)}</h2>
              <span className="text-sm text-gray-400">{label(selected.party.leader)}</span>
            </div>
            <p className="text-sm text-gray-300 mt-2">{label(selected.party.positioning)}</p>
            <p className="text-xs text-gray-500 italic mt-1">« {label(selected.party.tagline)} »</p>
            <ul className="mt-3 space-y-1">
              {selected.party.highlights.map((h, i) => (
                <li key={i} className="text-xs text-gray-400 flex items-start gap-2">
                  <span className="text-royal-blue">•</span>{label(h)}
                </li>
              ))}
            </ul>
          </div>

          {/* Total net */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className={`rounded-xl border p-4 ${selected.totalAnnualDollars >= 0 ? "bg-green-900/30 border-green-500/30" : "bg-red-900/30 border-red-500/30"}`}>
              <p className="text-xs text-gray-400">{fr ? "Impact net estimé (annuel)" : "Estimated net impact (annual)"}</p>
              <p className={`text-2xl font-bold tabular-nums ${selected.totalAnnualDollars >= 0 ? "text-green-300" : "text-red-300"}`}>
                {selected.totalAnnualDollars > 0 ? "+" : ""}{fmtMoney(selected.totalAnnualDollars)}
              </p>
              <p className="text-xs text-gray-500">{fr ? "Gain" : "Gain"} : {fmtMoney(selected.totalLow)} à {fmtMoney(selected.totalHigh)}</p>
            </div>
            <div className="rounded-xl border p-4 bg-gray-900/40 border-gray-800">
              <p className="text-xs text-gray-400">{fr ? "Mesures chiffrées" : "Quantified measures"}</p>
              <p className="text-2xl font-bold tabular-nums">{selected.quantifiedCount}/{selected.party.measures.length}</p>
              <p className="text-xs text-gray-500">{fr ? "le reste est qualitatif ou indirect" : "the rest is qualitative or indirect"}</p>
            </div>
            <div className="rounded-xl border p-4 bg-gray-900/40 border-gray-800">
              <p className="text-xs text-gray-400">{fr ? "Situation simulée" : "Simulated situation"}</p>
              <p className="text-sm font-semibold mt-1">{fr ? "Revenu" : "Income"} : {fmtIncome(profile.householdIncome)}</p>
              <p className="text-sm font-semibold">{profile.housingStatus === "renter" ? (fr ? "Locataire" : "Renter") : (fr ? "Propriétaire" : "Owner")} · {profile.monthlyHousingCost} $/mois</p>
            </div>
          </div>

          {/* Liste des mesures */}
          <div className="space-y-3">
            {selected.lines.map(({ measure, impact }) => (
              <div key={measure.id} className="bg-gray-900/40 rounded-xl border border-gray-800 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-200 flex items-center gap-2 flex-wrap">
                      <span>
                      {measure.glossary || CATEGORY_GLOSSARY[measure.category] ? (
                        <GlossaryTooltip term={measure.glossary ?? CATEGORY_GLOSSARY[measure.category]}>
                          {label(measure.label)}
                        </GlossaryTooltip>
                      ) : (
                        label(measure.label)
                      )}
                    </span>
                      <ConfidenceBadge confidence={impact.confidence} locale={locale} />
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">{catLabel(measure.category)}</p>
                    <p className="text-sm text-gray-400 mt-2">{label(measure.description)}</p>
                  </div>
                  <div className={`shrink-0 text-right ${impact.annualDollars > 0 ? "text-green-400" : impact.annualDollars < 0 ? "text-red-400" : "text-gray-500"}`}>
                    <p className="font-bold tabular-nums text-base">
                      {impact.annualDollars > 0 ? "+" : ""}{impact.annualDollars === 0 ? "-" : fmtMoney(impact.annualDollars)}
                    </p>
                    {impact.annualDollars !== 0 && (
                      <p className="text-[10px] text-gray-500">{fmtMoney(impact.low)} à {fmtMoney(impact.high)}</p>
                    )}
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-2 border-t border-gray-800 pt-2 italic">💡 {label(impact.note)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── VUE COMPARATIF ── */}
      {view === "compare" && (
        <section className="space-y-4">
          <ResponsiveTable
            label={fr ? "Comparatif des partis" : "Party comparison"}
            variant="dark"
            wrapperClassName="rounded-xl border border-gray-800"
            className="w-full text-sm"
          >
              <thead>
                <tr className="bg-gray-900/70 text-gray-400 text-xs">
                  <th className="text-left p-3 font-medium">{fr ? "Parti" : "Party"}</th>
                  <th className="text-right p-3 font-medium">{fr ? "Impact net estimé" : "Net impact"}</th>
                  <th className="text-right p-3 font-medium">{fr ? "Fourchette" : "Range"}</th>
                  <th className="text-right p-3 font-medium">{fr ? "Mesures chiffrées" : "Quantified"}</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.party.id} className="border-t border-gray-800 hover:bg-gray-800/30">
                    <td className="p-3">
                      <button onClick={() => { setSelectedPartyId(r.party.id); setView("detail"); }} className="font-semibold text-gray-200 hover:underline flex items-center gap-2">
                        <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: r.party.color }} />
                        {label(r.party.name)}
                      </button>
                    </td>
                    <td className={`p-3 text-right font-bold tabular-nums ${r.totalAnnualDollars > 0 ? "text-green-400" : r.totalAnnualDollars < 0 ? "text-red-400" : "text-gray-400"}`}>
                      {r.totalAnnualDollars > 0 ? "+" : ""}{fmtMoney(r.totalAnnualDollars)}
                    </td>
                    <td className="p-3 text-right text-gray-400 tabular-nums text-xs">{fmtMoney(r.totalLow)} à {fmtMoney(r.totalHigh)}</td>
                    <td className="p-3 text-right text-gray-400 tabular-nums">{r.quantifiedCount}/{r.party.measures.length}</td>
                  </tr>
                ))}
              </tbody>
          </ResponsiveTable>
          <p className="text-xs text-gray-500 italic">
            {fr
              ? "Astuce : bougez les curseurs de votre situation (revenu, logement, voitures, enfants) et regardez quel parti vous avantage le plus. Les impacts qualitatifs (santé, environnement, langue) ne sont pas comptés en dollars mais comptent dans votre vie."
              : "Tip: move your situation sliders (income, housing, cars, children) and watch which party benefits you most. Qualitative impacts (health, environment, language) aren't counted in dollars but still matter in your life."}
          </p>
        </section>
      )}

      {/* ── SOURCES ── */}
      <section className="border-t border-gray-800 pt-4">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">{fr ? "Sources" : "Sources"}</h3>
        <ul className="space-y-1">
          {scenario.sources.map((s, i) => (
            <li key={i} className="text-xs">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-royal-blue hover:underline">{s.label}</a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
