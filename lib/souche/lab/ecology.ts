/**
 * Ecologie minimale : les briques posees jusqu'ici, composees dans une boucle.
 *
 * POURQUOI HORS DU MOTEUR DE PRODUCTION
 * Le moteur `stepGeneration` porte la reference de conformite. Y brancher six briques d'un
 * coup, sans mesure, serait exactement ce que la regle 7 interdit. Cette ecologie est donc un
 * BANC D'ESSAI : elle compose energie, biomes, memoire et confiance, elle est deterministe,
 * elle est mesuree, et elle ne touche ni la conformite ni la production.
 *
 * Ce qu'elle verifie, et qui n'etait verifie nulle part : les briques se composent-elles, et
 * a quel cout ? Un laboratoire dont les modules passent leurs tests mais dont la composition
 * s'effondre n'a pas de laboratoire, il a une bibliotheque.
 */
import { metabolicRate, type Body } from "./body-and-senses";
import { GENERALIST, availableAt, type Patch, type Specialisation } from "./biomes";
import { remember, type Memory } from "./interaction-memory";
import { ENERGY_COST } from "./energy";
import { emitSignal, receiveSignal, type Signal } from "./signals";

export interface EcoAgent {
  id: number;
  body: Body;
  specialisation: Specialisation;
  kcal: number;
  alive: boolean;
  /** 0 = partage, 1 = vole. Heritable, avec mutation. */
  greed: number;
  memory: Memory;
  grudges: Map<number, number>;
  /**
   * Partenaires rencontres depuis la derniere naissance. Un individu qui ne rencontre personne
   * ne se reproduit pas : c'est le COUT DE L'IMMOBILITE, et sans lui l'embuscade est toujours
   * l'optimum (lecon d'une simulation publique ou le predateur est devenu une pierre).
   */
  met: Set<number>;
  /** Mobile ou immobile : l'immobile paie moins, mais atteint moins de ressource. */
  mobile: boolean;
}

export interface EcologyConfig {
  patch: Patch;
  seasonLengthDays: number;
  seasonAmplitude: number;
  /** Energie maximale qu'un patch rend par jour et par individu. */
  patchYield: number;
  reproductionKcal: number;
  startingKcal: number;
  density: number;
}

export interface EcologyCounters {
  births: number;
  deaths: number;
  shares: number;
  steals: number;
  steps: number;
  /** Signaux emis, mensonges emis, et mensonges demasques : la coordination se mesure. */
  signals: number;
  deceptions: number;
  caught: number;
}

export interface EcologyState {
  agents: EcoAgent[];
  day: number;
  counters: EcologyCounters;
  seed: number;
  config: EcologyConfig;
}

function rngFrom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createEcology(input: { config: EcologyConfig; seed: number; population: number }): EcologyState {
  const agents: EcoAgent[] = [];
  for (let id = 0; id < input.population; id += 1) {
    agents.push({
      id,
      body: { massKg: 0.5 + (id % 5) * 0.4, baseKcalPerKg: 70 },
      specialisation: GENERALIST,
      kcal: input.config.startingKcal,
      alive: true,
      greed: ((id * 37) % 100) / 100,
      memory: new Map(),
      grudges: new Map(),
      met: new Set<number>(),
      mobile: id % 4 !== 0,
    });
  }
  return {
    agents,
    day: 0,
    counters: { births: 0, deaths: 0, shares: 0, steals: 0, steps: 0, signals: 0, deceptions: 0, caught: 0 },
    seed: input.seed,
    config: input.config,
  };
}

