import { z } from "zod";

import { PEOPLE_HARD, RELATIONS_HARD } from "./limits";

/**
 * Modele de donnees du visualiseur relationnel.
 *
 * POURQUOI CE MODULE EXISTE (2026-11-26)
 * Le visualiseur de Velvet Galaxy (`app/network/network-visualization.tsx`) porte
 * deja une projection 3D maison, des styles de trait et une legende, mais il lit
 * huit tables Supabase et suppose une session connectee : on ne peut pas le
 * deplacer, on peut seulement en reprendre les idees. Ce module definit donc un
 * document AUTONOME (personnes, relations, legendes, styles) qui n'a besoin
 * d'aucune base de donnees, et qui s'importe depuis un fichier JSON, YAML ou CSV.
 *
 * La source de verite est le document `ResolvedDocument` : les valeurs par defaut
 * sont appliquees UNE fois, a la resolution, pour que le rendu, l'export et les
 * tests lisent tous la meme chose. Un document brut n'est jamais dessine.
 */

export const LINE_STYLES = ["solid", "dashed", "dotted", "double", "wavy"] as const;
export type LineStyle = (typeof LINE_STYLES)[number];

export const NODE_SHAPES = ["circle", "square", "diamond", "hexagon"] as const;
export type NodeShape = (typeof NODE_SHAPES)[number];

export const DIRECTIONS = ["none", "forward", "both"] as const;
export type Direction = (typeof DIRECTIONS)[number];

/** Palette de repli : elle sert aux groupes sans couleur explicite. */
export const PALETTE = [
  "#2563eb",
  "#c2410c",
  "#047857",
  "#7c3aed",
  "#be123c",
  "#0e7490",
  "#a16207",
  "#4b5563",
] as const;

export const DEFAULT_LABEL_STYLE: ResolvedTextStyle = {
  family: "system-ui, sans-serif",
  size: 13,
  weight: "normal",
  italic: false,
  color: "#111827",
};

export interface ResolvedTextStyle {
  family: string;
  size: number;
  weight: "normal" | "bold";
  italic: boolean;
  color: string;
}

export interface LegendEntry {
  id: string;
  label: string;
  color: string;
  lineStyle: LineStyle;
  shape: NodeShape;
  /** "relation" = un type de lien ; "group" = une famille de personnes. */
  scope: "relation" | "group";
}

export interface ResolvedPerson {
  id: string;
  name: string;
  subtitle?: string;
  group?: string;
  color: string;
  shape: NodeShape;
  labelStyle: ResolvedTextStyle;
  notes?: string;
}

export interface ResolvedRelation {
  from: string;
  to: string;
  label?: string;
  kind?: string;
  color: string;
  lineStyle: LineStyle;
  direction: Direction;
  weight: number;
  /** Nombre de liens d'origine representes par ce trait (compression des liens paralleles). */
  parallel?: number;
}

export interface ResolvedDocument {
  title: string;
  subtitle?: string;
  root?: string;
  people: ResolvedPerson[];
  relations: ResolvedRelation[];
  legend: { title: string; entries: LegendEntry[] };
}

export interface ResolveResult {
  document: ResolvedDocument;
  problems: string[];
}

const colorSchema = z
  .string()
  .trim()
  .min(3)
  .max(40)
  .refine((value) => /^(#[0-9a-f]{3,8}|(rgb|rgba|hsl|hsla)\([^)]*\)|[a-z]{3,20})$/i.test(value), {
    message: "couleur non reconnue",
  });

const textStyleSchema = z.object({
  family: z.string().trim().max(120).optional(),
  size: z.number().min(6).max(72).optional(),
  weight: z.enum(["normal", "bold"]).optional(),
  italic: z.boolean().optional(),
  color: colorSchema.optional(),
});

export const personSchema = z.object({
  id: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(200),
  subtitle: z.string().trim().max(200).optional(),
  group: z.string().trim().max(80).optional(),
  color: colorSchema.optional(),
  shape: z.enum(NODE_SHAPES).optional(),
  labelStyle: textStyleSchema.optional(),
  notes: z.string().max(4000).optional(),
});

export const relationSchema = z.object({
  from: z.string().trim().min(1).max(80),
  to: z.string().trim().min(1).max(80),
  label: z.string().trim().max(120).optional(),
  kind: z.string().trim().max(80).optional(),
  color: colorSchema.optional(),
  lineStyle: z.enum(LINE_STYLES).optional(),
  direction: z.enum(DIRECTIONS).optional(),
  weight: z.number().min(0.1).max(10).optional(),
});

export const legendEntrySchema = z.object({
  id: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(120),
  color: colorSchema.optional(),
  lineStyle: z.enum(LINE_STYLES).optional(),
  shape: z.enum(NODE_SHAPES).optional(),
  scope: z.enum(["relation", "group"]).optional(),
});

