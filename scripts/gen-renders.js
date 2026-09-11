const fs = require("fs");
const bp = (f) => "B:/git/nebula-forge/nebula-forge-web/" + f;

// Generate IRP panel render module
const irpLines = [];
irpLines.push(""use client";");
irpLines.push("");
irpLines.push("import { useMemo, useState } from "react";");
irpLines.push("import { simulateIrp, IRP_STATS, type IrpParams } from "@/lib/simulator/irp";");
irpLines.push("import { useI18n } from "@/lib/i18n";");
irpLines.push("import GlossaryTooltip from "@/components/ui/glossary-tooltip";");
irpLines.push("");
irpLines.push("export function IrpPanelRender({ params, onChange }) {");
irpLines.push("  const { t } = useI18n();");
irpLines.push("  const [expanded, setExpanded] = useState(false);");
irpLines.push("  const o = useMemo(() => simulateIrp(params), [params]);");
irpLines.push("  return React.createElement("div", { className: "bg-gray-900/50 rounded-xl border border-gray-800" },");
irpLines.push("    React.createElement("button", { onClick: () => setExpanded(!expanded), className: "w-full p-4 flex items-center justify-between hover:bg-gray-800/30 text-left" },");
irpLines.push("      React.createElement("span", null, "IRP - Revenue: " + o.totalIrpRevenue.toFixed(1) + " G$")");
irpLines.push("    ),");
irpLines.push("    expanded && React.createElement("div", { className: "px-4 pb-4" },");
irpLines.push("      React.createElement("p", { className: "text-xs text-gray-300" }, "Net fiscal impact: " + o.netFiscalImpact.toFixed(1) + " G$")");
irpLines.push("    )");
irpLines.push("  );");
irpLines.push("}");

fs.writeFileSync(bp("lib/simulator/irp-panel-render.tsx"), irpLines.join("
"), "utf8");
console.log("Written irp-panel-render: " + irpLines.join("
").length + " chars");