/**
 * Les cinq nombres d'un trait : moyenne, mediane, ecart-type, quartiles, et part de la
 * variance attribuable a la difference entre demes.
 *
 * POURQUOI PAS SEULEMENT LA MOYENNE
 * Une moyenne qui monte peut cacher une distribution qui se scinde : une population peut
 * garder la meme moyenne en se separant en deux groupes, l'un petit et extreme. C'est
 * exactement la critique juste adressee aux chaines de simulation : un graphe de moyenne
 * montre un mouvement, pas une structure.
 *
 * Les cinq nombres repondent a cinq questions differentes :
 * - moyenne : ou est le centre ?
 * - mediane : le centre resiste-t-il aux extremes ?
 * - ecart-type : la population est-elle resserree ou etalee ?
 * - quartiles : ou sont les 25 % et les 75 %, donc quelle est la FORME ?
 * - part entre demes : la variation est-elle geographique ou individuelle ?
 */
export interface TraitStats {
  count: number;
  mean: number;
  median: number;
  standardDeviation: number;
  firstQuartile: number;
  thirdQuartile: number;
  min: number;
  max: number;
}

function quantile(sorted: number[], fraction: number): number {
  if (sorted.length === 0) return 0;
  const position = (sorted.length - 1) * fraction;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  const weight = position - lower;
  const a = sorted[lower] as number;
  const b = sorted[upper] as number;
  return a + (b - a) * weight;
}

export function traitStats(values: number[]): TraitStats {
  if (values.length === 0) {
    return { count: 0, mean: 0, median: 0, standardDeviation: 0, firstQuartile: 0, thirdQuartile: 0, min: 0, max: 0 };
  }
  const sorted = [...values].sort((a, b) => a - b);
  const mean = sorted.reduce((sum, value) => sum + value, 0) / sorted.length;
  const variance = sorted.reduce((sum, value) => sum + (value - mean) ** 2, 0) / sorted.length;
  return {
    count: sorted.length,
    mean,
    median: quantile(sorted, 0.5),
    standardDeviation: Math.sqrt(variance),
    firstQuartile: quantile(sorted, 0.25),
    thirdQuartile: quantile(sorted, 0.75),
    min: sorted[0] as number,
    max: sorted[sorted.length - 1] as number,
  };
}

/**
 * Part de la variance phenotypique qui se situe ENTRE les demes (0 a 1).
 *
 * C'est la meme quantite que le panneau de structure de `souche`, calculee ici sur un
 * trait unique pour qu'un laboratoire puisse l'afficher par trait. Elle repond a la
 * question que la moyenne ne pose jamais : la variation est-elle geographique (entre
 * demes) ou individuelle (dans les demes) ?
 */
export function betweenDemeVarianceShare(values: number[], demes: number[]): number {
  if (values.length !== demes.length || values.length === 0) return 0;
  const overall = values.reduce((sum, value) => sum + value, 0) / values.length;
  const byDeme = new Map<number, number[]>();
  for (let index = 0; index < values.length; index += 1) {
    const deme = demes[index] as number;
    const list = byDeme.get(deme) ?? [];
    list.push(values[index] as number);
    byDeme.set(deme, list);
  }
  if (byDeme.size < 2) return 0;
  let total = 0;
  for (const value of values) total += (value - overall) ** 2;
  if (total === 0) return 0;
  let between = 0;
  for (const list of byDeme.values()) {
    const groupMean = list.reduce((sum, value) => sum + value, 0) / list.length;
    between += list.length * (groupMean - overall) ** 2;
  }
  return between / total;
}

/**
 * Un trait est-il SEULEMENT une moyenne qui bouge ? Si les quartiles s'ecartent pendant que
 * la moyenne reste stable, la population se scinde : c'est un fait a signaler, pas a lisser.
 */
export function isSplitting(previous: TraitStats, current: TraitStats, tolerance = 0.15): boolean {
  if (previous.count === 0 || current.count === 0) return false;
  const meanShift = Math.abs(current.mean - previous.mean);
  const scale = Math.max(previous.standardDeviation, 1e-9);
  const spreadGrowth = (current.thirdQuartile - current.firstQuartile) / Math.max(previous.thirdQuartile - previous.firstQuartile, 1e-9);
  return meanShift <= tolerance * scale && spreadGrowth > 1 + tolerance;
}
