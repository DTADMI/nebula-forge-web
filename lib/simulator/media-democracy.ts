/**
 * Module médias, journalisme & démocratie - Simulateur v4
 *
 * Problèmes :
 *   - Concentration médiatique extrême au Canada : Postmedia contrôle 50%+
 *     des quotidiens, Bell/Rogers/Quebecor dominent télécom + médias
 *   - Fermetures de journaux locaux → « déserts médiatiques »
 *   - Corrélation documentée : moins de journaux = plus de corruption municipale
 *   - Confiance publique en chute : 39% font confiance aux médias (2025)
 *   - 80% des Canadiens voient de la désinformation au moins mensuellement
 *   - 55% pensent que les journalistes trompent délibérément (Edelman 2024)
 *
 * Solutions :
 *   - Médias publics renforcés et indépendants (Radio-Canada/CBC garantis)
 *   - Coopératives journalistiques (modèle CN2i, Rover, Pivot)
 *   - Fonds de journalisme local financé par taxe sur revenus publicitaires GAFAM
 *   - Éducation aux médias obligatoire dans les écoles
 *   - Régulation anti-concentration (plafond de propriété)
 *   - Soutien aux médias autochtones et communautaires
 *
 * Sources :
 *   - GMICP - Media and Internet Concentration in Canada 1984-2022
 *   - CCPA - News Deprivation in Canadian Communities (2025)
 *   - LSE - As Newspapers Close, Local Corruption Thrives (2024)
 *   - Digital News Report Canada (2025)
 *   - StatCan - Shifting Perceptions of Misinformation (2025)
 *   - Edelman Trust Barometer Canada (2024)
 *   - CN2i, The Rover, Pivot.quebec
 */

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export interface MediaDemocracyParams {
  // --- Financement public du journalisme ---
  publicBroadcasterFunding: number;       // G$ financement Radio-Canada/CBC (actuel ~1.2 G$)
  publicBroadcasterIndependence: boolean; // indépendance éditoriale garantie par loi
  localJournalismFund: boolean;           // fonds journalisme local financé par taxe GAFAM
  localJournalismFundAmount: number;      // G$ fonds journalisme local

  // --- Anti-concentration ---
  mediaOwnershipCap: boolean;             // plafond de propriété médiatique (max 15% marché)
  crossMediaOwnershipBan: boolean;        // interdiction propriété croisée télécoms-médias
  foreignOwnershipRestrictions: boolean;  // restrictions propriété étrangère renforcées
  antiMonopolyEnforcement: boolean;       // application stricte lois anti-monopole

  // --- Coopératives & indépendants ---
  journalismCoopSupport: boolean;         // soutien technique/financier aux coopératives journalistiques
  independentMediaTaxCredit: boolean;     // crédit impôt pour abonnements médias indépendants
  nonprofitMediaStatus: boolean;          // statut OBNL facilité pour médias d'intérêt public
  journalistCoopFund: number;             // M$ fonds démarrage coopératives journalistiques

  // --- Éducation aux médias ---
  mediaLiteracyCurriculum: boolean;       // éducation aux médias obligatoire au primaire/secondaire
  factCheckingPublicService: boolean;     // service public de vérification des faits
  digitalPlatformTransparency: boolean;   // transparence algorithmique obligatoire (réseaux sociaux)
  sourceOfInformationLabeling: boolean;   // étiquetage obligatoire des sources d'information

  // --- Diversité & inclusion ---
  indigenousMediaFunding: boolean;        // financement dédié aux médias autochtones
  communityRadioSupport: boolean;         // soutien renforcé radios communautaires
  mediaDiversityRequirements: boolean;    // exigences diversité dans salles de rédaction
}

export interface MediaMyth {
  id: string;
  myth: string;
  reality: string;
  evidence: string;
}

export interface MediaDemocracyOutput {
  // --- Financement ---
  publicBroadcasterBudget: number;        // G$ budget CBC/Radio-Canada
  localJournalismGrants: number;          // nombre subventions journalisme local
  journalistsFunded: number;              // journalistes financés par fonds public

  // --- Anti-concentration ---
  mediaOwnershipDiversity: number;        // % diversité propriété (actuel ~30%)
  newspapersRescued: number;              // journaux sauvés de la fermeture
  newsDesertsEliminated: number;          // déserts médiatiques éliminés (~300 au Canada)

  // --- Coopératives ---
  journalismCoopsCreated: number;         // coopératives journalistiques créées
  independentMediaSubscribers: number;    // milliers abonnés médias indépendants
  investigativeProjectsFunded: number;    // enquêtes d'investigation financées

  // --- Éducation ---
  mediaLiteracyStudents: number;          // milliers élèves formés/an
  factChecksPublished: number;            // milliers vérifications publiées/an
  misinformationReduction: number;        // % réduction désinformation perçue

