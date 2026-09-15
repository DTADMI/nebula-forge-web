/**
 * Simulateur électoral - Élections municipales de Montréal, 2 novembre 2025.
 *
 * Cinq partis représentés : Ensemble Montréal (Soraya Martinez Ferrada),
 * Projet Montréal (Luc Rabouin), Transition Montréal (Craig Sauvé),
 * Action Montréal (Gilbert Thibodeau) et Futur Montréal (Jean-François Kacou).
 *
 * Résultat historique : Soraya Martinez Ferrada élue mairesse (~43 %),
 * mettant fin à l'ère Projet Montréal (Valérie Plante ne se représentait pas).
 *
 * Enjeux 2025 : crise du logement (n° 1), itinérance (n° 2), taxation,
 * circulation, transport collectif et criminalité (sondage Léger).
 *
 * Les impacts sont souvent qualitatifs ou indirects (le municipal touche
 * surtout les taxes foncières, le logement, le transport et les services) ;
 * nous l'indiquons explicitement.
 */

import type { ElectionScenario } from "./types";
import { impact, qualitative } from "./types";

export const MUNICIPAL_2025: ElectionScenario = {
  id: "municipal-2025",
  title: {
    fr: "Simulateur électoral municipal - Montréal 2025",
    en: "Municipal Election Simulator - Montreal 2025",
  },
  subtitle: {
    fr: "Comparez les programmes d'Ensemble Montréal, de Projet Montréal, de Transition Montréal, d'Action Montréal et de Futur Montréal au scrutin du 2 novembre 2025, et voyez l'impact estimé sur votre logement, vos taxes et vos services.",
    en: "Compare the platforms of Ensemble Montreal, Projet Montreal, Transition Montreal, Action Montreal and Futur Montreal at the November 2, 2025 vote, and see the estimated impact on your housing, your taxes and your services.",
  },
  electionDate: { fr: "Scrutin : 2 novembre 2025", en: "Election: November 2, 2025" },
  jurisdiction: { fr: "Ville de Montréal", en: "City of Montreal" },
  disclaimer: {
    fr: "Le municipal touche surtout les taxes foncières, le logement, l'itinérance, le transport et la propreté. Beaucoup d'impacts sont qualitatifs ou à long terme. Résultat réel : Ensemble Montréal élu. Estimations simplifiées à des fins de comparaison, pas des prédictions.",
    en: "Municipal politics mostly touch property taxes, housing, homelessness, transport and cleanliness. Many impacts are qualitative or long-term. Actual result: Ensemble Montreal elected. Simplified estimates for comparison, not predictions.",
  },
  categories: [
    { id: "taxes-foncieres", label: { fr: "Taxes foncières & finances", en: "Property taxes & finances" }, icon: "🏡" },
    { id: "logement", label: { fr: "Logement", en: "Housing" }, icon: "🏠" },
    { id: "itinerance", label: { fr: "Itinérance", en: "Homelessness" }, icon: "🏕️" },
    { id: "securite", label: { fr: "Sécurité publique", en: "Public safety" }, icon: "🛡️" },
    { id: "transport", label: { fr: "Transport & mobilité", en: "Transport & mobility" }, icon: "🚆" },
    { id: "proprete", label: { fr: "Propreté & services", en: "Cleanliness & services" }, icon: "🧹" },
    { id: "urbanisme", label: { fr: "Urbanisme & quartiers", en: "Urbanism & neighbourhoods" }, icon: "🏙️" },
  ],
  parties: [
    // ──────────────────────────── Ensemble Montréal ─────────────────────────
    {
      id: "ensemble-2025",
      name: { fr: "Ensemble Montréal", en: "Ensemble Montreal" },
      leader: { fr: "Soraya Martinez Ferrada", en: "Soraya Martinez Ferrada" },
      color: "#f9a825",
      positioning: {
        fr: "Centre, pragmatique : logement, itinérance, sécurité et propreté au premier plan, avec une gestion rigoureuse.",
        en: "Centre, pragmatic: housing, homelessness, safety and cleanliness first, with rigorous management.",
      },
      tagline: { fr: "Écouter et agir", en: "Listen and act" },
      highlights: [
        { fr: "Fonds pour l'abordabilité (logement)", en: "Affordability fund (housing)" },
        { fr: "Groupe d'intervention tactique en itinérance (GITI)", en: "Tactical homelessness intervention group" },
        { fr: "Six chantiers prioritaires", en: "Six priority work sites" },
      ],
      measures: [
        {
          id: "housing-fund",
          category: "logement",
          label: { fr: "Fonds pour l'abordabilité", en: "Affordability fund" },
          description: {
            fr: "Partenariat Ville-privé-OBNL utilisant la capacité foncière municipale pour accélérer le logement abordable et social.",
            en: "A city-private-nonprofit partnership using municipal land to accelerate affordable and social housing.",
          },
          impact: () => qualitative({
            fr: "Offre accrue pour détendre le marché. Effet direct surtout pour les ménages en attente d'un logement abordable.",
            en: "More supply to cool the market. Direct effect mainly for households waiting for affordable housing.",
          }),
        },
        {
          id: "itinerance",
          category: "itinerance",
          label: { fr: "Régler l'itinérance (GITI, tableaux de bord)", en: "Fix homelessness (intervention group, dashboards)" },
          description: {
            fr: "Démanteler les campements en quatre ans, groupe d'intervention tactique, tableaux de bord publics et logement d'abord.",
            en: "Dismantle encampments in four years, a tactical intervention group, public dashboards and housing first.",
          },
          impact: () => qualitative({
            fr: "Vise à rendre l'espace public et les quartiers plus paisibles. Pas d'impact direct en dollars sur votre ménage, mais un effet visible sur la cohabitation.",
            en: "Aims to make public space and neighbourhoods calmer. No direct dollar impact on your household, but a visible effect on coexistence.",
          }),
        },
        {
          id: "security",
          glossary: "alternatives-to-police",
          category: "securite",
          label: { fr: "Renforcer le sentiment de sécurité", en: "Strengthen the feeling of safety" },
          description: {
            fr: "Priorité à la sécurité publique et à la lutte contre la violence et l'insécurité dans les quartiers.",
            en: "Priority on public safety and fighting violence and insecurity in neighbourhoods.",
          },
          impact: () => qualitative({
            fr: "Effet sur le sentiment de sécurité et la criminalité, pas sur votre budget personnel.",
            en: "Affects feelings of safety and crime, not your personal budget.",
          }),
        },
        {
          id: "cleanliness",
          category: "proprete",
          label: { fr: "Ville propre", en: "A clean city" },
          description: {
            fr: "Améliorer la propreté des rues, des parcs et des quartiers, avec une administration dégourdie de la bureaucratie.",
            en: "Improve the cleanliness of streets, parks and neighbourhoods, with an administration unburdened from bureaucracy.",
          },
          impact: () => qualitative({
            fr: "Cadre de vie plus agréable. Pas de gain direct en dollars, mais un effet quotidien visible.",
            en: "A more pleasant living environment. No direct dollar gain, but a visible daily effect.",
          }),
        },
        {
          id: "mobility",
          category: "transport",
          label: { fr: "Mobilité fluide, sécuritaire et inclusive", en: "Fluid, safe and inclusive mobility" },
          description: {
            fr: "Mobilité tous modes : fluidifier la circulation, sécuriser les déplacements, sans opposer voiture, vélo et transport collectif.",
            en: "All-mode mobility: smooth traffic, safer trips, without pitting car, bike and transit against each other.",
          },
          impact: (p) => {
            const benefit = p.carsOwned > 0 ? 140 : 70;
            return impact(benefit, {
              fr: "Les automobilistes (banlieue, déplacements en voiture) gagnent en fluidité. Usagers du transport collectif : bénéfice moindre.",
              en: "Drivers (suburbs, car trips) gain in flow. Transit users: smaller benefit.",
            }, "low", 0, p.carsOwned > 0 ? 280 : 150);
          },
        },
        {
          id: "fiscal-rigor",
          category: "taxes-foncieres",
          label: { fr: "Gestion rigoureuse des finances", en: "Rigorous financial management" },
          description: {
            fr: "Contenir les dépenses et les hausses de taxes, gérer la Ville avec rigueur et efficacité.",
            en: "Contain spending and tax hikes, manage the city with rigour and efficiency.",
          },
          impact: (p) => {
            if (p.housingStatus !== "owner") return qualitative({
              fr: "Sans propriété, pas d'impact direct sur la taxe foncière.",
              en: "No direct property tax impact if you don't own.",
            });
            return impact(110, {
              fr: "Contenir les hausses de taxes protège les propriétaires de quelques dizaines à ~150 $/an.",
              en: "Containing tax hikes shields owners from tens to ~$150/year.",
            }, "low", 40, 180);
          },
        },
      ],
    },

    // ──────────────────────────── Projet Montréal ───────────────────────────
    {
      id: "projet-2025",
      name: { fr: "Projet Montréal", en: "Projet Montreal" },
      leader: { fr: "Luc Rabouin", en: "Luc Rabouin" },
      color: "#2e7d32",
      positioning: {
        fr: "Centre-gauche, gestionnaire : logement d'abord, tarification sociale du transport et taxes prévisibles.",
        en: "Centre-left, managerial: housing first, social transit pricing and predictable taxes.",
      },
      tagline: { fr: "Maire du 514, pas du 450", en: "Mayor of the 514, not the 450" },
      highlights: [
        { fr: "500 logements modulaires + 500 transitoires", en: "500 modular + 500 transitional homes" },
        { fr: "Fonds de garantie de 100 M$", en: "$100M guarantee fund" },
        { fr: "Taxes résidentielles limitées à 2-3 %/an", en: "Residential taxes capped at 2-3%/year" },
      ],
      measures: [
        {
          id: "social-housing",
          category: "logement",
          label: { fr: "Sortir tout le monde de la rue d'ici 2030", en: "Get everyone off the street by 2030" },
          description: {
            fr: "500 unités modulaires, 500 logements transitoires, Fonds de garantie de 100 M$ et protection des maisons de chambre et des RPA.",
            en: "500 modular units, 500 transitional homes, a $100M guarantee fund, and protection of rooming houses and retirement homes.",
          },
          impact: () => qualitative({
            fr: "Vise les locataires et ménages vulnérables. Effet direct surtout si vous êtes en attente d'un logement abordable.",
            en: "Targets renters and vulnerable households. Direct effect mainly if you are waiting for affordable housing.",
          }),
        },
        {
          id: "property-tax-cap",
          category: "taxes-foncieres",
          label: { fr: "Hausses de taxes limitées à 2-3 %", en: "Tax hikes capped at 2-3%" },
          description: {
            fr: "Limiter la hausse des taxes résidentielles entre 2 % et 3 % par année pour offrir de la prévisibilité.",
            en: "Cap residential tax increases between 2% and 3% a year for predictability.",
          },
          impact: (p) => {
            if (p.housingStatus !== "owner") return qualitative({
              fr: "Sans propriété, pas d'impact direct sur la taxe foncière.",
              en: "No direct property tax impact if you don't own.",
            });
            return impact(130, {
              fr: "Un propriétaire évite quelques dizaines à ~200 $/an par rapport à des hausses plus fortes.",
              en: "An owner avoids tens to ~$200/year versus steeper hikes.",
            }, "medium", 50, 220);
          },
        },
        {
          id: "transit-social-fare",
          glossary: "public-transit",
          category: "transport",
          label: { fr: "Tarification sociale du transport collectif", en: "Social transit pricing" },
          description: {
            fr: "Tarif réduit du transport collectif (bus, métro) pour les ménages à faible revenu.",
            en: "Reduced transit fares (bus, metro) for low-income households.",
          },
          impact: (p) => {
            const eligible = p.householdIncome < 55_000 && p.carsOwned === 0;
            if (!eligible) return qualitative({
              fr: "Vise les ménages à faible revenu sans voiture. Sans effet direct au-delà du seuil.",
              en: "Targets low-income, car-free households. No direct effect above the threshold.",
            });
            return impact(320, {
              fr: "Un tarif social peut économiser environ 250-400 $/an de transport collectif pour un ménage admissible.",
              en: "A social fare can save roughly $250-400/year in transit for an eligible household.",
            }, "medium", 250, 400);
          },
        },
        {
          id: "simplify-city",
          category: "urbanisme",
          label: { fr: "Simplifier la ville (règlement métropole mixte)", en: "Simplify the city (mixed metropolis bylaw)" },
          description: {
            fr: "Remplacer le Règlement pour une métropole mixte dès les 100 premiers jours et accélérer le logement hors marché.",
            en: "Replace the mixed-metropolis bylaw within the first 100 days and accelerate off-market housing.",
          },
          impact: () => qualitative({
            fr: "Vise à accélérer la construction et simplifier les permis. Effet indirect sur les loyers et les prix à terme.",
            en: "Aims to speed up construction and simplify permits. Indirect effect on rents and prices over time.",
          }),
        },
        {
          id: "itinerance-2030",
          category: "itinerance",
          label: { fr: "Doubler le financement communautaire", en: "Double community funding" },
          description: {
            fr: "Doubler le financement aux organismes communautaires sur trois ans pour sortir les gens de la rue.",
            en: "Double funding to community organizations over three years to get people off the street.",
          },
          impact: () => qualitative({
            fr: "Renforce le filet communautaire (refuges, accompagnement). Pas d'impact direct en dollars, effet social réel.",
            en: "Strengthens the community safety net (shelters, support). No direct dollar impact, a real social effect.",
          }),
        },
      ],
    },

    // ──────────────────────────── Transition Montréal ───────────────────────
    {
      id: "transition-2025",
      name: { fr: "Transition Montréal", en: "Transition Montreal" },
      leader: { fr: "Craig Sauvé", en: "Craig Sauve" },
      color: "#8e24aa",
      positioning: {
        fr: "Gauche écosocialiste : capitale du logement abordable, audace en transport collectif et prévention en sécurité.",
        en: "Eco-socialist left: affordable-housing capital, bold transit and prevention-based safety.",
      },
      tagline: { fr: "L'audace pour une métropole solidaire", en: "Boldness for a solidary metropolis" },
      highlights: [
        { fr: "Bâtir Montréal (constructeur public)", en: "Bâtir Montréal (public builder)" },
        { fr: "Prolongements de métro + tramways", en: "Metro extensions + tramways" },
        { fr: "Taxe kilométrique pour financer le transport", en: "Kilometre tax to fund transit" },
      ],
      measures: [
        {
          id: "batir-montreal",
          category: "logement",
          label: { fr: "Bâtir Montréal (constructeur public)", en: "Bâtir Montréal (public builder)" },
          description: {
            fr: "Créer un constructeur public municipal pour bâtir du logement abordable et social, et devenir la capitale nord-américaine du logement abordable d'ici 2050.",
            en: "Create a municipal public builder for affordable and social housing, becoming North America's affordable-housing capital by 2050.",
          },
          impact: () => qualitative({
            fr: "Offre hors marché accrue à long terme. Effet direct surtout pour les ménages en attente d'un logement social.",
            en: "More off-market supply long-term. Direct effect mainly for households waiting for social housing.",
          }),
        },
        {
          id: "transit-expansion",
          glossary: "public-transit",
          category: "transport",
          label: { fr: "Métro, tramways et projet structurant de l'Est", en: "Metro, tramways and the East structural project" },
          description: {
            fr: "Prolonger le métro, appuyer le projet structurant de l'Est, préparer un réseau de tramways et financer par une taxe kilométrique.",
            en: "Extend the metro, back the East structural project, prepare a tramway network and fund it with a kilometre tax.",
          },
          impact: (p) => {
            const transit = p.carsOwned === 0 ? 220 : 90;
            const kmTax = p.carsOwned > 0 ? -120 : 0;
            return impact(transit + kmTax, {
              fr: "Les ménages sans voiture gagnent sur le transport collectif. Les automobilistes gagnent en fluidité mais paieraient une taxe kilométrique.",
              en: "Car-free households gain on transit. Drivers gain in flow but would pay a kilometre tax.",
            }, "low", p.carsOwned === 0 ? 100 : -250, p.carsOwned === 0 ? 350 : 100);
          },
        },
        {
          id: "security-prevention",
          glossary: "alternatives-to-police",
          category: "securite",
          label: { fr: "Sécurité recentrée sur la prévention", en: "Prevention-focused safety" },
          description: {
            fr: "Recentrer les ressources sur ce qui protège réellement les communautés, mettre fin aux abus systémiques, sans gonfler les effectifs policiers.",
            en: "Refocus resources on what actually protects communities, end systemic abuses, without swelling police ranks.",
          },
          impact: () => qualitative({
            fr: "Redistribution vers la prévention et les services sociaux. Effets débattus sur la criminalité, pas d'impact en dollars.",
            en: "Shift toward prevention and social services. Debated effects on crime, no dollar impact.",
          }),
        },
        {
          id: "affordable-capital",
          category: "logement",
          label: { fr: "Capitale du logement abordable", en: "Affordable-housing capital" },
          description: {
            fr: "Accélérer tous les logements sociaux et réduire la lourdeur administrative pour contrôler coûts, délais et qualité.",
            en: "Accelerate all social housing and cut red tape to control costs, timelines and quality.",
          },
          impact: () => qualitative({
            fr: "Vise à faire baisser durablement les loyers. Effet à long terme, difficile à chiffrer individuellement.",
            en: "Aims to durably lower rents. Long-term effect, hard to quantify individually.",
          }),
        },
      ],
    },

    // ──────────────────────────── Action Montréal ───────────────────────────
    {
      id: "action-2025",
      name: { fr: "Action Montréal", en: "Action Montreal" },
      leader: { fr: "Gilbert Thibodeau", en: "Gilbert Thibodeau" },
      color: "#1565c0",
      positioning: {
        fr: "Centre-droit, homme d'affaires : routes réparées, propreté, taxes allégées et gestion façon entreprise.",
        en: "Centre-right, businessman: fixed roads, cleanliness, lighter taxes and corporate-style management.",
      },
      tagline: { fr: "Propre, abordable, harmonieux", en: "Clean, affordable, harmonious" },
      highlights: [
        { fr: "Réparer les routes et éliminer les nids-de-poule", en: "Fix roads and eliminate potholes" },
        { fr: "Doubler le ramassage des ordures", en: "Double garbage collection" },
        { fr: "Gérer Montréal « comme Elon Musk »", en: "Run Montreal like Elon Musk" },
      ],
      measures: [
        {
          id: "roads",
          glossary: "urban-sprawl",
          category: "transport",
          label: { fr: "Réparer les routes et les nids-de-poule", en: "Fix roads and potholes" },
          description: {
            fr: "Réparer les routes pour éliminer les nids-de-poule et améliorer la fluidité automobile.",
            en: "Repair roads to eliminate potholes and improve traffic flow.",
          },
          impact: (p) => {
            if (p.carsOwned === 0) return qualitative({
              fr: "Sans voiture, pas d'impact direct.",
              en: "No direct impact without a car.",
            });
            return impact(p.carsOwned * 150, {
              fr: "Moins d'usure et de temps perdu pour les automobilistes. Environ 100-250 $/an par voiture (entretien, carburant).",
              en: "Less wear and lost time for drivers. Roughly $100-250/year per car (maintenance, fuel).",
            }, "low", p.carsOwned * 80, p.carsOwned * 250);
          },
        },
        {
          id: "cleanliness",
          category: "proprete",
          label: { fr: "Doubler le ramassage des ordures", en: "Double garbage collection" },
          description: {
            fr: "Doubler le ramassage des ordures et ajouter des poubelles publiques et bacs de tri.",
            en: "Double garbage collection and add public bins and sorting bins.",
          },
          impact: () => qualitative({
            fr: "Des rues et des parcs plus propres. Pas de gain direct en dollars, mais un cadre de vie amélioré.",
            en: "Cleaner streets and parks. No direct dollar gain, but an improved living environment.",
          }),
        },
        {
          id: "tax-relief",
          category: "taxes-foncieres",
          label: { fr: "Ville abordable (allègement fiscal)", en: "Affordable city (tax relief)" },
          description: {
            fr: "Rendre Montréal plus abordable en réduisant la pression fiscale et en coupant dans la bureaucratie.",
            en: "Make Montreal more affordable by reducing the tax burden and cutting bureaucracy.",
          },
          impact: (p) => {
            if (p.housingStatus !== "owner") return qualitative({
              fr: "Sans propriété, pas d'impact direct sur la taxe foncière.",
              en: "No direct property tax impact if you don't own.",
            });
            return impact(200, {
              fr: "Un allègement fiscal visé pour les propriétaires. Estimation ~100-300 $/an, selon la capacité de couper les dépenses.",
              en: "Targeted tax relief for owners. Estimate ~$100-300/year, depending on the ability to cut spending.",
            }, "low", 100, 300);
          },
        },
        {
          id: "efficiency",
          category: "urbanisme",
          label: { fr: "Gérer Montréal « comme Elon Musk »", en: "Run Montreal like Elon Musk" },
          description: {
            fr: "Transformer la gouvernance municipale avec une approche d'efficacité et de réduction de la bureaucratie.",
            en: "Transform municipal governance with an efficiency and de-bureaucratization approach.",
          },
          impact: () => qualitative({
            fr: "Vise des services plus rapides et moins chers. Effet indirect, pas de gain direct chiffrable.",
            en: "Aims for faster, cheaper services. Indirect effect, no direct quantifiable gain.",
          }),
        },
      ],
    },

    // ──────────────────────────── Futur Montréal ────────────────────────────
    {
      id: "futur-2025",
      name: { fr: "Futur Montréal", en: "Futur Montreal" },
      leader: { fr: "Jean-François Kacou", en: "Jean-Francois Kacou" },
      color: "#00a4a6",
      positioning: {
        fr: "Centriste, gestionnaire : bus fréquents, logement pour sans-abri et administration efficiente.",
        en: "Centrist, managerial: frequent buses, housing for the homeless and efficient administration.",
      },
      tagline: { fr: "Faire la politique autrement", en: "Do politics differently" },
      highlights: [
        { fr: "Autobus toutes les 15 minutes", en: "Buses every 15 minutes" },
        { fr: "Logement pour les sans-abri", en: "Housing for the homeless" },
        { fr: "Administration plus efficiente", en: "More efficient administration" },
      ],
      measures: [
        {
          id: "bus-15min",
          glossary: "public-transit",
          category: "transport",
          label: { fr: "Autobus toutes les 15 minutes", en: "Buses every 15 minutes" },
          description: {
            fr: "Garantir un passage d'autobus toutes les 15 minutes sur les grandes artères.",
            en: "Guarantee a bus every 15 minutes on major arteries.",
          },
          impact: (p) => {
            const benefit = p.carsOwned === 0 ? 170 : 60;
            return impact(benefit, {
              fr: "Un transport collectif plus fiable profite surtout aux ménages sans voiture. Moins d'attente, plus de fiabilité.",
              en: "More reliable transit mostly benefits car-free households. Less waiting, more reliability.",
            }, "low", 0, p.carsOwned === 0 ? 300 : 150);
          },
        },
        {
          id: "homeless-housing",
          category: "itinerance",
          label: { fr: "Logement pour les sans-abri", en: "Housing for the homeless" },
          description: {
            fr: "Créer des logements et des solutions durables pour les personnes en situation d'itinérance.",
            en: "Create housing and durable solutions for people experiencing homelessness.",
          },
          impact: () => qualitative({
            fr: "Vise à réduire l'itinérance visible. Pas d'impact direct en dollars, effet social et urbain réel.",
            en: "Aims to reduce visible homelessness. No direct dollar impact, a real social and urban effect.",
          }),
        },
        {
          id: "efficient-admin",
          category: "urbanisme",
          label: { fr: "Administration efficiente et formée", en: "Efficient, trained administration" },
          description: {
            fr: "Rendre l'administration municipale plus efficiente et améliorer sa formation, pour mieux servir.",
            en: "Make the municipal administration more efficient and better trained, to serve better.",
          },
          impact: () => qualitative({
            fr: "Vise des services municipaux plus rapides et mieux exécutés. Pas de gain direct en dollars.",
            en: "Aims for faster, better-executed municipal services. No direct dollar gain.",
          }),
        },
        {
          id: "mobility-fluid",
          category: "transport",
          label: { fr: "Mobilité plus fluide pour tous", en: "Smoother mobility for all" },
          description: {
            fr: "Améliorer la fluidité des déplacements, tous modes confondus.",
            en: "Improve the flow of all modes of travel.",
          },
          impact: () => qualitative({
            fr: "Bénéfice diffus sur la congestion. Pas de gain direct chiffrable.",
            en: "Diffuse benefit on congestion. No direct quantifiable gain.",
          }),
        },
      ],
    },
  ],
  sources: [
    { label: "La Presse - Soraya Martinez Ferrada élue mairesse (2 nov. 2025)", url: "https://www.lapresse.ca/actualites/elections-municipales/2025-11-02/montreal/soraya-martinez-ferrada-elue-mairesse.php" },
    { label: "Ensemble Montréal - Plateforme électorale 2025", url: "https://ensemblemtl.org/actualites/plateforme-electorale-2025/" },
    { label: "Projet Montréal - Plateforme centrée sur le logement", url: "https://projetmontreal.org/nouvelles/une-plateforme-electorale-centree-sur-le-logement" },
    { label: "La Presse - Projet Montréal limite la hausse des taxes à 2-3 %", url: "https://www.lapresse.ca/actualites/grand-montreal/2025-09-10/elections-municipales/projet-montreal-veut-limiter-la-hausse-des-taxes-residentielles-entre-2-et-3.php" },
    { label: "Transition Montréal - Plan logement et transport collectif", url: "https://www.transitionmtl.org/nouvelles/plan-logement" },
    { label: "Action Montréal - Gilbert Thibodeau", url: "https://www.actionmontreal.ca/candidats/gilbert-thibodeau/" },
    { label: "CityNews - Futur Montréal lance sa plateforme", url: "https://montreal.citynews.ca/2025/10/23/futur-montreal-election-platform/" },
    { label: "La Presse - Les propositions des partis (comparatif)", url: "https://www.lapresse.ca/actualites/elections-municipales/2025-09-19/montreal/les-propositions-des-partis.php" },
  ],
};
