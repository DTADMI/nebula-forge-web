/**
 * Memoire d'interaction : la brique sans laquelle il n'y a ni punition, ni recompense, ni
 * reciprocite.
 *
 * POURQUOI BORNEE ET DATEe
 * Une memoire non bornee ne plante pas : elle grandit jusqu'a ce que l'onglet meure. Une
 * memoire non datee ne vieillit pas : un partenaire genéreux il y a mille generations
 * resterait credite comme s'il l'etait hier. On garde donc les `capacity` partenaires les
 * plus RECENTS par individu, et l'attitude se decompose avec une demi-vie declaree.
 *
 * Ce que cette brique ne fait pas : elle ne decide pas de cooperer. Elle rend une attitude
 * entre -1 et 1, et c'est le comportement (ou le controleur evolue) qui s'en sert. Une
 * memoire qui deciderait serait un comportement en trait, exactement ce qu'on veut eviter.
 */
export type Outcome = "good" | "bad";

export interface MemoryEntry {
  partner: number;
  lastStep: number;
  good: number;
  bad: number;
}

export type Memory = Map<number, MemoryEntry[]>;

export function remember(
  memory: Memory,
  self: number,
  partner: number,
  step: number,
  outcome: Outcome,
  capacity = 8,
): Memory {
  const entries = memory.get(self) ?? [];
  const existing = entries.find((entry) => entry.partner === partner);
  if (existing) {
    existing.lastStep = step;
    if (outcome === "good") existing.good += 1;
    else existing.bad += 1;
  } else {
    entries.push({ partner, lastStep: step, good: outcome === "good" ? 1 : 0, bad: outcome === "bad" ? 1 : 0 });
  }
  // Borne : on oublie le partenaire le moins recemment vu, pas le moins utile. Un individu
  // qui se souvient seulement de ses bons partenaires serait un tricheur avantage.
  entries.sort((a, b) => b.lastStep - a.lastStep);
  if (entries.length > capacity) entries.length = capacity;
  memory.set(self, entries);
  return memory;
}

/**
 * Attitude envers un partenaire, entre -1 (mauvais souvenir) et 1 (bon souvenir), neutre
 * a 0 dans le doute. La demi-vie est en pas : au bout de `halfLife` pas, l'influence du
 * souvenir est divisee par deux.
 */
export function attitude(memory: Memory, self: number, partner: number, step: number, halfLife = 200): number {
  const entry = (memory.get(self) ?? []).find((candidate) => candidate.partner === partner);
  if (!entry) return 0;
  const age = Math.max(0, step - entry.lastStep);
  const decay = Math.pow(0.5, age / Math.max(1, halfLife));
  const net = entry.good - entry.bad;
  const total = entry.good + entry.bad;
  if (total === 0) return 0;
  return Math.max(-1, Math.min(1, (net / total) * decay));
}

/** Politique minimale de reciprocite, utile pour tester la brique sans contrôleur evolue. */
export function shouldCooperate(memory: Memory, self: number, partner: number, step: number, threshold = 0.2, halfLife = 200): boolean {
  return attitude(memory, self, partner, step, halfLife) >= threshold;
}

/** Purge des souvenirs plus vieux que `maxAge` pas, pour borner la duree comme le nombre. */
export function forget(memory: Memory, step: number, maxAge = 2000): Memory {
  for (const [self, entries] of memory) {
    memory.set(self, entries.filter((entry) => step - entry.lastStep <= maxAge));
  }
  return memory;
}
