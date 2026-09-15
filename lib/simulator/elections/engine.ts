/**
 * Moteur des simulateurs électoraux : agrège les impacts des mesures d'un
 * parti pour un profil personnel donné.
 */

import type { Party, PartyMeasure, UserProfile, ImpactEstimate } from "./types";

export interface MeasureLine {
  measure: PartyMeasure;
  impact: ImpactEstimate;
}

export interface PartyResult {
  party: Party;
  /** Somme des impacts annuels chiffrés (peut être 0 si tout est qualitatif). */
  totalAnnualDollars: number;
  /** Plage basse (somme des lows). */
  totalLow: number;
  /** Plage haute (somme des highs). */
  totalHigh: number;
  lines: MeasureLine[];
  /** Nombre de mesures à impact chiffré non nul. */
  quantifiedCount: number;
}

/** Calcule l'impact total d'un parti pour un profil donné. */
export function computePartyImpact(party: Party, profile: UserProfile): PartyResult {
  const lines: MeasureLine[] = party.measures.map((measure) => ({
    measure,
    impact: measure.impact(profile),
  }));

  let totalAnnualDollars = 0;
  let totalLow = 0;
  let totalHigh = 0;
  let quantifiedCount = 0;

  for (const line of lines) {
    totalAnnualDollars += line.impact.annualDollars;
    totalLow += line.impact.low;
    totalHigh += line.impact.high;
    if (line.impact.annualDollars !== 0) quantifiedCount += 1;
  }

  return { party, totalAnnualDollars, totalLow, totalHigh, lines, quantifiedCount };
}

/** Calcule les impacts de tous les partis d'un scénario pour un profil. */
export function computeAllParties(parties: Party[], profile: UserProfile): PartyResult[] {
  return parties.map((p) => computePartyImpact(p, profile));
}

/** Formatage monétaire compact (ex. 1 234 $, 12,3 k$, 1,2 M$). */
export function fmtMoney(n: number): string {
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)} M$`;
  if (abs >= 10_000) return `${sign}${(abs / 1000).toFixed(0)} k$`;
  if (abs >= 1000) return `${sign}${(abs / 1000).toFixed(1)} k$`;
  return `${sign}${abs.toFixed(0)} $`;
}
