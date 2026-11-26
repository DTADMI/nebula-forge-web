import { parse as parseYaml, stringify as stringifyYaml } from "yaml";

import { IMPORT_BYTES, limit } from "./limits";
import {
  resolveDocument,
  type CartographieDocumentInput,
  type ResolvedDocument,
  type ResolveResult,
} from "./schema";

/**
 * Lecture d'un document relationnel depuis un fichier JSON, YAML ou CSV.
 *
 * Le CSV ne porte qu'UNE table : les relations. Les personnes en sont deduites par
 * leurs extremites (avec `fromName` / `toName` pour l'etiquette affichee). Un CSV
 * qui devrait decrire aussi des personnes sans lien n'a pas de sens dans ce
 * format : c'est le role du JSON et du YAML, et le message d'erreur le dit.
 */

export type CartographieFormat = "json" | "yaml" | "csv";

export interface ParseResult extends ResolveResult {
  format: CartographieFormat | "inconnu";
  ok: boolean;
}

const CSV_ALIASES: Record<string, string> = {
  from: "from",
  source: "from",
  de: "from",
  to: "to",
  target: "to",
  vers: "to",
  label: "label",
  relation: "label",
  libelle: "label",
  kind: "kind",
  type: "kind",
  color: "color",
  couleur: "color",
  linestyle: "lineStyle",
  "line_style": "lineStyle",
  trait: "lineStyle",
  direction: "direction",
  weight: "weight",
  poids: "weight",
  fromname: "fromName",
  "from_name": "fromName",
  toname: "toName",
  "to_name": "toName",
};

export function detectFormat(text: string, filename?: string): CartographieFormat | "inconnu" {
  const lower = (filename ?? "").toLowerCase();
  if (lower.endsWith(".csv")) return "csv";
  if (lower.endsWith(".yaml") || lower.endsWith(".yml")) return "yaml";
  if (lower.endsWith(".json")) return "json";

  const trimmed = text.trim();
  if (!trimmed) return "inconnu";
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) return "json";

  const firstLine = trimmed.split(/\r?\n/, 1)[0] ?? "";
  const header = splitCsvLine(firstLine).map((cell) => normalizeHeader(cell));
  if (header.includes("from") && header.includes("to")) return "csv";

  if (firstLine.includes(":")) return "yaml";
  return "inconnu";
}

function normalizeHeader(cell: string): string {
  const key = cell.trim().toLowerCase();
  return CSV_ALIASES[key] ?? key;
}

/** Decoupe une ligne CSV en respectant les guillemets doubles. */
export function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quoted) {
      if (char === '"') {
        if (line[index + 1] === '"') {
          current += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        current += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
      continue;
    }
    if (char === ",") {
      cells.push(current);
      current = "";
      continue;
    }
    current += char;
  }
  cells.push(current);
  return cells.map((cell) => cell.trim());
}

interface CsvRow {
  line: number;
  cells: string[];
}

function readCsvRows(text: string): CsvRow[] {
  const rows: CsvRow[] = [];
  const lines = text.split(/\r?\n/);
  let pending = "";
  let startLine = 0;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!pending) startLine = index + 1; // numerotation a partir de 1, entete compris
    pending = pending ? `${pending}\n${line}` : line;
    const quoteCount = (pending.match(/"/g) ?? []).length;
    if (quoteCount % 2 === 1) continue; // guillemet ouvert : la ligne continue
    if (pending.trim()) rows.push({ line: startLine, cells: splitCsvLine(pending) });
    pending = "";
  }
  if (pending.trim()) rows.push({ line: startLine, cells: splitCsvLine(pending) });
  return rows;
}

function csvToDocument(text: string): { raw: Record<string, unknown> | null; problems: string[] } {
  const problems: string[] = [];
  const rows = readCsvRows(text);
  if (rows.length === 0) return { raw: null, problems: ["CSV vide"] };
  const maxRows = limit("import.rows");
  if (rows.length - 1 > maxRows) {
    return {
      raw: null,
      problems: [
        `CSV : ${rows.length - 1} lignes de liens, ${maxRows} au maximum. Regroupez les personnes par groupe, ou decoupez le fichier.`,
      ],
    };
  }

  const header = rows[0].cells.map((cell) => normalizeHeader(cell));
  const fromIndex = header.indexOf("from");
  const toIndex = header.indexOf("to");
  if (fromIndex === -1 || toIndex === -1) {
    return {
      raw: null,
      problems: [
        "CSV: l'entete doit contenir les colonnes « from » et « to » (aliases : source/target, de/vers)",
      ],
    };
  }

  const column = (name: string): number => header.indexOf(name);
  const nameColumns = { from: column("fromName"), to: column("toName") };

  const people = new Map<string, { id: string; name: string }>();
  const relations: Record<string, unknown>[] = [];

  for (const row of rows.slice(1)) {
    const cell = (name: string): string => {
      const index = column(name);
      return index === -1 ? "" : (row.cells[index] ?? "");
    };
    const from = cell("from");
    const to = cell("to");
    if (!from && !to) continue; // ligne vide
    if (!from || !to) {
      problems.push(`CSV ligne ${row.line}: « from » ou « to » est vide, la ligne est ignoree`);
      continue;
    }

    for (const [id, nameIndex] of [
      [from, nameColumns.from],
      [to, nameColumns.to],
    ] as const) {
      if (!people.has(id)) {
        const label = nameIndex === -1 ? "" : (row.cells[nameIndex] ?? "");
        people.set(id, { id, name: label || id });
      }
    }

    const weight = cell("weight");
    relations.push({
      from,
      to,
      label: cell("label") || undefined,
      kind: cell("kind") || undefined,
      color: cell("color") || undefined,
      lineStyle: cell("lineStyle") || undefined,
      direction: cell("direction") || undefined,
      weight: weight ? Number(weight) : undefined,
    });
  }

  return {
    raw: { people: [...people.values()], relations },
    problems,
  };
}

