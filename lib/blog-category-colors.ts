// Shared category → color mapping for blog list + article pages (NF-UX-008).
// Categories are matched accent-insensitively so "Économie politique" == "economie politique".

export const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const BADGE_COLORS: { match: string[]; badge: string }[] = [
  { match: ["economie politique", "economie"], badge: "bg-royal-green/10 text-royal-green" },
  { match: ["democratie & societe", "societe", "urbanisme & societe", "justice & societe"], badge: "bg-royal-blue/10 text-royal-blue" },
  { match: ["design & societe"], badge: "bg-purple/10 text-purple" },
  { match: ["sante"], badge: "bg-royal-orange/10 text-royal-orange" },
  { match: ["philosophie politique"], badge: "bg-auburn/10 text-auburn" },
];

export function categoryBadgeColor(category: string): string {
  const n = norm(category);
  return BADGE_COLORS.find((c) => c.match.some((m) => norm(m) === n))?.badge ?? "bg-primary/10 text-primary";
}

export const TAB_COLORS: Record<string, { active: string; hover: string }> = {
  all: { active: "bg-primary text-primary-foreground", hover: "hover:bg-primary/10 hover:text-primary" },
  economy: { active: "bg-royal-green text-white", hover: "hover:bg-royal-green/10 hover:text-royal-green" },
  society: { active: "bg-royal-blue text-white", hover: "hover:bg-royal-blue/10 hover:text-royal-blue" },
  design: { active: "bg-purple text-white", hover: "hover:bg-purple/10 hover:text-purple" },
  health: { active: "bg-royal-orange text-white", hover: "hover:bg-royal-orange/10 hover:text-royal-orange" },
  philosophy: { active: "bg-auburn text-white", hover: "hover:bg-auburn/10 hover:text-auburn" },
};
