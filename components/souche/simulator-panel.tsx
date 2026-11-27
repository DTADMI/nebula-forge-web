"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ChartCanvas } from "@/components/souche/chart-canvas";
import { useI18n } from "@/lib/i18n";
import { localizeCharts } from "@/lib/souche/localize";
import { soucheTranslator } from "@/lib/souche/labels";
import {
  PRESETS,
  createDefaultFitnessCache,
  createEpidemic,
  createSimulation,
  epidemicCharts,
  chartsForRun,
  forageCharts,
  runForage,
  stepEpidemic,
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
type Mechanism = "selection" | "food" | "epidemic";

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

const PREWARM = { selection: 40, food: 30, epidemic: 30 } as const;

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
    if (mechanism === "selection") {
      setSelection((previous) =>
        previous.individuals.length === 0 ? previous : stepGeneration(previous, { cache: cacheRef.current })
      );
    } else if (mechanism === "food") {
      setFood((previous) => previous);
      setFood((previous) => runForage({ ...previous.config, days: previous.day + 1 }));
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
    cacheRef.current = createDefaultFitnessCache();
    if (mechanism === "selection") {
      const cache = createDefaultFitnessCache();
      let state = createSimulation(PRESETS[1]!.config);
      for (let index = 0; index < PREWARM.selection; index += 1) state = stepGeneration(state, { cache });
      setSelection(state);
    } else if (mechanism === "food") {
      setFood(runForage({ ...FOOD_CONFIG, days: PREWARM.food }));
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
    if (mechanism === "selection") return chartsForRun(selection);
    if (mechanism === "food") return forageCharts(food);
    return epidemicCharts(epidemic);
  }, [mechanism, selection, food, epidemic]);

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
    mechanism === "selection"
      ? t("souche.status.generation", { generation: String(selection.generation) }) +
        " · " +
        t("souche.status.population", { count: String(selection.individuals.length) })
      : mechanism === "food"
        ? t("souche.status.day", { day: String(food.day) }) +
          " · " +
          t("souche.status.population", { count: String(food.foragers.length) })
        : t("souche.status.day", { day: String(epidemic.history[epidemic.history.length - 1]?.day ?? 0) }) +
          " · " +
          t("souche.status.infected", { count: String(epidemic.history[epidemic.history.length - 1]?.infected ?? 0) });

  const tabs: Array<{ id: Mechanism; label: string }> = [
    { id: "selection", label: t("souche.tabs.selection") },
    { id: "food", label: t("souche.tabs.food") },
    { id: "epidemic", label: t("souche.tabs.epidemic") },
  ];

  return (
    <div className="flex flex-col gap-4">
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

      <div className="grid gap-5 lg:grid-cols-2">
        {charts.map((chart) => (
          <ChartCanvas key={chart.id} spec={chart} />
        ))}
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">{t("souche.notice")}</p>
    </div>
  );
}
