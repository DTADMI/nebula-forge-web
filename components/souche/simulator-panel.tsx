"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ChartCanvas } from "@/components/souche/chart-canvas";
import { ColonyStage } from "@/components/souche/colony-stage";
import { EvolutionLab } from "@/components/souche/evolution-lab";
import { useI18n } from "@/lib/i18n";
import { localizeCharts } from "@/lib/souche/localize";
import { soucheTranslator } from "@/lib/souche/labels";
import {
  LV_PRESETS,
  PRESETS,
  createDefaultFitnessCache,
  createEpidemic,
  createLv,
  createSimulation,
  epidemicCharts,
  lvCharts,
  runLv,
  chartsForRun,
  forageCharts,
  runForage,
  stepEpidemic,
  stepLv,
  stepGeneration,
  type ChartSpec,
  type EpidemicState,
  type ForageConfig,
  type SimulationState,
} from "@/lib/souche/engine";

/**
 * Demonstration du moteur de Souche dans la vitrine.
 *
 * POURQUOI TROIS MECANISMES ET PAS UN
 * La vitrine doit montrer la DEMARCHE du studio : un mecanisme isole, une consequence
 * observee, et la preuve que le resultat se lit. Un seul graphique ne montrerait qu'une
 * image ; trois, avec leurs commandes, montrent un instrument.
 *
 * CE QUI N'EST PAS ICI, VOLONTAIREMENT
 * Pas d'editeur de configuration, pas d'export, pas de partage : ce sont les fonctions du
 * produit complet, dans son depot. Ici, la vitrine montre et renvoie au produit (lien en
 * bas de panneau), pour ne pas entretenir deux interfaces concurrentes.
 */
type Mechanism = "selection" | "food" | "ecology" | "epidemic" | "colony" | "lab";

const FOOD_CONFIG: ForageConfig = {
  seed: 5,
  initialPopulation: 60,
  foodPerDay: 120,
  foodEnergy: 6,
  moveCost: 0.05,
  halfSaturation: 5,
  mutationSigma: 0.05,
  initialEnergy: 12,
  initialTraitMean: 1.5,
  days: 240,
};

const EPIDEMIC_CONFIG = {
  seed: 7,
  population: 500,
  initialInfected: 3,
  contactsPerDay: 6,
  transmission: 0.1,
  infectiousDays: 7,
  days: 365,
};

/**
 * Pas deja parcourus a l'ouverture. Pour l'ecologie, 600 pas (dt = 0,05, soit 30 unites de
 * temps) : sans cela, la premiere image ne montre qu'une ligne droite et le cycle - le fait
 * a observer - resterait invisible.
 */
const PREWARM = { selection: 40, food: 30, ecology: 600, epidemic: 30 } as const;

/** Un clic sur « pas a pas » avance d'une unite de temps, pas d'un pas de calcul. */
const ECOLOGY_STEPS_PER_ACTION = 20;

/**
 * Scenario ecologique : les parametres du module `lv`, choisis pour un cycle lisible.
 * Mesure (voir souche : docs/technical/architecture.md 8.6) : avec ces taux, K = 3000 donne
 * un cycle d'amplitude ~4x ; en dessous, les oscillations s'amortissent vers l'equilibre.
 */

