# Audit de vivacite des liens sortants du blog

> **Proprietaire** : Nebula Forge Web  
> **Derniere mise a jour** : 2026-10-10  
> **Genere par** : `node scripts/audit-blog-outbound-links.mjs --write`

Chaque lien sortant cite dans une note FR ou EN a ete ouvert une fois. Un
lien casse est une source que le lecteur ne peut pas atteindre : c'est une
tache, pas un detail.

## Resume

| Mesure | Valeur |
| --- | --- |
| URLs sortantes uniques | 73 |
| Resolvent | 71 |
| A verifier | 2 |

## Liens a verifier

| Verdict | Statut | URL | Notes |
| --- | --- | --- | --- |
| blocked | 406 | https://www.huffpost.com/archive/ca/entry/go-back-to-your-country-canada_ca_5dc2e808e4b0b0861f91edfa | `si-tu-nes-pas-content-va-ailleurs` |
| blocked | 403 | https://www.unhcr.org/publications/global-trends-2024 | `si-tu-nes-pas-content-va-ailleurs` |

