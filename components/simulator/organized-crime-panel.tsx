"use client";

import { useMemo, useState } from "react";
import {
  simulateOrganizedCrime,
  ORGANIZED_CRIME_MYTHS,
} from "@/lib/simulator/organized-crime";
import type { OrganizedCrimeParams, StrategyPhase } from "@/lib/simulator/organized-crime";
import { useI18n } from "@/lib/i18n";
import GlossaryTooltip from "@/components/ui/glossary-tooltip";

const fmtPct = (n: number) => `${n.toFixed(0)}%`;
const fmtG = (n: number) => `+${n.toFixed(1)}G$`;
const fmtH = (n: number) => `${n.toFixed(1)}`;

function ToggleRow({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <div className="flex items-start justify-between py-1.5 gap-2">
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-300 min-w-0 break-words">{label}</p>
        {hint && <p className="text-[10px] text-gray-500">{hint}</p>}
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`relative inline-flex h-4 w-8 shrink-0 items-center rounded-full transition-colors ${
          value ? "bg-red-600" : "bg-gray-600"
        }`}
        role="switch"
        aria-checked={value}
        aria-label={label}
      >
        <span
          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
            value ? "translate-x-3.5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

interface OrganizedCrimePanelProps {
  params: OrganizedCrimeParams;
  onChange: (p: OrganizedCrimeParams) => void;
}

export default function OrganizedCrimePanel({ params, onChange }: OrganizedCrimePanelProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [subTab, setSubTab] = useState<"params" | "myths" | "risks">("params");
  const output = useMemo(() => simulateOrganizedCrime(params), [params]);

  const phase = params.activePhase;
  const phases: { p: StrategyPhase; label: string; progress: number }[] = [
    { p: 1, label: t("simulator.orgCrimePhase1"), progress: output.phase1Progress },
    { p: 2, label: t("simulator.orgCrimePhase2"), progress: output.phase2Progress },
    { p: 3, label: t("simulator.orgCrimePhase3"), progress: output.phase3Progress },
    { p: 4, label: t("simulator.orgCrimePhase4"), progress: output.phase4Progress },
  ];

  const anyPhaseActive = phases.some((ph) => {
    if (ph.p === 1)
      return (
        params.negotiateTruces ||
        params.civilianCrisisTeams ||
        params.emergencyExitProgram ||
        params.communityViolenceInterrupters
      );
    if (ph.p === 2)
      return (
        params.massExitProgram ||
        params.socialUrbanismInvestment > 0 ||
        params.communityPolicing ||
        params.restorativeJusticeCircles
      );
    if (ph.p === 3)
      return (
        params.confiscateAssetsSocial ||
        params.cooperativeFormationSupport ||
        params.fullTimeSchools ||
        params.youthEmploymentGuarantee ||
        params.decriminalizeDrugsPossession ||
        params.progressiveTaxReform ||
        params.ubiMonthlyAmount > 0
      );
    if (ph.p === 4)
      return (
        params.economicDemocracy ||
        params.policeUniversityEducation ||
        params.transformJusticeSystem ||
        params.internationalCooperation
      );
    return false;
  });

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden max-w-full">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🏴</span>
          <div>
            <h3 className="text-sm font-semibold text-gray-300">
              <GlossaryTooltip term="organized-crime">{t("simulator.orgCrimePanel")}</GlossaryTooltip>
            </h3>
            <p className="text-xs text-gray-500">
              {anyPhaseActive
                ? t("simulator.orgCrimeActive").replace(
                    "{phase}",
                    phases.find((ph) => ph.p === phase)?.label ?? ""
                  )
                : t("simulator.orgCrimeInactive")}
            </p>
          </div>
        </div>
        <span className={`text-gray-500 transition-transform ${expanded ? "rotate-90" : ""}`}>
          ▶
        </span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          {/* PHASE SELECTOR */}
          <div className="flex gap-1.5 flex-wrap">
            {phases.map((ph) => (
              <button
                key={ph.p}
                onClick={() => onChange({ ...params, activePhase: ph.p })}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium transition-colors ${
                  phase === ph.p
                    ? "bg-red-800/60 border border-red-500/40 text-red-200"
                    : "bg-gray-800/40 border border-gray-700/30 text-gray-500 hover:text-gray-300"
                }`}
              >
                <span>
                  {ph.p === 1 ? "⚡" : ph.p === 2 ? "🏗️" : ph.p === 3 ? "🌱" : "🏛️"}
                </span>
                {ph.label}
              </button>
            ))}
          </div>

          {/* METRICS DASHBOARD */}
          {anyPhaseActive && (
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-red-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.orgCrimeHomicide")}</p>
                <p className="text-sm font-bold text-red-300">{fmtH(output.homicideRate)}</p>
                <p className="text-[9px] text-gray-500">/100k</p>
              </div>
              <div className="bg-green-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.orgCrimeGangReduction")}</p>
                <p className="text-sm font-bold text-green-300">{fmtPct(output.gangMembershipReduction)}</p>
              </div>
              <div className="bg-blue-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.orgCrimeBenefit")}</p>
                <p
                  className={`text-sm font-bold ${
                    output.netSocietalBenefit >= 0 ? "text-green-300" : "text-yellow-300"
                  }`}
                >
                  {output.netSocietalBenefit >= 0
                    ? fmtG(output.netSocietalBenefit)
                    : `-${Math.abs(output.netSocietalBenefit).toFixed(1)}G$`}
                </p>
                <p className="text-[9px] text-gray-500">/an</p>
              </div>
              <div className="bg-purple-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.orgCrimeRecidivism")}</p>
                <p className="text-sm font-bold text-purple-300">{fmtPct(output.recidivismRate)}</p>
              </div>
              <div className="bg-yellow-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.orgCrimePolice")}</p>
                <p className="text-sm font-bold text-yellow-300">{fmtPct(output.policeTrustScore)}</p>
              </div>
              <div className="bg-cyan-900/30 rounded-lg p-2 text-center">
                <p className="text-[10px] text-gray-400">{t("simulator.orgCrimeFarRight")}</p>
                <p className="text-sm font-bold text-cyan-300">{fmtPct(output.farRightMembershipReduction)}</p>
              </div>
            </div>
          )}

          {/* SUB TABS */}
          <div className="flex gap-1 border-b border-gray-800 pb-2">
            <button
              onClick={() => setSubTab("params")}
              className={`px-3 py-1 text-xs rounded-t transition-colors ${
                subTab === "params" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              {t("simulator.orgCrimeStrategies")}
            </button>
            <button
              onClick={() => setSubTab("myths")}
              className={`px-3 py-1 text-xs rounded-t transition-colors ${
                subTab === "myths" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              {t("simulator.orgCrimeMythsTab")}
            </button>
            <button
              onClick={() => setSubTab("risks")}
              className={`px-3 py-1 text-xs rounded-t transition-colors ${
                subTab === "risks" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              {t("simulator.orgCrimeRisks")}
            </button>
          </div>

          {/* PARAMS BY PHASE */}
          {subTab === "params" && (
            <div className="space-y-3">
              {phase === 1 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg">⚡</span>
                    <h4 className="text-[11px] font-semibold text-red-400 uppercase tracking-wider">
                      {t("simulator.orgCrimePhase1")} - {t("simulator.orgCrimeUrgency")} (0-2 {t("simulator.orgCrimeYears")})
                    </h4>
                  </div>
                  <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                    <ToggleRow
                      label={t("simulator.orgCrimeTruces")}
                      value={params.negotiateTruces}
                      onChange={(v) => onChange({ ...params, negotiateTruces: v })}
                      hint={t("simulator.orgCrimeTrucesHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeCivilian")}
                      value={params.civilianCrisisTeams}
                      onChange={(v) => onChange({ ...params, civilianCrisisTeams: v })}
                      hint={t("simulator.orgCrimeCivilianHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeInts")}
                      value={params.communityViolenceInterrupters}
                      onChange={(v) => onChange({ ...params, communityViolenceInterrupters: v })}
                      hint={t("simulator.orgCrimeIntsHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeDeesc")}
                      value={params.deescalationTraining}
                      onChange={(v) => onChange({ ...params, deescalationTraining: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeBanStops")}
                      value={params.banDiscriminatoryStops}
                      onChange={(v) => onChange({ ...params, banDiscriminatoryStops: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeEmergency")}
                      value={params.emergencyExitProgram}
                      onChange={(v) => onChange({ ...params, emergencyExitProgram: v })}
                      hint={t("simulator.orgCrimeEmergencyHint")}
                    />
                  </div>
                </div>
              )}

              {phase === 2 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg">🏗️</span>
                    <h4 className="text-[11px] font-semibold text-yellow-400 uppercase tracking-wider">
                      {t("simulator.orgCrimePhase2")} - {t("simulator.orgCrimeStabilization")} (2-5 {t("simulator.orgCrimeYears")})
                    </h4>
                  </div>
                  <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                    <ToggleRow
                      label={t("simulator.orgCrimeMassExit")}
                      value={params.massExitProgram}
                      onChange={(v) => onChange({ ...params, massExitProgram: v })}
                      hint={t("simulator.orgCrimeMassExitHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeExitHousing")}
                      value={params.exitSupportHousing}
                      onChange={(v) => onChange({ ...params, exitSupportHousing: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeExitEmploy")}
                      value={params.exitSupportEmployment}
                      onChange={(v) => onChange({ ...params, exitSupportEmployment: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeExitTherapy")}
                      value={params.exitSupportTherapy}
                      onChange={(v) => onChange({ ...params, exitSupportTherapy: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeSocialUrbanism")}
                      value={params.socialUrbanismInvestment > 0}
                      onChange={(v) => onChange({ ...params, socialUrbanismInvestment: v ? 0.5 : 0 })}
                      hint={t("simulator.orgCrimeSocialUrbanismHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeCommunityPolice")}
                      value={params.communityPolicing}
                      onChange={(v) => onChange({ ...params, communityPolicing: v })}
                      hint={t("simulator.orgCrimeCommunityPoliceHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeRestorative")}
                      value={params.restorativeJusticeCircles}
                      onChange={(v) => onChange({ ...params, restorativeJusticeCircles: v })}
                      hint={t("simulator.orgCrimeRestorativeHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeGunControl")}
                      value={params.gunControlTightening}
                      onChange={(v) => onChange({ ...params, gunControlTightening: v })}
                    />
                  </div>
                </div>
              )}

              {phase === 3 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg">🌱</span>
                    <h4 className="text-[11px] font-semibold text-green-400 uppercase tracking-wider">
                      {t("simulator.orgCrimePhase3")} - {t("simulator.orgCrimeTransformation")} (5-10 {t("simulator.orgCrimeYears")})
                    </h4>
                  </div>
                  <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                    <ToggleRow
                      label={t("simulator.orgCrimeConfiscate")}
                      value={params.confiscateAssetsSocial}
                      onChange={(v) =>
                        onChange({ ...params, confiscateAssetsSocial: v, confiscatedAssetBudget: v ? 0.5 : 0 })
                      }
                      hint={t("simulator.orgCrimeConfiscateHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeCoops")}
                      value={params.cooperativeFormationSupport}
                      onChange={(v) =>
                        onChange({ ...params, cooperativeFormationSupport: v, cooperativeFormationBudget: v ? 100 : 0 })
                      }
                      hint={t("simulator.orgCrimeCoopsHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeFullSchools")}
                      value={params.fullTimeSchools}
                      onChange={(v) =>
                        onChange({ ...params, fullTimeSchools: v, fullTimeSchoolInvestment: v ? 0.5 : 0 })
                      }
                      hint={t("simulator.orgCrimeFullSchoolsHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeYouthJobs")}
                      value={params.youthEmploymentGuarantee}
                      onChange={(v) =>
                        onChange({ ...params, youthEmploymentGuarantee: v, youthEmploymentBudget: v ? 1 : 0 })
                      }
                      hint={t("simulator.orgCrimeYouthJobsHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeDecrimDrugs")}
                      value={params.decriminalizeDrugsPossession}
                      onChange={(v) => onChange({ ...params, decriminalizeDrugsPossession: v })}
                      hint={t("simulator.orgCrimeDecrimDrugsHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeRegulateDrugs")}
                      value={params.drugRegulationFramework}
                      onChange={(v) => onChange({ ...params, drugRegulationFramework: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeProgressiveTax")}
                      value={params.progressiveTaxReform}
                      onChange={(v) =>
                        onChange({ ...params, progressiveTaxReform: v, wealthTaxRate: v ? 1.0 : 0 })
                      }
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeUBI")}
                      value={params.ubiMonthlyAmount > 0}
                      onChange={(v) =>
                        onChange({
                          ...params,
                          ubiMonthlyAmount: v ? 500 : 0,
                          ubiTargetPct: v ? 50 : 0,
                        })
                      }
                      hint={t("simulator.orgCrimeUBIHint")}
                    />
                  </div>
                </div>
              )}

              {phase === 4 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg">🏛️</span>
                    <h4 className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider">
                      {t("simulator.orgCrimePhase4")} - {t("simulator.orgCrimeConsolidation")} (10-20 {t("simulator.orgCrimeYears")})
                    </h4>
                  </div>
                  <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                    <ToggleRow
                      label={t("simulator.orgCrimeEconDemocracy")}
                      value={params.economicDemocracy}
                      onChange={(v) =>
                        onChange({ ...params, economicDemocracy: v, cooperativeGDPTarget: v ? 50 : 0 })
                      }
                      hint={t("simulator.orgCrimeEconDemocracyHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimePoliceEdu")}
                      value={params.policeUniversityEducation}
                      onChange={(v) => onChange({ ...params, policeUniversityEducation: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimePoliceElected")}
                      value={params.policeElectedLocally}
                      onChange={(v) => onChange({ ...params, policeElectedLocally: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeTransformJustice")}
                      value={params.transformJusticeSystem}
                      onChange={(v) => onChange({ ...params, transformJusticeSystem: v })}
                      hint={t("simulator.orgCrimeTransformJusticeHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimePrisonLast")}
                      value={params.prisonAsLastResort}
                      onChange={(v) => onChange({ ...params, prisonAsLastResort: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeMediaCap")}
                      value={params.mediaOwnershipCap}
                      onChange={(v) => onChange({ ...params, mediaOwnershipCap: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeMediaLit")}
                      value={params.mediaLiteracyUniversal}
                      onChange={(v) => onChange({ ...params, mediaLiteracyUniversal: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeInternational")}
                      value={params.internationalCooperation}
                      onChange={(v) => onChange({ ...params, internationalCooperation: v })}
                    />
                  </div>
                </div>
              )}

              {/* ANTI-EXTREME DROITE (visible en phases 2+) */}
              {phase >= 2 && (
                <div className="space-y-2 pt-3 border-t border-gray-800">
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg">🚫</span>
                    <h4 className="text-[11px] font-semibold text-orange-400 uppercase tracking-wider">
                      {t("simulator.orgCrimeFarRightTitle")}
                    </h4>
                  </div>
                  <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                    <ToggleRow
                      label={t("simulator.orgCrimeExitFR")}
                      value={params.exitFarRightProgram}
                      onChange={(v) =>
                        onChange({ ...params, exitFarRightProgram: v, exitFarRightBudget: v ? 10 : 0 })
                      }
                      hint={t("simulator.orgCrimeExitFRHint")}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimePrevFR")}
                      value={params.farRightPreventionEducation}
                      onChange={(v) => onChange({ ...params, farRightPreventionEducation: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeInfiltrate")}
                      value={params.infiltrateRecruitmentNetworks}
                      onChange={(v) => onChange({ ...params, infiltrateRecruitmentNetworks: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeBanParamili")}
                      value={params.banParamilitaryOrgs}
                      onChange={(v) => onChange({ ...params, banParamilitaryOrgs: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeCommunityResilience")}
                      value={params.communityResilienceProgram}
                      onChange={(v) => onChange({ ...params, communityResilienceProgram: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeCounterSpeech")}
                      value={params.counterSpeechCampaign}
                      onChange={(v) => onChange({ ...params, counterSpeechCampaign: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeDeplatform")}
                      value={params.deplatformHateContent}
                      onChange={(v) => onChange({ ...params, deplatformHateContent: v })}
                    />
                    <ToggleRow
                      label={t("simulator.orgCrimeSupportCommunities")}
                      value={params.supportTargetedCommunities}
                      onChange={(v) => onChange({ ...params, supportTargetedCommunities: v })}
                    />
                  </div>
                </div>
              )}

              {/* GESTION DES RISQUES */}
              <div className="space-y-2 pt-3 border-t border-gray-800">
                <div className="flex items-center gap-1.5">
                  <span className="text-lg">🛡️</span>
                  <h4 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                    {t("simulator.orgCrimeRiskMgmt")}
                  </h4>
                </div>
                <div className="bg-gray-800/30 rounded-lg px-3 py-1.5">
                  <ToggleRow
                    label={t("simulator.orgCrimeAdaptive")}
                    value={params.adaptiveEvaluation}
                    onChange={(v) => onChange({ ...params, adaptiveEvaluation: v })}
                  />
                  <ToggleRow
                    label={t("simulator.orgCrimeWhistleblower")}
                    value={params.whistleblowerProtection}
                    onChange={(v) => onChange({ ...params, whistleblowerProtection: v })}
                  />
                  <ToggleRow
                    label={t("simulator.orgCrimeAntiCorruption")}
                    value={params.antiCorruptionEnforcement}
                    onChange={(v) => onChange({ ...params, antiCorruptionEnforcement: v })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* MYTHS TAB */}
          {subTab === "myths" && (
            <div className="space-y-3">
              {ORGANIZED_CRIME_MYTHS.map((m) => (
                <div key={m.id} className="bg-gray-800/30 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <span className="text-lg shrink-0">❌</span>
                    <div>
                      <p className="text-xs font-semibold text-red-400">
                        {t("simulator.orgCrimeMythLabel")}: {m.myth}
                      </p>
                      <p className="text-xs font-semibold text-green-400 mt-1">
                        ✅ {t("simulator.orgCrimeRealityLabel")}: {m.reality}
                      </p>
                      <p className="text-[10px] text-gray-500 mt-1 italic">📊 {m.evidence}</p>
                      <p className="text-[9px] text-gray-600 mt-0.5">
                        Phase: {phases.find((ph) => ph.p === m.phase)?.label ?? m.phase}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* RISKS TAB */}
          {subTab === "risks" && (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-gray-800/30 rounded-lg p-2 text-center">
                  <p className="text-[10px] text-gray-400">{t("simulator.orgCrimeRiskArmed")}</p>
                  <p
                    className={`text-sm font-bold ${
                      output.armedResistanceRisk > 50 ? "text-red-400" : "text-yellow-400"
                    }`}
                  >
                    {fmtPct(output.armedResistanceRisk)}
                  </p>
                </div>
                <div className="bg-gray-800/30 rounded-lg p-2 text-center">
                  <p className="text-[10px] text-gray-400">{t("simulator.orgCrimeRiskPolitical")}</p>
                  <p
                    className={`text-sm font-bold ${
                      output.politicalCaptureRisk > 50 ? "text-red-400" : "text-yellow-400"
                    }`}
                  >
                    {fmtPct(output.politicalCaptureRisk)}
                  </p>
                </div>
                <div className="bg-gray-800/30 rounded-lg p-2 text-center">
                  <p className="text-[10px] text-gray-400">{t("simulator.orgCrimeRiskBacklash")}</p>
                  <p
                    className={`text-sm font-bold ${
                      output.authoritarianBacklashRisk > 50 ? "text-red-400" : "text-yellow-400"
                    }`}
                  >
                    {fmtPct(output.authoritarianBacklashRisk)}
                  </p>
                </div>
                <div className="bg-gray-800/30 rounded-lg p-2 text-center">
                  <p className="text-[10px] text-gray-400">{t("simulator.orgCrimeRiskCorruption")}</p>
                  <p
                    className={`text-sm font-bold ${
                      output.corruptionRisk > 50 ? "text-red-400" : "text-yellow-400"
                    }`}
                  >
                    {fmtPct(output.corruptionRisk)}
                  </p>
                </div>
              </div>
              <div className="bg-gray-800/30 rounded-lg p-3 text-center">
                <p className="text-[10px] text-gray-400 uppercase tracking-wider">
                  {t("simulator.orgCrimeFailureProb")}
                </p>
                <p
                  className={`text-lg font-bold ${
                    output.failureProbability > 50
                      ? "text-red-400"
                      : output.failureProbability > 30
                        ? "text-yellow-400"
                        : "text-green-400"
                  }`}
                >
                  {fmtPct(output.failureProbability)}
                </p>
                <p className="text-[9px] text-gray-600 mt-1 italic">{t("simulator.orgCrimeFailureNote")}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}