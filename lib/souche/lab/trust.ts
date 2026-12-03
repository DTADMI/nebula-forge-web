/**
 * Confiance : partager ou voler, et les trois conditions pour que la confiance tienne.
 *
 * D'OU VIENT CE MODULE
 * Une simulation publique (60 creatures, une regle : partager ou voler) montre trois choses,
 * et elles sont verifiables :
 * - les voleurs prennent le dessus AU DEBUT, puis disparaissent ;
 * - la strategie qui finit par dominer ne gagne AUCUN combat ;
 * - il n'y a pas de gentil gagnant : c'est la reciprocite qui tient, et elle a besoin de trois
 *   conditions.
 *
 * La matrice de gains est celle de la simulation, et elle se lit comme un dilemme du
 * prisonnier : partage/partage = 3 et 3 ; vol/vol = 1 et 1 (le plus gros est perdu dans la
 * bagarre) ; vol contre partage = 5 pour le voleur, 0 pour la dupe.
 *
 * POURQUOI CE MODULE PLUTOT QU'UN TRAIT « CONFIANCE »
 * Un trait de confiance ne peut pas etre perdu, donc il ne peut pas etre selectionne. Ici, la
 * confiance est une CONSEQUENCE : repetition des rencontres, memoire du partenaire, et une
 * marge de pardon. Retire une des trois, et la cooperation s'effondre : c'est ce que les tests
 * verifient au lieu de l'affirmer.
 */
export type Move = "share" | "steal";

/** Gains [acteur, partenaire] pour chaque couple de coups. */
export const PAYOFF: Record<Move, Record<Move, [number, number]>> = {
  share: { share: [3, 3], steal: [0, 5] },
  steal: { share: [5, 0], steal: [1, 1] },
};

export type StrategyKind = "always-share" | "always-steal" | "reciprocator" | "grudger";

export interface Agent {
  id: number;
  strategy: StrategyKind;
  score: number;
  /** Memoire : partenaire -> nombre de vols subis. */
  grudges: Map<number, number>;
  /** Nombre de rencontres repetees avec le meme partenaire. */
  repeats: number;
}

export function createAgent(id: number, strategy: StrategyKind): Agent {
  return { id, strategy, score: 0, grudges: new Map(), repeats: 0 };
}

/** Le coup choisi, selon la strategie et la memoire du partenaire. */
export function chooseMove(agent: Agent, partner: number, generosity = 0.1, rng: () => number = () => 0.5): Move {
  switch (agent.strategy) {
    case "always-share":
      return "share";
    case "always-steal":
      return "steal";
    case "grudger":
      return (agent.grudges.get(partner) ?? 0) > 0 ? "steal" : "share";
    case "reciprocator": {
      // Le pardon n'est pas de la gentillesse : c'est ce qui permet de sortir d'une spirale
      // de represailles quand un vol etait un accident (erreur, confusion, faim).
      const grudge = agent.grudges.get(partner) ?? 0;
      if (grudge === 0) return "share";
      return rng() < generosity ? "share" : "steal";
    }
    default:
      return "share";
  }
}

export function playRound(a: Agent, b: Agent, rng: () => number = () => 0.5, generosity = 0.1): void {
  const moveA = chooseMove(a, b.id, generosity, rng);
  const moveB = chooseMove(b, a.id, generosity, rng);
  const [gainA, gainB] = PAYOFF[moveA][moveB];
  a.score += gainA;
  b.score += gainB;
  if (moveB === "steal") a.grudges.set(b.id, (a.grudges.get(b.id) ?? 0) + 1);
  if (moveA === "steal") b.grudges.set(a.id, (b.grudges.get(a.id) ?? 0) + 1);
  a.repeats += 1;
  b.repeats += 1;
}

export interface TournamentResult {
  /** Classement final, du meilleur au pire score. */
  ranking: Array<{ strategy: StrategyKind; score: number }>;
  /** Score moyen par strategie, sur toutes les populations confondues. */
  totals: Record<StrategyKind, number>;
}

/**
 * Tournoi : `rounds` rencontres, partenaires tires au hasard avec une probabilite de
 * repetition. `repeatChance` est LA variable qui decide si la confiance peut exister : sans
 * rencontre repetee, la reciprocite ne paie jamais.
 */
export function tournament(input: {
  strategies: StrategyKind[];
  rounds: number;
  repeatChance: number;
  generosity?: number;
  seed?: number;
}): TournamentResult {
  let state = (input.seed ?? 12345) >>> 0;
  const rng = () => {
    // mulberry32 minimal : deterministe, donc le test est reproductible
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const agents = input.strategies.map((strategy, index) => createAgent(index, strategy));
  let previous: { a: number; b: number } | null = null;

  for (let round = 0; round < input.rounds; round += 1) {
    let a: number;
    let b: number;
    if (previous && rng() < input.repeatChance) {
      [a, b] = [previous.b, (previous.a + 1 + Math.floor(rng() * (agents.length - 1))) % agents.length];
    } else {
      a = Math.floor(rng() * agents.length);
      do {
        b = Math.floor(rng() * agents.length);
      } while (b === a && agents.length > 1);
    }
    previous = { a, b };
    const first = agents[a]!;
    const second = agents[b]!;
    playRound(first, second, rng, input.generosity ?? 0.1);
  }

  const totals = { "always-share": 0, "always-steal": 0, reciprocator: 0, grudger: 0 } as Record<StrategyKind, number>;
  for (const agent of agents) totals[agent.strategy] += agent.score / Math.max(1, agent.repeats);
  const ranking = (Object.entries(totals) as Array<[StrategyKind, number]>)
    .map(([strategy, score]) => ({ strategy, score }))
    .sort((a, b) => b.score - a.score);
  return { ranking, totals };
}

/**
 * Tournoi en face-a-face repete : chaque strategie rencontre chaque autre `rounds` fois, avec
 * le MEME partenaire. C'est la structure qui distingue « se souvenir de quelqu'un » de
 * « croiser quelqu'un » : sans elle, on mesure une ecologie de melange, pas une relation.
 *
 * Les deux structures ne donnent pas le meme gagnant, et c'est le point : dans une population
 * melangee sans repetition, le voleur s'enrichit sur les dupes ; dans un face-a-face repete,
 * le voleur finit par ne plus rien obtenir et la reciprocite domine.
 */
export function roundRobin(input: {
  strategies: StrategyKind[];
  rounds: number;
  generosity?: number;
}): TournamentResult {
  const totals = { "always-share": 0, "always-steal": 0, reciprocator: 0, grudger: 0 } as Record<StrategyKind, number>;
  const encounters = { "always-share": 0, "always-steal": 0, reciprocator: 0, grudger: 0 } as Record<StrategyKind, number>;
  const agents = input.strategies.map((strategy, index) => createAgent(index, strategy));
  for (let i = 0; i < agents.length; i += 1) {
    for (let j = i; j < agents.length; j += 1) {
      const a = agents[i]!;
      const b = agents[j]!;
      for (let round = 0; round < input.rounds; round += 1) {
        playRound(a, b, () => 0.5, input.generosity ?? 0.1);
        encounters[a.strategy] += 1;
        if (i !== j) encounters[b.strategy] += 1;
      }
    }
  }
  for (const agent of agents) totals[agent.strategy] += agent.score / Math.max(1, encounters[agent.strategy]);
  const ranking = (Object.entries(totals) as Array<[StrategyKind, number]>)
    .map(([strategy, score]) => ({ strategy, score }))
    .sort((x, y) => y.score - x.score);
  return { ranking, totals };
}
