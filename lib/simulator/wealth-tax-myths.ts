/**
 * Module: Wealth tax limitations & in-kind tax payment
 * 
 * Documents:
 * 1. Why wealth taxes require large fortunes + avoidance issues
 * 2. In-kind payment mechanisms (shares, bonds, assets) and their regressive nature
 * 3. Myths to debunk about wealth taxes
 * 4. Progressive strategies for reducing wealth disparities
 * 
 * Sources:
 *   - Piketty — Capital et idéologie (2019)
 *   - Zucman — The Hidden Wealth of Nations (2015)
 *   - Saez & Zucman — The Triumph of Injustice (2019)
 *   - OCDE — The Role and Design of Net Wealth Taxes (2018)
 *   - Advani & Summers — UK Wealth Tax Commission (2020)
 */

// ═══════════════════════════════════════════════════════════════
// WEALTH TAX MYTHS — for educational display
// ═══════════════════════════════════════════════════════════════

export const WEALTH_TAX_MYTHS = [
  {
    id: "wt-myth-1",
    myth: "Un impôt sur la fortune touche tout le monde — même les petits épargnants.",
    reality: "Tous les impôts sur la fortune réels ont un seuil d'exemption élevé (1M$+, souvent 10-50M$). 99% de la population n'est pas concernée. En France, l'ISF ne touchait que 0.5% des ménages avant sa transformation en IFI (immobilier seulement).",
    evidence: "OCDE — The Role and Design of Net Wealth Taxes (2018) : seuils typiques entre 500k€ et 2M€ selon les pays.",
    source: "OCDE (2018), Saez & Zucman (2019)",
  },
  {
    id: "wt-myth-2",
    myth: "Les riches vont juste déplacer leur fortune à l'étranger — l'impôt ne rapportera rien.",
    reality: "L'évasion fiscale est un problème RÉEL mais il a des solutions : échange automatique d'informations bancaires (CRS/OCDE), registres publics des bénéficiaires effectifs, exit tax (taxe de départ). La Suisse et la Norvège ont des impôts sur la fortune depuis des décennies sans exode massif. Le vrai problème n'est pas l'impôt — c'est le manque de volonté politique de le faire appliquer.",
    evidence: "Zucman (2015) : 8% de la richesse mondiale est cachée offshore. Avec les bonnes mesures, ce taux tombe à 2-3%.",
    source: "Zucman — The Hidden Wealth of Nations (2015), OCDE — CRS Implementation",
  },
  {
    id: "wt-myth-3",
    myth: "Un impôt sur la fortune, c'est la double imposition — l'argent a déjà été imposé comme revenu.",
    reality: "60%+ des grandes fortunes sont des gains en capital NON RÉALISÉS — jamais imposés. Le PDG qui détient 500M$ d'actions n'a jamais payé d'impôt sur cette somme : il emprunte contre ses actions (buy, borrow, die). L'impôt sur la fortune est le SEUL impôt qui capture cette richesse qui échappe totalement à l'impôt sur le revenu.",
    evidence: "ProPublica — The Secret IRS Files (2021) : Bezos, Musk et al. ont payé un taux d'imposition effectif < 1% certaines années.",
    source: "ProPublica (2021), Saez & Zucman — The Triumph of Injustice (2019)",
  },
  {
    id: "wt-myth-4",
    myth: "Ça va tuer l'investissement et l'innovation — les entrepreneurs vont partir.",
    reality: "L'innovation est portée par les startups et la recherche publique, pas par les milliardaires. Les brevets, la R&D fondamentale, l'infrastructure numérique — tout est massivement financé par l'État. Les 'entrepreneurs' milliardaires héritent majoritairement (60%+ selon Piketty 2022) et investissent dans la rente, pas l'innovation. Un impôt sur la fortune bien conçu (exemption pour les PME, taux progressif) ne pénalise pas l'innovation réelle.",
    evidence: "Piketty (2022) : 60% des milliardaires ont hérité, contre 30-40% dans les années 1970.",
    source: "Piketty — Une brève histoire de l'égalité (2022), Mazzucato — The Entrepreneurial State (2013)",
  },
  {
    id: "wt-myth-5",
    myth: "C'est trop compliqué à évaluer — comment on fait pour savoir combien vaut un tableau, une collection d'art, un yacht ?",
    reality: "L'immobilier (50%+ de la richesse des ménages) et les actifs financiers (actions, obligations) sont déjà évalués quotidiennement par les marchés. Les œuvres d'art et yachts représentent < 2% de la richesse totale. Ne pas imposer la fortune à cause de 2% d'actifs difficiles à évaluer, c'est renoncer à 98% de l'assiette fiscale. Les pays qui ont un impôt sur la fortune (Norvège, Suisse, Espagne) ont des méthodes d'évaluation qui fonctionnent.",
    evidence: "OCDE — Wealth Tax Evaluation Methods (2020)",
    source: "OCDE (2018, 2020), Advani & Summers — UK Wealth Tax Commission (2020)",
  },
];

