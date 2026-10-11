# Audit de vivacite des liens sortants du blog

> **Proprietaire** : Nebula Forge Web  
> **Derniere mise a jour** : 2026-10-11  
> **Genere par** : `node scripts/audit-blog-outbound-links.mjs --write`

Chaque lien sortant cite dans une note FR ou EN a ete ouvert une fois. Un
lien casse est une source que le lecteur ne peut pas atteindre : c'est une
tache, pas un detail.

## Resume

| Mesure | Valeur |
| --- | --- |
| URLs sortantes uniques | 144 |
| Resolvent | 132 |
| A verifier | 12 |

## Liens a verifier

| Verdict | Statut | URL | Notes |
| --- | --- | --- | --- |
| blocked | 403 | https://normlex.ilo.org/dyn/nrmlx_en/f?p=NORMLEXPUB:12100:0::NO::P12100_ILO_CODE:C189 | `depossession-maternite-exploitation-juvenile-care` |
| blocked | 403 | https://scholars.unh.edu/cgi/viewcontent.cgi?article=1119&context=spectrum | `racisme-faible-attente-exploitation-invisibilite-victimes` |
| blocked | 406 | https://www.huffpost.com/archive/ca/entry/go-back-to-your-country-canada_ca_5dc2e808e4b0b0861f91edfa | `si-tu-nes-pas-content-va-ailleurs` |
| blocked | 403 | https://www.ilo.org/dyn/normlex/en/f?p=NORMLEXPUB:12100:0::NO::P12100_ILO_CODE:C029 | `esclavage-moderne-traite-surexploitation-21e-siecle`, `piege-statut-migrant-permis-fermes-titres-sejour` |
| blocked | 403 | https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000034290626/ | `esclavage-moderne-traite-surexploitation-21e-siecle`, `lois-traite-esclavage-moderne-inefficacite-solutions` |
| blocked | 403 | https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000049040245 | `piege-statut-migrant-permis-fermes-titres-sejour` |
| blocked | 403 | https://www.liberation.fr/idees-et-debats/alizee-delpierre-sociologue-dans-lesclavage-moderne-on-na-pas-de-victimes-au-sens-ou-on-ne-les-voit-pas-20260908_OBFB6ROY55BH5LYVSOVYBHHZSQ/ | `depossession-maternite-exploitation-juvenile-care`, `racisme-faible-attente-exploitation-invisibilite-victimes` |
| blocked | 403 | https://www.ohchr.org/en/instruments-mechanisms/instruments/protocol-prevent-suppress-and-punish-trafficking-persons | `esclavage-moderne-traite-surexploitation-21e-siecle` |
| blocked | 403 | https://www.ohchr.org/fr/press-releases/2026/10/lived-realities-racialised-groups-are-true-test-canadas-anti-racism-efforts | `esclavage-moderne-traite-surexploitation-21e-siecle`, `racisme-faible-attente-exploitation-invisibilite-victimes` |
| blocked | 403 | https://www.sciencedirect.com/science/article/pii/S2590291126005620 | `depossession-maternite-exploitation-juvenile-care` |
| blocked | 403 | https://www.unhcr.org/publications/global-trends-2024 | `si-tu-nes-pas-content-va-ailleurs` |
| error | fetch failed | https://sk.sagepub.com/book/mono/understanding-everyday-racism-an-interdisciplinary-theory/toc | `racisme-faible-attente-exploitation-invisibilite-victimes` |