  // --- Confiance ---
  mediaTrustIndex: number;                // % confiance dans les médias (actuel 39%)
  democraticAccountabilityScore: number;  // 0-100 score responsabilité démocratique

  // --- Contexte (données de référence) ---
  context: MediaContext;

  // --- Mythes ---
  myths: MediaMyth[];
}

export interface MediaContext {
  closedNewspapers: number;
  gafamAdRevenue: number;
  journalistsLaidOff: number;
  postmediaOwnershipShare: number;
}

// ═══════════════════════════════════════════════════════════════
// MYTHES
// ═══════════════════════════════════════════════════════════════

export const MEDIA_MYTHS: MediaMyth[] = [
  {
    id: "market-media",
    myth: "Le marché libre assure un journalisme de qualité. Si un journal ferme, c'est qu'il n'était pas viable.",
    reality: "Le journalisme est un bien public, pas une marchandise. Le marché ne finance pas le journalisme d'enquête local - il maximise les profits via clickbait, divertissement et contenu agrégé. Les déserts médiatiques créent de la corruption.",
    evidence: "LSE 2024 : chaque fermeture de journal local augmente la corruption municipale. 300+ communautés canadiennes n'ont PLUS AUCUN média local (CCPA 2025).",
  },
  {
    id: "media-bias",
    myth: "Tous les médias sont biaisés. Autant ne faire confiance à aucun.",
    reality: "Le cynisme généralisé est aussi dangereux que la crédulité. Les médias ont des biais, mais la solution est la diversité des sources + l'éducation aux médias, pas le rejet total. Le nihilisme informationnel profite aux manipulateurs.",
    evidence: "StatCan 2025 : 74% des Canadiens qui consomment 5+ sources différentes ont une confiance plus élevée dans l'information. La diversité des sources est le meilleur antidote.",
  },
  {
    id: "gafam-neutral",
    myth: "Google et Facebook ne sont que des plateformes neutres. Ce n'est pas leur faute si les journaux ferment.",
    reality: "Google et Meta captent 80%+ des revenus publicitaires numériques au Canada. Ils utilisent le contenu journalistique gratuitement tout en aspirant les revenus qui finançaient le journalisme. L'Australie (News Media Bargaining Code) a montré qu'on peut les contraindre à payer.",
    evidence: "Loi C-18 (Online News Act) : Meta a bloqué les nouvelles au Canada plutôt que de négocier. Google paie 100 M$/an au fonds de journalisme canadien. Meta = zéro.",
  },
];

// ═══════════════════════════════════════════════════════════════
// DÉFAUTS
// ═══════════════════════════════════════════════════════════════

export const DEFAULT_MEDIA_DEMOCRACY: MediaDemocracyParams = {
  publicBroadcasterFunding: 1.2,
  publicBroadcasterIndependence: false,
  localJournalismFund: false,
  localJournalismFundAmount: 0,
  mediaOwnershipCap: false,
  crossMediaOwnershipBan: false,
  foreignOwnershipRestrictions: false,
  antiMonopolyEnforcement: false,
  journalismCoopSupport: false,
  independentMediaTaxCredit: false,
  nonprofitMediaStatus: false,
  journalistCoopFund: 0,
  mediaLiteracyCurriculum: false,
  factCheckingPublicService: false,
  digitalPlatformTransparency: false,
  sourceOfInformationLabeling: false,
  indigenousMediaFunding: false,
  communityRadioSupport: false,
  mediaDiversityRequirements: false,
};

// ═══════════════════════════════════════════════════════════════
// CONSTANTES
// ═══════════════════════════════════════════════════════════════

const CBC_CURRENT_BUDGET = 1.2;            // G$
export const CANADA_NEWS_DESERTS = 300;    // communautés sans média local
export const CANADA_MEDIA_TRUST = 39;      // % confiance actuelle
export const CANADA_CLOSED_NEWSPAPERS = 470; // journaux fermés depuis 2008
export const CANADA_GAFAM_AD_REVENUE = 12.4; // G$ revenus pub numériques GAFAM au Canada
export const CANADA_JOURNALISTS_LAID_OFF = 15_000; // journalistes perdus depuis 2008
export const CANADA_NEWSPAPER_OWNERSHIP = 0.5; // 50% des quotidiens = Postmedia
export const MEDIA_DIVERSITY_CURRENT = 30;  // score diversité propriété actuel

// ═══════════════════════════════════════════════════════════════
// MOTEUR
// ═══════════════════════════════════════════════════════════════

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }
function round(n: number, d = 2) { return Math.round(n * 10 ** d) / 10 ** d; }