export function SimulatorPanel() {
  const { t, locale: activeLocale } = useI18n();
  const [mechanism, setMechanism] = useState<Mechanism>("selection");
  const [running, setRunning] = useState(false);

  // Le cache est cree DANS l'initialiseur : lire une ref pendant le rendu est un defaut
  // (regle react-hooks/refs), et la ref ne sert qu'aux pas suivants.
  const cacheRef = useRef(createDefaultFitnessCache());
  const [selection, setSelection] = useState<SimulationState>(() => {
    const cache = createDefaultFitnessCache();
    let state = createSimulation(PRESETS[1]!.config);
    for (let index = 0; index < PREWARM.selection; index += 1) state = stepGeneration(state, { cache });
    return state;
  });
  const [food, setFood] = useState(() => runForage({ ...FOOD_CONFIG, days: PREWARM.food }));
  const [ecology, setEcology] = useState(() => runLv({ ...LV_PRESETS[0]!.config, steps: PREWARM.ecology }));
  const [epidemic, setEpidemic] = useState<EpidemicState>(() => {
    let state = createEpidemic(EPIDEMIC_CONFIG);
    for (let day = 0; day < PREWARM.epidemic; day += 1) {
      const last = state.history[state.history.length - 1];
      if (!last || last.infected === 0) break;
      state = stepEpidemic(state);
    }
    return state;
  });

  const advance = useCallback(() => {
    if (mechanism === "colony" || mechanism === "lab") return;
    if (mechanism === "selection") {
      setSelection((previous) =>
        previous.individuals.length === 0 ? previous : stepGeneration(previous, { cache: cacheRef.current })
      );
    } else if (mechanism === "food") {
      setFood((previous) => runForage({ ...previous.config, days: previous.day + 1 }));
    } else if (mechanism === "ecology") {
      setEcology((previous) => {
        if (previous.prey === 0 && previous.predators === 0) return previous;
        let next = previous;
        for (let index = 0; index < ECOLOGY_STEPS_PER_ACTION; index += 1) next = stepLv(next);
        return next;
      });
    } else {
      setEpidemic((previous) => {
        const last = previous.history[previous.history.length - 1];
        return !last || last.infected === 0 ? previous : stepEpidemic(previous);
      });
    }
  }, [mechanism]);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    const tick = () => {
      advance();
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [running, advance]);

  const reset = useCallback(() => {
    setRunning(false);
    if (mechanism === "colony" || mechanism === "lab") return;
    cacheRef.current = createDefaultFitnessCache();
    if (mechanism === "selection") {
      const cache = createDefaultFitnessCache();
      let state = createSimulation(PRESETS[1]!.config);
      for (let index = 0; index < PREWARM.selection; index += 1) state = stepGeneration(state, { cache });
      setSelection(state);
    } else if (mechanism === "food") {
      setFood(runForage({ ...FOOD_CONFIG, days: PREWARM.food }));
    } else if (mechanism === "ecology") {
      setEcology(runLv({ ...LV_PRESETS[0]!.config, steps: PREWARM.ecology }));
    } else {
      let state = createEpidemic(EPIDEMIC_CONFIG);
      for (let day = 0; day < PREWARM.epidemic; day += 1) {
        const last = state.history[state.history.length - 1];
        if (!last || last.infected === 0) break;
        state = stepEpidemic(state);
      }
      setEpidemic(state);
    }
  }, [mechanism]);

  const rawCharts: ChartSpec[] = useMemo(() => {
    if (mechanism === "colony" || mechanism === "lab") return [];
    if (mechanism === "selection") return chartsForRun(selection);
    if (mechanism === "food") return forageCharts(food);
    if (mechanism === "ecology") return lvCharts(ecology);
    return epidemicCharts(epidemic);
  }, [mechanism, selection, food, ecology, epidemic]);

  const locale = activeLocale === "en" ? "en" : "fr";
  // Les notes des graphiques portent des valeurs du scenario (« capacite de charge : 120
  // nourritures par jour »). Sans contexte, elles afficheraient zero : une note fausse est
  // pire que pas de note.
  const context = useMemo(() => {
    if (mechanism === "food") return { foodPerDay: food.config.foodPerDay };
    if (mechanism === "epidemic") {
      const { transmission, contactsPerDay, infectiousDays } = EPIDEMIC_CONFIG;
      return { r0: transmission * contactsPerDay * infectiousDays };
    }
    return {};
  }, [mechanism, food.config.foodPerDay]);
  const charts = useMemo(
    () => localizeCharts(rawCharts, soucheTranslator(locale), context),
    [rawCharts, locale, context]
  );

  const status =
    mechanism === "colony" || mechanism === "lab"
      ? ""
      : mechanism === "selection"
      ? t("souche.status.generation", { generation: String(selection.generation) }) +
        " · " +
        t("souche.status.population", { count: String(selection.individuals.length) })
      : mechanism === "food"
        ? t("souche.status.day", { day: String(food.day) }) +
          " · " +
          t("souche.status.population", { count: String(food.foragers.length) })
        : mechanism === "ecology"
          ? t("souche.status.step", { step: String(ecology.step) }) +
            " · " +
            t("souche.status.counts", { prey: String(Math.round(ecology.prey)), predators: String(Math.round(ecology.predators)) })
          : t("souche.status.day", { day: String(epidemic.history[epidemic.history.length - 1]?.day ?? 0) }) +
            " · " +
            t("souche.status.infected", { count: String(epidemic.history[epidemic.history.length - 1]?.infected ?? 0) });

  const scenario = PRESETS.findIndex((preset) => preset.config.seed === selection.config.seed);

  const tabs: Array<{ id: Mechanism; label: string }> = [
    { id: "colony", label: t("souche.tabs.colony") },
    { id: "lab", label: t("souche.tabs.lab") },
    { id: "selection", label: t("souche.tabs.selection") },
    { id: "food", label: t("souche.tabs.food") },
    { id: "ecology", label: t("souche.tabs.ecology") },
    { id: "epidemic", label: t("souche.tabs.epidemic") },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      {mechanism === "selection" ? (
        <label className="flex max-w-full flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">{t("souche.controls.scenario")}</span>
          <select
            className="max-w-[70vw] min-w-0 rounded-md border border-border bg-card px-2 py-1 text-sm text-foreground"
            value={scenario >= 0 ? scenario : 0}
            onChange={(event) => {
              const chosen = PRESETS[Number(event.target.value)];
              if (!chosen) return;
              setRunning(false);
              const cache = createDefaultFitnessCache();
              let state = createSimulation(chosen.config);
              for (let index = 0; index < PREWARM.selection; index += 1) state = stepGeneration(state, { cache });
              setSelection(state);
            }}
            title={t("souche.controls.scenarioHint")}
          >
            {PRESETS.map((preset, index) => (
              <option key={preset.id} value={index}>
                {(() => {
                  const translator = soucheTranslator(locale);
                  return translator.has(`preset.${preset.id}.label`) ? translator.td(`preset.${preset.id}.label`) : preset.label;
                })()}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <div className="flex flex-wrap items-center gap-1" role="group" aria-label={t("souche.tabsLabel")}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={mechanism === tab.id}
            onClick={() => {
              setMechanism(tab.id);
              setRunning(false);
            }}
            title={tab.label}
            className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
              mechanism === tab.id
                ? "border-royal-blue bg-royal-blue/10 text-foreground"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mechanism === "colony" ? (
        <ColonyStage />
      ) : mechanism === "lab" ? (
        <EvolutionLab />
      ) : (
        <>
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card px-2 py-2">
        <button
          type="button"
          onClick={() => setRunning((value) => !value)}
          aria-pressed={running}
          title={running ? t("souche.controls.pause") : t("souche.controls.play")}
          className="rounded-md border border-royal-blue px-3 py-1.5 text-sm font-medium text-foreground"
        >
          {running ? t("souche.controls.pause") : t("souche.controls.play")}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            advance();
          }}
          title={t("souche.controls.step")}
          className="rounded-md border border-border px-3 py-1.5 text-sm"
        >
          {t("souche.controls.step")}
        </button>
        <button
          type="button"
          onClick={reset}
          title={t("souche.controls.reset")}
          className="rounded-md border border-border px-3 py-1.5 text-sm"
        >
          {t("souche.controls.reset")}
        </button>
        <p className="text-xs text-muted-foreground" role="status" aria-live="polite">
          {status}
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="grid gap-5 lg:grid-cols-2">
          {charts.map((chart) => (
            <ChartCanvas key={chart.id} spec={chart} />
          ))}
        </div>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">{t("souche.notice")}</p>
        </>
      )}
    </div>
  );
}