export const documentSchema = z.object({
  title: z.string().trim().max(200).optional(),
  subtitle: z.string().trim().max(300).optional(),
  root: z.string().trim().max(80).optional(),
  legend: z
    .object({
      title: z.string().trim().max(200).optional(),
      entries: z.array(legendEntrySchema).max(120).default([]),
    })
    .optional(),
  people: z.array(personSchema).min(1).max(PEOPLE_HARD),
  relations: z.array(relationSchema).max(RELATIONS_HARD).default([]),
});

export type CartographieDocumentInput = z.input<typeof documentSchema>;
export type PersonDraft = z.input<typeof personSchema>;
export type RelationDraft = z.input<typeof relationSchema>;
export type LegendEntryDraft = z.input<typeof legendEntrySchema>;

/** Document d'exemple : sert d'etat initial et de documentation vivante. */
export const SAMPLE_DOCUMENT: CartographieDocumentInput = {
  title: "Exemple : une famille et ses lieux",
  subtitle:
    "Remplacez ces personnes et ces liens, ou importez votre propre fichier JSON, YAML ou CSV.",
  root: "ada",
  legend: {
    title: "Légende",
    entries: [
      { id: "filiation", label: "Filiation", color: "#c2410c", lineStyle: "solid", shape: "circle", scope: "relation" },
      { id: "alliance", label: "Alliance", color: "#7c3aed", lineStyle: "dashed", shape: "circle", scope: "relation" },
      { id: "mentorat", label: "Mentorat", color: "#047857", lineStyle: "dotted", shape: "circle", scope: "relation" },
      { id: "vivants", label: "Personnes vivantes", color: "#2563eb", lineStyle: "solid", shape: "circle", scope: "group" },
      { id: "disparus", label: "Personnes disparues", color: "#4b5563", lineStyle: "solid", shape: "square", scope: "group" },
    ],
  },
  people: [
    { id: "ada", name: "Ada", subtitle: "1910-1992", group: "disparus", notes: "Fonde la lignée." },
    { id: "bruno", name: "Bruno", subtitle: "1938-2019", group: "disparus" },
    { id: "claire", name: "Claire", subtitle: "née en 1941", group: "vivants" },
    { id: "dany", name: "Dany", subtitle: "né en 1968", group: "vivants" },
    { id: "elise", name: "Elise", subtitle: "née en 1972", group: "vivants" },
    { id: "farid", name: "Farid", subtitle: "né en 1996", group: "vivants" },
    { id: "gwen", name: "Gwen", subtitle: "née en 1999", group: "vivants" },
  ],
  relations: [
    { from: "ada", to: "bruno", label: "mere de", kind: "filiation" },
    { from: "ada", to: "claire", label: "mere de", kind: "filiation" },
    { from: "bruno", to: "dany", label: "pere de", kind: "filiation" },
    { from: "claire", to: "elise", label: "mere de", kind: "filiation" },
    { from: "dany", to: "elise", label: "épouse", kind: "alliance", direction: "both" },
    { from: "elise", to: "farid", label: "mere de", kind: "filiation" },
    { from: "elise", to: "gwen", label: "mere de", kind: "filiation" },
    { from: "ada", to: "farid", label: "transmet un metier", kind: "mentorat" },
  ],
};

/**
 * Applique les valeurs par defaut et verifie la coherence du document.
 *
 * Regles tenues ici, parce qu'elles doivent etre vraies pour TOUTES les sorties
 * (canvas, tableau, arbre, export) et pas seulement pour l'affichage :
 * - un identifiant en double est garde une seule fois (le premier), et le fait est signale ;
 * - une relation dont une extremite est inconnue est retiree, et le fait est signale ;
 * - une relation reflexive (from === to) est retiree : elle n'a pas de sens visuel ;
 * - une entree de legende manquante pour un `kind` ou un `group` est ajoutee
 *   automatiquement, pour qu'aucun style ne soit dessine sans explication.
 */