export function simulateMediaDemocracy(p: MediaDemocracyParams): MediaDemocracyOutput {
  // --- Financement public ---
  const publicBroadcasterBudget = round(Math.max(CBC_CURRENT_BUDGET, p.publicBroadcasterFunding));
  const localJournalismGrants = round(
    p.localJournalismFund
      ? Math.max(50, p.localJournalismFundAmount * 80)
      : 0
  );
  const journalistsFunded = round(
    (p.localJournalismFund ? p.localJournalismFundAmount * 500 : 0) +
    (p.publicBroadcasterFunding > CBC_CURRENT_BUDGET
      ? (p.publicBroadcasterFunding - CBC_CURRENT_BUDGET) * 300 : 0)
  );

  // --- Anti-concentration ---
  const mediaOwnershipDiversity = clamp(Math.round(
    MEDIA_DIVERSITY_CURRENT +
    (p.mediaOwnershipCap ? 30 : 0) +
    (p.crossMediaOwnershipBan ? 25 : 0) +
    (p.antiMonopolyEnforcement ? 15 : 0)
  ), 0, 100);
  const newspapersRescued = round(
    (p.localJournalismFund ? p.localJournalismFundAmount * 30 : 0) +
    (p.journalismCoopSupport ? 25 : 0) +
    (p.nonprofitMediaStatus ? 15 : 0)
  );
  const newsDesertsEliminated = round(
    (p.localJournalismFund ? Math.min(CANADA_NEWS_DESERTS, p.localJournalismFundAmount * 60) : 0) +
    (p.communityRadioSupport ? 20 : 0)
  );

  // --- Coopératives ---
  const journalismCoopsCreated = round(
    (p.journalismCoopSupport ? 8 : 0) +
    (p.journalistCoopFund / 5) +
    (p.nonprofitMediaStatus ? 5 : 0)
  );
  const independentMediaSubscribers = round(
    (p.independentMediaTaxCredit ? 250 : 0) +
    (p.journalismCoopSupport ? 80 : 0) +
    (p.nonprofitMediaStatus ? 50 : 0)
  );
  const investigativeProjectsFunded = round(
    (p.localJournalismFund ? p.localJournalismFundAmount * 25 : 0) +
    (p.journalistCoopFund / 50) +
    (p.publicBroadcasterFunding > 1.5 ? (p.publicBroadcasterFunding - 1.5) * 20 : 0)
  );

  // --- Éducation aux médias ---
  const mediaLiteracyStudents = round(
    p.mediaLiteracyCurriculum ? 850 : 0
  );
  const factChecksPublished = round(
    p.factCheckingPublicService ? 12 : 0
  );
  const misinformationReduction = clamp(Math.round(
    (p.mediaLiteracyCurriculum ? 20 : 0) +
    (p.factCheckingPublicService ? 15 : 0) +
    (p.digitalPlatformTransparency ? 10 : 0) +
    (p.sourceOfInformationLabeling ? 10 : 0)
  ), 0, 60);

  // --- Confiance ---
  const mediaTrustIndex = clamp(Math.round(
    CANADA_MEDIA_TRUST +
    (p.publicBroadcasterFunding > 1.5 ? 8 : 0) +
    (p.publicBroadcasterIndependence ? 10 : 0) +
    (p.mediaLiteracyCurriculum ? 8 : 0) +
    (p.factCheckingPublicService ? 6 : 0) +
    (p.mediaOwnershipCap ? 7 : 0) +
    (p.crossMediaOwnershipBan ? 5 : 0)
  ), 10, 85);

  // --- Score démocratique ---
  const democraticAccountabilityScore = clamp(Math.round(
    (p.localJournalismFund ? 20 : 0) +
    (p.publicBroadcasterIndependence ? 15 : 0) +
    (p.mediaOwnershipCap ? 12 : 0) +
    (p.crossMediaOwnershipBan ? 10 : 0) +
    (p.journalismCoopSupport ? 10 : 0) +
    (p.mediaLiteracyCurriculum ? 10 : 0) +
    (p.factCheckingPublicService ? 8 : 0) +
    (p.indigenousMediaFunding ? 8 : 0) +
    (p.antiMonopolyEnforcement ? 7 : 0)
  ), 0, 100);

  return {
    publicBroadcasterBudget,
    localJournalismGrants,
    journalistsFunded,
    mediaOwnershipDiversity,
    newspapersRescued,
    newsDesertsEliminated,
    journalismCoopsCreated,
    independentMediaSubscribers,
    investigativeProjectsFunded,
    mediaLiteracyStudents,
    factChecksPublished,
    misinformationReduction,
    mediaTrustIndex,
    democraticAccountabilityScore,
    context: {
      closedNewspapers: CANADA_CLOSED_NEWSPAPERS,
      gafamAdRevenue: CANADA_GAFAM_AD_REVENUE,
      journalistsLaidOff: CANADA_JOURNALISTS_LAID_OFF,
      postmediaOwnershipShare: CANADA_NEWSPAPER_OWNERSHIP,
    },
    myths: MEDIA_MYTHS,
  };
}