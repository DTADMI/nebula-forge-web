/**
 * Confiance AVEC un budget : le cout entre enfin dans la decision.
 *
 * POURQUOI CE MODULE EXISTE
 * La mesure precedente a montre que nos couts energetiques ne decidaient rien : en les
 * multipliant de 0,5 a 4, le gagnant du tournoi de confiance ne changeait jamais. La raison est
 * simple et humiliante : le modele de confiance ne consultait pas le budget. Un cout que rien ne
 * lit n'est pas un cout, c'est une case dans un fichier.
 *
 * Ici, chaque agent paie ses gestes. Un agent sans energie ne peut ni aider, ni punir : il peut
 * seulement subir ou voler. C'est ce qui relie le budget a la strategie, donc ce qui rend une
 * calibration signifiante.
 */
import { PAYOFF, type Agent, type Move, type StrategyKind, createAgent } from "./trust";
import { canSpend, ENERGY_COST, type EnergyAction } from "./energy";

export interface CostedAgent extends Agent {
  kcal: number;
  /** Nombre de gestes refuses faute d'energie : la contrainte doit etre visible. */
  refusals: number;
}

export function createCostedAgent(id: number, strategy: StrategyKind, kcal = 500): CostedAgent {
  return { ...createAgent(id, strategy), kcal, refusals: 0 };
}

/** Cout d'un geste de confiance, en clair : partager et punir ne sont pas gratuits. */
export function moveCost(move: Move, retaliate: boolean): { action: EnergyAction; kcal: number } {
  if (move === "share") return { action: retaliate ? "reward" : "help", kcal: ENERGY_COST[retaliate ? "reward" : "help"] };
  return { action: retaliate ? "punish" : "attack", kcal: ENERGY_COST[retaliate ? "punish" : "attack"] };
}

export function chooseCostedMove(agent: CostedAgent, partner: number, generosity = 0.1, rng: () => number = () => 0.5): Move {
  const grudge = agent.grudges.get(partner) ?? 0;
  let wanted: Move;
  switch (agent.strategy) {
    case "always-share":
      wanted = "share";
      break;
    case "always-steal":
      wanted = "steal";
      break;
    case "grudger":
      wanted = grudge > 0 ? "steal" : "share";
      break;
    default: {
      // reciprocateur : partage par defaut, vole apres un vol, sauf pardon
      wanted = grudge === 0 ? "share" : rng() < generosity ? "share" : "steal";
    }
  }
  const cost = moveCost(wanted, grudge > 0);
  const state = { kcal: agent.kcal, alive: agent.kcal > 0 };
  if (canSpend(state, cost.action)) return wanted;
  // Faute de moyens : on ne peut pas partager, donc on vole. L'affame ne choisit pas sa morale,
  // il choisit ce qu'il peut payer, et c'est exactement ce qu'un budget doit produire.
  agent.refusals += 1;
  return "steal";
}

export function playCostedRound(a: CostedAgent, b: CostedAgent, rng: () => number = () => 0.5, generosity = 0.1): void {
  const moveA = chooseCostedMove(a, b.id, generosity, rng);
  const moveB = chooseCostedMove(b, a.id, generosity, rng);
  const [gainA, gainB] = PAYOFF[moveA][moveB];
  a.score += gainA;
  b.score += gainB;
  // L'energie suit les gestes: seul compte ce qui a ete fait, pas ce qui etait souhaite.
  a.kcal = Math.max(0, a.kcal - moveCost(moveA, (a.grudges.get(b.id) ?? 0) > 0).kcal);
  b.kcal = Math.max(0, b.kcal - moveCost(moveB, (b.grudges.get(a.id) ?? 0) > 0).kcal);
  if (moveB === "steal") a.grudges.set(b.id, (a.grudges.get(b.id) ?? 0) + 1);
  if (moveA === "steal") b.grudges.set(a.id, (b.grudges.get(a.id) ?? 0) + 1);
  a.repeats += 1;
  b.repeats += 1;
}

export interface CostedOutcome {
  ranking: Array<{ strategy: StrategyKind; score: number }>;
  refusals: Record<StrategyKind, number>;
  /** Energie initiale insuffisante pour un geste : la contrainte a-t-elle mordu ? */
  constrained: boolean;
  /** Agents tombes a zero energie : ils ne jouent plus. */
  exhausted: Record<StrategyKind, number>;
}

/** Tournoi en face-a-face repete, avec un budget d'energie par agent. */
export function costedTournament(input: {
  strategies: StrategyKind[];
  rounds: number;
  startingKcal: number;
  generosity?: number;
}): CostedOutcome {
  const agents = input.strategies.map((strategy, index) => createCostedAgent(index, strategy, input.startingKcal));
  for (let i = 0; i < agents.length; i += 1) {
    for (let j = i; j < agents.length; j += 1) {
      for (let round = 0; round < input.rounds; round += 1) {
        // Un agent a zero energie ne joue plus : il est sorti, pas en pause.
        if (agents[i]!.kcal <= 0 || agents[j]!.kcal <= 0) break;
        playCostedRound(agents[i]!, agents[j]!, () => 0.5, input.generosity ?? 0.1);
      }
    }
  }
  const refusals = { "always-share": 0, "always-steal": 0, reciprocator: 0, grudger: 0 } as Record<StrategyKind, number>;
  const scores = { "always-share": 0, "always-steal": 0, reciprocator: 0, grudger: 0 } as Record<StrategyKind, number>;
  for (const agent of agents) {
    refusals[agent.strategy] += agent.refusals;
    scores[agent.strategy] += agent.score;
  }
  const exhausted = { "always-share": 0, "always-steal": 0, reciprocator: 0, grudger: 0 } as Record<StrategyKind, number>;
  for (const agent of agents) if (agent.kcal <= 0) exhausted[agent.strategy] += 1;
  const ranking = (Object.entries(scores) as Array<[StrategyKind, number]>)
    .map(([strategy, score]) => ({ strategy, score }))
    .sort((x, y) => y.score - x.score);
  return { ranking, refusals, exhausted, constrained: Object.values(refusals).some((count) => count > 0) };
}
