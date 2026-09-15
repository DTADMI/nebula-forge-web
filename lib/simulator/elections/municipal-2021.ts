/**
 * Simulateur électoral - Élections municipales de Montréal, 7 novembre 2021.
 *
 * Trois partis principaux : Projet Montréal (Valérie Plante), Ensemble Montréal
 * (Denis Coderre), Mouvement Montréal (Balarama Holness).
 *
 * Les budgets municipaux touchent surtout les taxes foncières, le logement,
 * le transport collectif et les services de proximité. Beaucoup d'impacts sont
 * donc qualitatifs ou indirects ; nous l'indiquons explicitement.
 */

import type { ElectionScenario } from "./types";
import { impact, qualitative } from "./types";

export const MUNICIPAL_2021: ElectionScenario = {
  id: "municipal-2021",
  title: {
    fr: "Simulateur électoral municipal - Montréal 2021",
    en: "Municipal Election Simulator - Montreal 2021",
  },
  subtitle: {
    fr: "Replongez dans les programmes de Projet Montréal, d'Ensemble Montréal et de Mouvement Montréal au scrutin du 7 novembre 2021, et voyez comment chaque vision touchait votre quotidien.",
    en: "Revisit the platforms of Projet Montréal, Ensemble Montréal and Mouvement Montréal at the November 7, 2021 vote, and see how each vision touched your daily life.",
  },
  electionDate: { fr: "Scrutin : 7 novembre 2021", en: "Election: November 7, 2021" },
  jurisdiction: { fr: "Ville de Montréal", en: "City of Montreal" },
  disclaimer: {
    fr: "Le budget municipal touche surtout les taxes foncières, le logement, le transport et les services. Beaucoup d'impacts sont qualitatifs ou à long terme. Estimations simplifiées à des fins de comparaison, pas des prédictions.",
    en: "Municipal budgets mostly touch property taxes, housing, transit and services. Many impacts are qualitative or long-term. Simplified estimates for comparison, not predictions.",
  },
  categories: [
    { id: "taxes-foncieres", label: { fr: "Taxes foncières", en: "Property taxes" }, icon: "🏡" },
    { id: "logement", label: { fr: "Logement", en: "Housing" }, icon: "🏠" },
    { id: "transport", label: { fr: "Transport & mobilité", en: "Transport & mobility" }, icon: "🚲" },
    { id: "securite", label: { fr: "Sécurité publique", en: "Public safety" }, icon: "🛡️" },
    { id: "langue", label: { fr: "Langue & statut", en: "Language & status" }, icon: "🗣️" },
    { id: "urbanisme", label: { fr: "Urbanisme & quartiers", en: "Urbanism & neighbourhoods" }, icon: "🏙️" },
  ],
  parties: [
    // ─────────────────────────────────── Projet Montréal ────────────────────
    {
      id: "projet-montreal",
      name: { fr: "Projet Montréal", en: "Projet Montréal" },
      leader: { fr: "Valérie Plante", en: "Valérie Plante" },
      color: "#2e7d32",
      positioning: {
        fr: "Centre-gauche municipal, écologiste : ville de 15 minutes, mobilité active et logement abordable.",
        en: "Centre-left municipal, green: 15-minute city, active mobility and affordable housing.",
      },
      tagline: { fr: "Une ville pour aujourd'hui et pour demain", en: "A city for today and tomorrow" },
      highlights: [
        { fr: "60 000 logements abordables", en: "60,000 affordable homes" },
        { fr: "Hausses de taxes limitées à l'inflation", en: "Tax hikes capped at inflation" },
        { fr: "Ville de 15 minutes", en: "15-minute city" },
      ],
      measures: [
        {
          id: "property-tax",
          category: "taxes-foncieres",
          label: { fr: "Hausses de taxes limitées à l'inflation", en: "Tax hikes capped at inflation" },
          description: {
            fr: "Limiter la hausse annuelle des taxes foncières au taux d'inflation.",
            en: "Cap annual property tax increases at the inflation rate.",
          },
          impact: (p) => {
            if (p.housingStatus !== "owner") return qualitative({
              fr: "Sans propriété, pas d'impact direct sur la taxe foncière.",
              en: "No direct property tax impact if you don't own.",
            });
            return impact(100, {
              fr: "Un propriétaire évite quelques dizaines à ~150 $/an de hausse par rapport à un scénario de hausses plus fortes.",
              en: "An owner avoids tens to ~$150/year in increases versus a steeper-hike scenario.",
            }, "low", 40, 180);
          },
        },
        {
          id: "affordable-housing",
          category: "logement",
          label: { fr: "60 000 logements abordables", en: "60,000 affordable homes" },
          description: {
            fr: "Soutenir la construction de 60 000 logements abordables et limiter la spéculation immobilière.",
            en: "Support the construction of 60,000 affordable homes and limit real-estate speculation.",
          },
          impact: () => qualitative({
            fr: "Vise les locataires et ménages en attente d'un logement abordable. Effet direct seulement si admissible.",
            en: "Targets renters and households waiting for affordable housing. Direct effect only if eligible.",
          }),
        },
        {
          id: "rev-transit",
          glossary: "public-transit",
          category: "transport",
          label: { fr: "Réseau Express Vélo (REV) et transport collectif", en: "Express Bike Network (REV) and transit" },
          description: {
            fr: "Étendre le réseau cyclable sécurisé (REV) et investir dans le transport collectif.",
            en: "Expand the protected bike network (REV) and invest in transit.",
          },
          impact: (p) => {
            const benefit = p.carsOwned === 0 ? 160 : 60;
            return impact(benefit, {
              fr: "Les ménages sans voiture (vélo, transport collectif) gagnent le plus. Propriétaires de voiture : bénéfice modeste, parfois moins de stationnement.",
              en: "Car-free households (bike, transit) gain the most. Car owners: modest benefit, sometimes less parking.",
            }, "low", 0, p.carsOwned === 0 ? 300 : 150);
          },
        },
        {
          id: "spvm-funding",
          glossary: "alternatives-to-police",
          category: "securite",
          label: { fr: "Maintien du financement du SPVM", en: "Maintain SPVM police funding" },
          description: {
            fr: "Maintenir le financement du Service de police de la Ville de Montréal.",
            en: "Maintain funding for the Montreal police service (SPVM).",
          },
          impact: () => qualitative({
            fr: "Statu quo sur le budget policier. Pas d'impact direct en dollars.",
            en: "Status quo on the police budget. No direct dollar impact.",
          }),
        },
        {
          id: "15min-city",
          category: "urbanisme",
          label: { fr: "Ville de 15 minutes", en: "15-minute city" },
          description: {
            fr: "Écoles, commerces, parcs et services accessibles en 15 minutes à pied ou à vélo de chaque résidence.",
            en: "Schools, shops, parks and services within a 15-minute walk or bike ride of every home.",
          },
          impact: () => qualitative({
            fr: "Qualité de vie, moins de déplacements forcés. Bénéfice diffus, pas de gain direct chiffrable.",
            en: "Quality of life, fewer forced trips. Diffuse benefit, no direct quantifiable gain.",
          }),
        },
      ],
    },

    // ─────────────────────────────────── Ensemble Montréal ──────────────────
    {
      id: "ensemble-montreal",
      name: { fr: "Ensemble Montréal", en: "Ensemble Montréal" },
      leader: { fr: "Denis Coderre", en: "Denis Coderre" },
      color: "#f9a825",
      positioning: {
        fr: "Centre, pragmatique : sécurité, mobilité routière et prudence budgétaire au premier plan.",
        en: "Centre, pragmatic: safety, road mobility and fiscal prudence first.",
      },
      tagline: { fr: "Le pragmatisme avant les licornes", en: "Pragmatism before unicorns" },
      highlights: [
        { fr: "50 000 logements dont 10 000 abordables", en: "50,000 homes including 10,000 affordable" },
        { fr: "« Silicon Valley verte » dans l'Est", en: "Green Silicon Valley in the East" },
        { fr: "Prudence financière", en: "Fiscal prudence" },
      ],
      measures: [
        {
          id: "housing-50k",
          category: "logement",
          label: { fr: "50 000 logements en 4 ans (10 000 abordables)", en: "50,000 homes in 4 years (10,000 affordable)" },
          description: {
            fr: "Un « remède de cheval » contre la crise du logement : 50 000 unités dont 10 000 abordables.",
            en: "A shock remedy for the housing crisis: 50,000 units including 10,000 affordable.",
          },
          impact: () => qualitative({
            fr: "Offre accrue pour détendre le marché. Effet à moyen terme, difficile à chiffrer individuellement.",
            en: "More supply to cool the market. Medium-term effect, hard to quantify individually.",
          }),
        },
        {
          id: "mobility",
          glossary: "public-transit",
          category: "transport",
          label: { fr: "Achever les chantiers + parcs-o-bus", en: "Finish projects + park-and-ride" },
          description: {
            fr: "Achever les chantiers en cours, favoriser le covoiturage, les navettes et les stationnements incitatifs.",
            en: "Finish ongoing projects, encourage carpooling, shuttles and park-and-ride lots.",
          },
          impact: (p) => {
            const benefit = p.carsOwned > 0 ? 170 : 60;
            return impact(benefit, {
              fr: "Les automobilistes (banlieue, déplacements en voiture) gagnent en fluidité et en temps. Piétons et cyclistes : bénéfice moindre.",
              en: "Drivers (suburbs, car trips) gain in flow and time. Pedestrians and cyclists: smaller benefit.",
            }, "low", 0, p.carsOwned > 0 ? 320 : 150);
          },
        },
        {
          id: "security",
          glossary: "alternatives-to-police",
          category: "securite",
          label: { fr: "Lutte contre la violence armée", en: "Fight against gun violence" },
          description: {
            fr: "Priorité à la sécurité publique et à la lutte contre la violence armée, avec un volet policier renforcé.",
            en: "Priority on public safety and fighting gun violence, with a stronger police component.",
          },
          impact: () => qualitative({
            fr: "Effet sur le sentiment de sécurité et la criminalité, pas sur votre budget personnel.",
            en: "Affects feelings of safety and crime, not your personal budget.",
          }),
        },
        {
          id: "fiscal-prudence",
          category: "taxes-foncieres",
          label: { fr: "Prudence budgétaire", en: "Fiscal prudence" },
          description: {
            fr: "Limiter les dépenses et les hausses de taxes, priorité aux « Montréalais ordinaires ».",
            en: "Limit spending and tax hikes, prioritize ordinary Montrealers.",
          },
          impact: (p) => {
            if (p.housingStatus !== "owner") return qualitative({
              fr: "Sans propriété, pas d'impact direct sur la taxe foncière.",
              en: "No direct property tax impact if you don't own.",
            });
            return impact(110, {
              fr: "Contenir les hausses de taxes protège les propriétaires de quelques dizaines à ~150 $/an.",
              en: "Containing tax hikes shields owners from tens to ~$150/year.",
            }, "low", 40, 200);
          },
        },
        {
          id: "downtown-east",
          category: "urbanisme",
          label: { fr: "Redynamiser le centre-ville et l'Est", en: "Revive downtown and the East" },
          description: {
            fr: "Redonner son effervescence au centre-ville et désenclaver l'Est pour en faire une « Silicon Valley verte ».",
            en: "Bring downtown back to life and open up the East into a green Silicon Valley.",
          },
          impact: () => qualitative({
            fr: "Emplois et vitalité économique à terme. Pas de gain direct en dollars pour un ménage.",
            en: "Jobs and economic vitality over time. No direct dollar gain for a household.",
          }),
        },
      ],
    },

    // ─────────────────────────────────── Mouvement Montréal ─────────────────
    {
      id: "mouvement-montreal",
      name: { fr: "Mouvement Montréal", en: "Mouvement Montréal" },
      leader: { fr: "Balarama Holness", en: "Balarama Holness" },
      color: "#8e24aa",
      positioning: {
        fr: "Centre, axé sur l'inclusion : statut bilingue, multiculturalisme et réaffectation du budget policier.",
        en: "Centre, inclusion-focused: bilingual status, multiculturalism and reallocating the police budget.",
      },
      tagline: { fr: "Une ville bilingue et multiculturelle", en: "A bilingual, multicultural city" },
      highlights: [
        { fr: "Montréal, ville officiellement bilingue", en: "Montreal, officially bilingual" },
        { fr: "Réaffectation du budget policier", en: "Reallocation of the police budget" },
        { fr: "Référendum sur le statut linguistique", en: "Referendum on language status" },
      ],
      measures: [
        {
          id: "police-cut",
          glossary: "alternatives-to-police",
          category: "securite",
          label: { fr: "Réaffectation du budget policier", en: "Reallocation of the police budget" },
          description: {
            fr: "Réduire le budget du SPVM et réinvestir dans les services communautaires et la prévention.",
            en: "Cut the SPVM budget and reinvest in community services and prevention.",
          },
          impact: () => qualitative({
            fr: "Redistribution du budget vers la prévention et les services sociaux. Pas d'impact direct en dollars, effets débattus sur la sécurité.",
            en: "Budget shift toward prevention and social services. No direct dollar impact; security effects debated.",
          }),
        },
        {
          id: "bilingual",
          category: "langue",
          label: { fr: "Statut bilingue officiel", en: "Official bilingual status" },
          description: {
            fr: "Reconnaître Montréal comme une ville officiellement bilingue (français et anglais) et tenir un référendum.",
            en: "Recognize Montreal as officially bilingual (French and English) and hold a referendum.",
          },
          impact: () => qualitative({
            fr: "Changement symbolique et administratif majeur. Pas d'impact financier direct sur votre ménage.",
            en: "Major symbolic and administrative change. No direct financial impact on your household.",
          }),
        },
        {
          id: "multicultural",
          category: "urbanisme",
          label: { fr: "Ville multiculturelle et inclusive", en: "Multicultural, inclusive city" },
          description: {
            fr: "Politiques d'inclusion et de reconnaissance de la diversité montréalaise.",
            en: "Inclusion policies and recognition of Montreal's diversity.",
          },
          impact: () => qualitative({
            fr: "Effet sur le vivre-ensemble et les services d'accueil. Pas de gain direct en dollars.",
            en: "Affects social cohesion and welcome services. No direct dollar gain.",
          }),
        },
        {
          id: "housing",
          category: "logement",
          label: { fr: "Logement abordable et social", en: "Affordable and social housing" },
          description: {
            fr: "Engagements en logement abordable et social, en complément d'une vision inclusive de la ville.",
            en: "Commitments to affordable and social housing, alongside an inclusive vision of the city.",
          },
          impact: () => qualitative({
            fr: "Vise les ménages en attente d'un logement abordable. Effet direct seulement si admissible.",
            en: "Targets households waiting for affordable housing. Direct effect only if eligible.",
          }),
        },
      ],
    },
  ],
  sources: [
    { label: "Projet Montréal - Plateforme électorale 2021", url: "https://projetmontreal.org/" },
    { label: "La Presse - Plateforme de 250 engagements de Projet Montréal", url: "https://www.lapresse.ca/actualites/grand-montreal/2021-10-06/projet-montreal/une-plateforme-electorale-de-250-engagements-pour-valerie-plante.php" },
    { label: "La Presse - Coderre promet 50 000 logements", url: "https://www.lapresse.ca/actualites/grand-montreal/2021-10-08/elections-municipales/denis-coderre-promet-50-000-logements-en-quatre-ans-a-montreal.php" },
    { label: "Journal Métro - Coderre dévoile son programme", url: "https://journalmetro.com/actualites/montreal/2701399/denis-coderre-devoile-programme-ensemble-montreal/" },
    { label: "Mouvement Montréal - Annonce du bilinguisme", url: "https://www.mouvementmtl.com/fr/bilingualism-announcement" },
    { label: "CBC - Balarama Holness maintient ses engagements", url: "https://www.cbc.ca/news/canada/montreal/balarama-holness-mouvement-montreal-platform-ralliement-1.6204866" },
  ],
};