export function resolveDocument(raw: unknown): ResolveResult {
  const problems: string[] = [];

  // Les plafonds sont verifies AVANT zod : « Too big: expected array to have <=500
  // items » ne dit pas quoi faire, et un document refuse laissait une carte vide
  // sans explication. Ici le refus est argumente et nomme le remede.
  const candidate = raw as { people?: unknown; relations?: unknown } | null;
  const peopleCount = Array.isArray(candidate?.people) ? candidate.people.length : 0;
  const relationCount = Array.isArray(candidate?.relations) ? candidate.relations.length : 0;
  if (peopleCount > PEOPLE_HARD) {
    problems.push(
      `personnes : ${peopleCount} trouvees, ${PEOPLE_HARD} au maximum. Au-dela, un recalcul de disposition depasse la seconde (413 ms mesures a 1 200, 1 244 ms a 2 000). Decoupez le document, ou regroupez les personnes par groupe avant d'importer.`
    );
  }
  if (relationCount > RELATIONS_HARD) {
    problems.push(
      `liens : ${relationCount} trouves, ${RELATIONS_HARD} au maximum. Retirez les liens redondants, ou regroupez les personnes par groupe.`
    );
  }
  if (problems.length > 0) {
    return {
      document: { title: "", people: [], relations: [], legend: { title: "", entries: [] } },
      problems,
    };
  }

  const parsed = documentSchema.safeParse(raw);

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const where = issue.path.join(".") || "(racine)";
      problems.push(`${where}: ${issue.message}`);
    }
    return {
      document: {
        title: "",
        people: [],
        relations: [],
        legend: { title: "", entries: [] },
      },
      problems,
    };
  }

  const input = parsed.data;
  const people: ResolvedPerson[] = [];
  const seen = new Set<string>();
  const groups = new Map<string, LegendEntry>();
  const kinds = new Map<string, LegendEntry>();

  for (const entry of input.legend?.entries ?? []) {
    const resolved: LegendEntry = {
      id: entry.id,
      label: entry.label,
      color: entry.color ?? PALETTE[(entry.scope === "group" ? groups.size : kinds.size) % PALETTE.length],
      lineStyle: entry.lineStyle ?? "solid",
      shape: entry.shape ?? "circle",
      scope: entry.scope ?? "relation",
    };
    const target = resolved.scope === "group" ? groups : kinds;
    if (target.has(resolved.id)) {
      problems.push(`legende: l'entree « ${resolved.id} » est declaree deux fois, la premiere est gardee`);
      continue;
    }
    target.set(resolved.id, resolved);
  }

  for (const person of input.people) {
    if (seen.has(person.id)) {
      problems.push(`personnes: l'identifiant « ${person.id} » est en double, la premiere fiche est gardee`);
      continue;
    }
    seen.add(person.id);

    if (person.group && !groups.has(person.group)) {
      const entry: LegendEntry = {
        id: person.group,
        label: person.group,
        color: PALETTE[groups.size % PALETTE.length],
        lineStyle: "solid",
        shape: "circle",
        scope: "group",
      };
      groups.set(person.group, entry);
      problems.push(`legende: le groupe « ${person.group} » n'etait pas decrit, une entree a ete ajoutee`);
    }

    const groupEntry = person.group ? groups.get(person.group) : undefined;
    const style = person.labelStyle;

    people.push({
      id: person.id,
      name: person.name,
      subtitle: person.subtitle,
      group: person.group,
      color: person.color ?? groupEntry?.color ?? PALETTE[people.length % PALETTE.length],
      shape: person.shape ?? groupEntry?.shape ?? "circle",
      labelStyle: {
        family: style?.family ?? DEFAULT_LABEL_STYLE.family,
        size: style?.size ?? DEFAULT_LABEL_STYLE.size,
        weight: style?.weight ?? DEFAULT_LABEL_STYLE.weight,
        italic: style?.italic ?? DEFAULT_LABEL_STYLE.italic,
        color: style?.color ?? DEFAULT_LABEL_STYLE.color,
      },
      notes: person.notes,
    });
  }

  const relations: ResolvedRelation[] = [];
  for (const relation of input.relations) {
    if (relation.from === relation.to) {
      problems.push(`relations: le lien « ${relation.from} -> ${relation.to} » est reflexif et a ete retire`);
      continue;
    }
    if (!seen.has(relation.from) || !seen.has(relation.to)) {
      problems.push(
        `relations: « ${relation.from} -> ${relation.to} » reference une personne inconnue et a ete retiree`
      );
      continue;
    }
    if (relation.kind && !kinds.has(relation.kind)) {
      const entry: LegendEntry = {
        id: relation.kind,
        label: relation.kind,
        color: PALETTE[kinds.size % PALETTE.length],
        lineStyle: "solid",
        shape: "circle",
        scope: "relation",
      };
      kinds.set(relation.kind, entry);
      problems.push(`legende: le type de lien « ${relation.kind} » n'etait pas decrit, une entree a ete ajoutee`);
    }

    const kindEntry = relation.kind ? kinds.get(relation.kind) : undefined;
    relations.push({
      from: relation.from,
      to: relation.to,
      label: relation.label,
      kind: relation.kind,
      color: relation.color ?? kindEntry?.color ?? "#6b7280",
      lineStyle: relation.lineStyle ?? kindEntry?.lineStyle ?? "solid",
      direction: relation.direction ?? "forward",
      weight: relation.weight ?? 1,
    });
  }

  const root = input.root && seen.has(input.root) ? input.root : people[0]?.id;

  return {
    document: {
      title: input.title ?? "",
      subtitle: input.subtitle,
      root,
      people,
      relations,
      legend: {
        title: input.legend?.title ?? "",
        entries: [...kinds.values(), ...groups.values()],
      },
    },
    problems,
  };
}

/** Document vide, pour repartir d'une page blanche dans l'editeur. */
export function emptyDocument(): ResolvedDocument {
  return {
    title: "",
    root: undefined,
    people: [],
    relations: [],
    legend: { title: "", entries: [] },
  };
}