/** Un pas : ressource du jour, rencontres, metabolisme, morts et naissances. */
export function stepEcology(state: EcologyState): EcologyState {
  const rng = rngFrom(state.seed + state.day * 7919);
  const living = state.agents.filter((agent) => agent.alive);
  if (living.length === 0) return { ...state, day: state.day + 1, counters: { ...state.counters, steps: state.counters.steps + 1 } };

  // 1. Ressource du jour, partagee entre les vivants : c'est ce qui rend la densite decisive.
  const available = availableAt(GENERALIST, state.config.patch, state.day, state.config.seasonLengthDays, state.config.seasonAmplitude) * state.config.patchYield;
  const perHead = available / living.length;

  // 2. Rencontres : le geste depend de la cupidite ET du budget. Un agent qui n'a pas de quoi
  //    aider ne peut pas aider : il subit ou il vole. C'est le lien mesure dans
  //    `costed-trust.ts`, transporte dans l'ecologie pour que les couts y decident aussi.
  const pairs = Math.max(1, Math.floor(living.length / 2));
  for (let index = 0; index < pairs; index += 1) {
    const a = living[Math.floor(rng() * living.length)]!;
    const b = living[Math.floor(rng() * living.length)]!;
    if (a.id === b.id || !a.alive || !b.alive) continue;
    a.met.add(b.id);
    b.met.add(a.id);

    const wantsToSteal = (agent: EcoAgent) => rng() < agent.greed;
    const aSteals = wantsToSteal(a) && canPay(a, ENERGY_COST.attack);
    const bSteals = wantsToSteal(b) && canPay(b, ENERGY_COST.attack);
    // Un agent sans les moyens d'attaquer tente quand meme un partage : la contrainte ne le
    // rend pas meilleur, elle le rend inoffensif.
    const aShares = !wantsToSteal(a) ? canPay(a, ENERGY_COST.help) : false;

    if (aSteals || bSteals) {
      const thief = aSteals ? a : b;
      const victim = aSteals ? b : a;
      const loot = Math.min(victim.kcal * 0.2, perHead);
      thief.kcal += loot;
      thief.kcal = Math.max(0, thief.kcal - ENERGY_COST.attack);
      victim.kcal = Math.max(0, victim.kcal - loot);
      state.counters.steals += 1;
      remember(victim.memory, victim.id, thief.id, state.day, "bad");
      victim.grudges.set(thief.id, (victim.grudges.get(thief.id) ?? 0) + 1);
      if (victim.kcal <= 0) {
        victim.alive = false;
        state.counters.deaths += 1;
      }
    } else if (aShares) {
      a.kcal = Math.max(0, a.kcal - ENERGY_COST.help);
      b.kcal += 20;
      state.counters.shares += 1;
      remember(a.memory, a.id, b.id, state.day, "good");
      remember(b.memory, b.id, a.id, state.day, "good");
    } else {
      // rien : ni moyens d'attaquer, ni moyens d'aider
      state.counters.shares += 0;
    }
  }

  // 2bis. SIGNAL : un agent qui a de la ressource l'annonce, et paie pour le dire. Le message
  //    coute, donc il n'est pas gratuit de mentir ; un voisin peut le demasquer.
  const emitters = living.filter((agent) => agent.alive).slice(0, Math.min(3, living.length));
  for (const emitter of emitters) {
    const honest = emitter.kcal >= perHead * 2;
    const emission = emitSignal({ id: state.counters.signals + 1, emitter: emitter.id, kind: "food-here", honest, kcal: emitter.kcal, day: state.day });
    if (!emission.signal) continue;
    emitter.kcal = emission.kcal;
    state.counters.signals += 1;
    if (!honest) state.counters.deceptions += 1;
    const listener = living.find((agent) => agent.id !== emitter.id && agent.alive);
    if (listener) {
      const reception = receiveSignal({ signal: emission.signal as Signal, verified: true, rng });
      if (reception.caught) {
        state.counters.caught += 1;
        emitter.kcal = Math.max(0, emitter.kcal - reception.penalty);
      } else if (reception.follows && emission.signal.honest) {
        listener.kcal += 10;
      }
    }
  }

  // 3. Metabolisme, et la mort comme conséquence arithmétique.
  for (const agent of living) {
    // Les unites sont JOURNALIERES des deux cotes : `metabolicRate` est une depense par jour,
    // et `perHead` aussi. Diviser l'un par 365 et pas l'autre etait une erreur d'unite qui
    // rendait la famine impossible (mesure : la population ne bougeait pas avec 40 kcal/jour
    // pour quarante agents).
    // L'immobile atteint moins de ressource (il ne va pas la chercher) mais paie moins : c'est
    // un compromis, pas un avantage gratuit.
    const income = perHead * (agent.mobile ? 1 : 0.55);
    const upkeep = metabolicRate(agent.body) * (agent.mobile ? 1 : 0.85);
    agent.kcal += income - upkeep;
    if (agent.kcal <= 0) {
      agent.alive = false;
      agent.kcal = 0;
      state.counters.deaths += 1;
    }
  }

  // 4. Reproduction : il faut payer, donc la croissance depend de la ressource, pas d'une regle.
  for (const agent of living) {
    if (!agent.alive || agent.kcal < state.config.reproductionKcal) continue;
    // Sans rencontre, pas de reproduction : un immobile qui rencontre par hasard peut encore
    // se reproduire, mais un immobile qui ne rencontre personne ne laisse rien.
    if (agent.met.size === 0) continue;
    agent.kcal -= state.config.reproductionKcal;
    const child: EcoAgent = {
      id: state.agents.length,
      body: { massKg: agent.body.massKg * (0.9 + rng() * 0.2), baseKcalPerKg: agent.body.baseKcalPerKg },
      specialisation: agent.specialisation,
      kcal: state.config.startingKcal / 2,
      alive: true,
      greed: Math.min(1, Math.max(0, agent.greed + (rng() - 0.5) * 0.1)),
      memory: new Map(),
      grudges: new Map(),
      met: new Set<number>(),
      mobile: agent.mobile,
    };
    state.agents.push(child);
    state.counters.births += 1;
  }

  // Les rencontres sont oubliees apres usage : c'est le cout de l'immobilite qui compte, pas
  // un stock de rencontres accumulees.
  for (const agent of state.agents) agent.met.clear();

  return { ...state, day: state.day + 1, counters: { ...state.counters, steps: state.counters.steps + 1 } };
}

/** Peut-il payer ce geste ? Le budget est lu, pas suppose. */
function canPay(agent: EcoAgent, cost: number): boolean {
  return agent.alive && agent.kcal >= cost;
}

export function aliveCount(state: EcologyState): number {
  return state.agents.filter((agent) => agent.alive).length;
}

/** Empreinte d'etat : deux executions de meme graine doivent la donner identique. */
export function ecologyFingerprint(state: EcologyState): string {
  return state.agents
    .filter((agent) => agent.alive)
    .map((agent) => `${agent.id}:${agent.kcal.toFixed(3)}:${agent.greed.toFixed(3)}`)
    .sort()
    .join("|");
}

export function runEcology(state: EcologyState, steps: number): EcologyState {
  let current = state;
  for (let index = 0; index < steps; index += 1) current = stepEcology(current);
  return current;
}