export interface ParseOptions {
  /** Taille reelle du fichier en octets, quand elle est connue (import de fichier). */
  bytes?: number;
}

export function parseCartographie(text: string, filename?: string, options: ParseOptions = {}): ParseResult {
  const format = detectFormat(text, filename);
  const trimmed = text.trim();
  const bytes = options.bytes ?? text.length;

  // Le plafond de taille est verifie AVANT l'analyse : lire 200 Mo pour decouvrir
  // ensuite que le document est refuse laisse l'onglet fige.
  if (bytes > IMPORT_BYTES) {
    return {
      ok: false,
      format,
      document: { title: "", people: [], relations: [], legend: { title: "", entries: [] } },
      problems: [
        `fichier : ${(bytes / 1024 / 1024).toFixed(1)} Mo, ${(IMPORT_BYTES / 1024 / 1024).toFixed(0)} Mo au maximum. Un document de 500 personnes pese environ 100 Ko : verifiez que ce fichier est bien une carte.`,
      ],
    };
  }

  if (format === "inconnu" || !trimmed) {
    return {
      ok: false,
      format,
      document: { title: "", people: [], relations: [], legend: { title: "", entries: [] } },
      problems: [
        "Format non reconnu : le fichier doit etre du JSON (accolade), du YAML (cle: valeur) ou du CSV avec entete « from,to »",
      ],
    };
  }

  if (format === "csv") {
    const { raw, problems } = csvToDocument(trimmed);
    if (!raw) return { ok: false, format, document: resolveDocument({ people: [] }).document, problems };
    const resolved = resolveDocument(raw);
    return {
      ok: resolved.document.people.length > 0,
      format,
      ...resolved,
      problems: [...problems, ...resolved.problems],
    };
  }

  let raw: unknown;
  try {
    raw = format === "json" ? JSON.parse(trimmed) : parseYaml(trimmed);
  } catch (error) {
    return {
      ok: false,
      format,
      document: { title: "", people: [], relations: [], legend: { title: "", entries: [] } },
      problems: [`${format.toUpperCase()} illisible : ${(error as Error).message}`],
    };
  }

  // Un fichier YAML peut porter une liste de personnes au lieu d'un document complet.
  if (Array.isArray(raw)) raw = { people: raw };

  const resolved = resolveDocument(raw);
  return { ok: resolved.document.people.length > 0, format, ...resolved };
}

export function serializeDocument(document: ResolvedDocument, format: CartographieFormat): string {
  if (format === "json") {
    return JSON.stringify(toDraft(document), null, 2);
  }
  if (format === "yaml") {
    return stringifyYaml(toDraft(document));
  }
  const header = "from,to,label,kind,color,lineStyle,direction,weight";
  const rows = document.relations.map((relation) =>
    [
      relation.from,
      relation.to,
      relation.label ?? "",
      relation.kind ?? "",
      relation.color,
      relation.lineStyle,
      relation.direction,
      String(relation.weight),
    ]
      .map(escapeCsvCell)
      .join(",")
  );
  return [header, ...rows].join("\n");
}

function escapeCsvCell(value: string): string {
  if (!/[",\n]/.test(value)) return value;
  return `"${value.replace(/"/g, '""')}"`;
}

/** Retire les valeurs par defaut pour que l'export reste court et relisible. */
export function toDraft(document: ResolvedDocument): CartographieDocumentInput {
  return {
    title: document.title,
    subtitle: document.subtitle,
    root: document.root,
    legend: {
      title: document.legend.title,
      entries: document.legend.entries.map((entry) => ({
        id: entry.id,
        label: entry.label,
        color: entry.color,
        lineStyle: entry.lineStyle,
        shape: entry.shape,
        scope: entry.scope,
      })),
    },
    people: document.people.map((person) => ({
      id: person.id,
      name: person.name,
      subtitle: person.subtitle,
      group: person.group,
      color: person.color,
      shape: person.shape,
      labelStyle: person.labelStyle,
      notes: person.notes,
    })),
    relations: document.relations.map((relation) => ({
      from: relation.from,
      to: relation.to,
      label: relation.label,
      kind: relation.kind,
      color: relation.color,
      lineStyle: relation.lineStyle,
      direction: relation.direction,
      weight: relation.weight,
    })),
  };
}