// ═══════════════════════════════════════════════════════════════
// IN-KIND TAX PAYMENT — explanation and regressive nature
// ═══════════════════════════════════════════════════════════════

export const IN_KIND_TAX_PAYMENT = {
  title: "Payer ses impôts en nature : actions, parts, obligations",
  summary: "Permettre aux grandes fortunes de payer leurs impôts en actions plutôt qu'en liquidités est une proposition qui semble pragmatique mais qui comporte des risques régressifs majeurs.",
  mechanism: "Au lieu de vendre des actions pour payer l'impôt (ce qui déclencherait un gain en capital imposable), le contribuable transfère directement des actions à l'État. L'État devient actionnaire — il peut soit conserver les actions, soit les vendre progressivement.",
  regressive_nature: [
    "1. Évite le gain en capital : vendre des actions déclenche l'impôt sur le gain en capital. Le paiement en nature contourne ce mécanisme, réduisant le taux d'imposition effectif du contribuable.",
    "2. Valorisation subjective : comment évaluer des actions non cotées ? Un fondateur de startup peut déclarer que ses actions valent 1M$ alors que la valeur réelle est 10x supérieure.",
    "3. Concentre le pouvoir d'État : l'État devient actionnaire de centaines d'entreprises, créant des conflits d'intérêts (régulateur + propriétaire).",
    "4. Illiquidité pour l'État : les actions non cotées sont difficiles à revendre. L'État reçoit du 'papier' au lieu de liquidités pour financer les services publics.",
    "5. Inégalité d'accès : seul un multimillionnaire avec des actions peut payer en nature. Un petit entrepreneur ou un salarié doit payer en cash.",
  ],
  alternatives: [
    "Impôt progressif sur la fortune en liquidités, avec possibilité d'échelonnement du paiement",
    "Exit tax sur les plus-values latentes au moment du départ fiscal",
    "Taxation des plus-values latentes (mark-to-market) pour les grandes fortunes (>50M$)",
    "Registre public des bénéficiaires effectifs pour empêcher la dissimulation",
  ],
  sources: [
    "Saez & Zucman — The Triumph of Injustice (2019)",
    "Zucman — The Hidden Wealth of Nations (2015)",
    "OCDE — The Role and Design of Net Wealth Taxes (2018)",
  ],
};

// ═══════════════════════════════════════════════════════════════
// PROGRESSIVE STRATEGIES TO REDUCE WEALTH DISPARITIES
// ═══════════════════════════════════════════════════════════════

