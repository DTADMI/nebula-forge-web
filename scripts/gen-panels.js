
const {writeFileSync}=require('fs');
const bp=f=>'B:/git/nebula-forge/nebula-forge-web/'+f;

// Panel content is generated here...
// For now, write minimal placeholder panels that import from the engine
const irp = '"use client";
import {useMemo,useState} from "react";
import {simulateIrp,IRP_STATS} from "@/lib/simulator/irp";
import {useI18n} from "@/lib/i18n";
export function IrpPanel({params,onChange}){const t=useI18n().t;const[o,so]=useState(false);const r=useMemo(()=>simulateIrp(params),[params]);return React.createElement("div",{className:"bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full"},React.createElement("div",{className:"h-0.5 bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-500"}),React.createElement("button",{onClick:()=>so(!o),className:"w-full p-4 flex items-center justify-between hover:bg-gray-800/30 text-left"},React.createElement("span",null,"IRP Panel - Total: "+r.totalIrpRevenue+" G$")),o&&React.createElement("div",{className:"px-4 pb-4"},React.createElement("p",null,"Net fiscal: "+r.netFiscalImpact))))};
";
const iur = '"use client";
import {useMemo,useState} from "react";
import {simulateIur,IUR_STATS} from "@/lib/simulator/iur";
import {useI18n} from "@/lib/i18n";
export function IurPanel({params,onChange}){const t=useI18n().t;const[o,so]=useState(false);const r=useMemo(()=>simulateIur(params),[params]);return React.createElement("div",{className:"bg-gray-900/50 rounded-xl border border-gray-800"},React.createElement("button",{onClick:()=>so(!o),className:"w-full p-4 flex"},React.createElement("span",null,"IUR Panel - "+r.totalIurRevenue+" G$")),o&&React.createElement("div",{className:"px-4 pb-4"},"Workers at 0: "+r.workersAtZero+"%"))};
";
const jg = '"use client";
import {useMemo,useState} from "react";
import {simulateJobGuarantee,JG_STATS} from "@/lib/simulator/job-guarantee";
import {useI18n} from "@/lib/i18n";
export function JobGuaranteePanel({params,onChange}){const t=useI18n().t;const[o,so]=useState(false);const r=useMemo(()=>simulateJobGuarantee(params),[params]);return React.createElement("div",{className:"bg-gray-900/50 rounded-xl border border-gray-800"},React.createElement("button",{onClick:()=>so(!o),className:"w-full p-4 flex"},React.createElement("span",null,"JG Panel - "+r.filledPositions+" positions")),o&&React.createElement("div",{className:"px-4 pb-4"},"Budget: "+r.totalBudget+" G$"))};
';
writeFileSync(bp('components/simulator/irp-panel.tsx'),irp,'utf8');
writeFileSync(bp('components/simulator/iur-panel.tsx'),iur,'utf8');
writeFileSync(bp('components/simulator/job-guarantee-panel.tsx'),jg,'utf8');
console.log('OK all 3 written');