export const PROGRESSIVE_WEALTH_STRATEGIES = [
  {
    strategy: "Impôt progressif sur la fortune (net wealth tax)",
    description: "Taux 0% en dessous de 1-5M$, 1-2% entre 5-50M$, 3-5% au-dessus de 50M$. Réduit mécaniquement la concentration en captant une fraction de la richesse accumulée.",
    timeline: "Effet immédiat sur la concentration, 10-20 ans pour réduire significativement les inégalités",
    evidence: "Saez & Zucman (2019) : un impôt de 2% sur la fortune >50M$ + 3% >1G$ réduirait la part du top 0.1% de 20% à 12% en 10 ans.",
  },
  {
    strategy: "Succession et héritage — taux progressif + exemption PME/fermes",
    description: "60% de la richesse des milliardaires est héritée. Un impôt successoral avec taux marginal 45-55% au-dessus de 10M$ brise la concentration dynastique.",
    timeline: "Effet générationnel : 30-50 ans pour transformer la structure de propriété",
    evidence: "Piketty (2022), OCDE Inheritance Taxation (2021)",
  },
  {
    strategy: "Fonds de dotation universel (baby bonds / capital universel)",
    description: "Chaque citoyen·ne reçoit un capital de départ (ex: 50 000$) à 18 ans, financé par l'impôt sur la fortune. Corrige l'inégalité des chances dès le départ.",
    timeline: "Effet immédiat pour les jeunes, générationnel pour la structure de richesse",
    evidence: "Darrick Hamilton — Baby Bonds (2019), Thomas Piketty — capital universel (2019)",
  },
  {
    strategy: "Fonds souverain collectif (Alaska model / Norway model)",
    description: "Les revenus des ressources naturelles et des nationalisations sont placés dans un fonds qui verse un dividende annuel à TOUS les citoyens. L'Alaska verse ~1 600$/an par résident depuis 1982.",
    timeline: "Effet progressif : 10-20 ans pour constituer un fonds significatif",
    evidence: "Alaska Permanent Fund (depuis 1976), Norway Government Pension Fund Global (1 400 G$)",
  },
  {
    strategy: "Démocratisation de la propriété — coopératives et ESOP",
    description: "Inciter fiscalement les entreprises à transférer leur capital aux employé·es (Employee Stock Ownership Plans). Les coopératives de travail (Mondragon, Espagne) démontrent que la propriété collective fonctionne.",
    timeline: "10-20 ans pour une transformation sectorielle",
    evidence: "Mondragon Corporation (80 000 employés-propriétaires), ESOP aux États-Unis (14 millions de participants)",
  },
  {
    strategy: "Plafonnement des salaires et des dividendes (ratio maximum)",
    description: "Loi limitant le ratio entre le salaire le plus élevé et le salaire médian dans une entreprise (ex: 20:1). Redirige les profits vers les salaires, l'investissement et les baisses de prix, pas les dividendes.",
    timeline: "Effet immédiat sur les inégalités salariales, 5-10 ans pour les inégalités de richesse",
    evidence: "Mondragon (ratio 6:1), movement for maximum wage (UK Labour, 2019)",
  },
];

export const WEALTH_TAX_COUNTRY_MODELS = [
  { country: "Norvège", rate: "0.85% (municipal + état)", threshold: "170 000$ (USD)", since: "1892", notes: "L'un des plus anciens et stables. Taux modeste mais large assiette." },
  { country: "Suisse", rate: "0.1-1% (varie par canton)", threshold: "Variable par canton", since: "1840", notes: "Modèle décentralisé. Taux bas mais stable depuis 180 ans." },
  { country: "Espagne", rate: "0.2-3.5% (progressif)", threshold: "700 000€ (exemption)", since: "2011 — temporaire devenu permanent", notes: "Taux progressif. Exemption pour résidence principale jusqu'à 300 000€." },
  { country: "France (ISF → IFI)", rate: "0.5-1.5% (ISF) → 0.5-1.5% (IFI)", threshold: "1.3M€", since: "1982-2017 (ISF), 2018+ (IFI)", notes: "Macron a transformé l'ISF en IFI (immobilier seulement), réduisant les recettes de 5G€ à 1.5G€." },
  { country: "Argentine", rate: "0.5-1.75%", threshold: "Variable", since: "2020", notes: "Impôt exceptionnel sur les grandes fortunes pour financer la réponse COVID." },
];