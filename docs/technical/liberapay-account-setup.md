# Guide de création du compte Liberapay

**Propriétaire** : darke.000 / Nebula Forge · **Dernière mise à jour** : 2026-09-17

Ce guide détaille, page par page, la création d'un compte Liberapay pour
recevoir des dons récurrents destinés à Nebula Forge. À la fin, vous
renseignerez le pseudo obtenu dans le site NFW.

> **Prérequis** : une adresse courriel, et au choix un compte **Stripe**
> (virement automatique vers votre banque) ou un compte **PayPal** pour
> recevoir l'argent.

---

## 1. Page d'accueil et création du compte

1. Ouvrez **<https://liberapay.com/>**.
2. En haut à droite, cliquez sur **« Log In or Create Account »**.
   - L'interface est traduite en français : remplacez `liberapay.com` par
     `fr.liberapay.com` (ou changez la langue via le menu en haut à droite)
     pour naviguer en français.
3. Vous arrivez sur la page **« Créer votre compte »** (`/sign-up`).
4. Remplissez les deux champs :
   - **Email** : votre adresse courriel.
   - **Devise préférée** : choisissez **Dollar canadien (CA$)** pour le Québec.
     (Le dollar américain est sélectionné par défaut ; `CAD` figure dans la
     liste.)
5. Cliquez sur **« Go »**.
6. Une mention indique que vous acceptez les **Conditions d'utilisation** en
   créant le compte.

> Liberapay fonctionne sans mot de passe : un **lien de connexion** vous est
> envoyé par courriel (connexion « magic link »). Conservez cet email.

---

## 2. Confirmation par courriel

1. Ouvrez votre boîte de réception et cherchez l'email de Liberapay.
2. Cliquez sur le **lien de connexion** qu'il contient.
3. Vous êtes connecté·e. Vous pouvez maintenant compléter votre profil.

---

## 3. Page de profil

Une fois connecté·e, rendez-vous sur votre profil (`/about/me/edit`) pour le
remplir. Les champs importants :

1. **Nom d'utilisateur (username)** : c'est lui qui formera votre URL publique
   `https://liberapay.com/<username>/`. Choisissez-le court et reconnaissable
   (ex. le nom de votre organisation). C'est **cette valeur** que vous
   renseignerez plus tard dans NFW.
2. **Nom affiché (display name)** : le nom visible, par exemple
   « Nebula Forge Digital Studio ».
3. **À propos (about)** : une courte présentation de ce que vous faites et de
   pourquoi les gens devraient vous soutenir. Exemple : « Studio numérique de
   Montréal. Blog indépendant d'économie politique, sans publicité ni
   pisteurs. »
4. **Avatar / image** : le logo du studio.
5. **Langues** : ajoutez le français et l'anglais.
6. **Devise de réception** : conservez le dollar canadien (CA$).

---

## 4. Connexion des comptes sociaux (authenticité)

Pour rassurer les donateurs, connectez vos comptes existants à votre profil
Liberapay. C'est aussi ce qui prouve que le profil est bien le vôtre.

1. Dans les réglages du profil, cherchez la section des **comptes connectés**
   (« Elsewhere » / réseaux sociaux).
2. Connectez au minimum :
   - **GitHub** (votre compte d'organisation),
   - **Mastodon** (votre compte fédiverse).
3. Le processus inclut une étape d'authentification sur le réseau concerné :
   seul le détenteur du compte peut le lier.

> Cette étape est importante : la FAQ de Liberapay explique qu'on peut vérifier
> l'authenticité d'un profil grâce aux comptes sociaux qui y sont reliés.

---

## 5. Configurer le versement (Stripe ou PayPal)

Pour **recevoir** l'argent, vous devez connecter un processeur de paiement.

1. Rendez-vous dans les réglages de paiement du profil.
2. Choisissez l'un des deux processeurs (ou les deux) :

| Processeur | Renouvellement des dons | Versement vers vous |
| --- | --- | --- |
| **Stripe** | Automatique | Automatique vers votre compte bancaire |
| **PayPal** | Le donateur confirme chaque paiement | L'argent reste sur PayPal jusqu'à retrait |

3. **Recommandation** : privilégiez **Stripe** (renouvellement automatique des
   dons et virement bancaire automatique).
4. Suivez l'assistant de connexion du processeur (création ou connexion d'un
   compte Stripe/PayPal, renseignement de vos coordonnées bancaires).

> **Frais** : Liberapay ne prélève **aucune commission**. Seuls les frais de
> traitement s'appliquent : en moyenne **~3 % (Stripe)** et **~5 % (PayPal)**
> selon la FAQ officielle.

---

## 6. Votre profil public et l'URL de don

1. Vérifiez que votre profil public s'affiche correctement à
   `https://liberapay.com/<username>/`.
2. Le lien de don est : **`https://liberapay.com/<username>/donate`**.
   C'est exactement l'URL que NFW construit automatiquement à partir de votre
   pseudo.
3. Notez votre **nom d'utilisateur**.

---

## 7. Activer le bouton dans NFW

Le code de NFW est déjà prêt. Il ne reste qu'à renseigner le pseudo.

1. Ouvrez le fichier `.env` (fichier local, déjà exclu de git) à la racine de
   `nebula-forge-web`.
2. Ajoutez ou modifiez la ligne :

```bash
NEXT_PUBLIC_LIBERAPAY_USERNAME=<votre-pseudo>
```

3. Vérifiez l'effet : la page `/soutien` affichera le bouton
   « Faire un don sur Liberapay » au lieu de la note « en cours de création ».
4. Committez et déployez.

```bash
pnpm dev     # vérification locale de /soutien
git commit -am "chore: activate Liberapay support"
git push     # déclenche le déploiement Vercel
```

---

## Récapitulatif des points clés

- **0 % de commission Liberapay** ; frais de traitement ~3 % (Stripe) ou ~5 % (PayPal).
- **Dons récurrents uniquement** (hebdomadaire, mensuel ou annuel). Les dons
  ponctuels ne sont pas encore réellement supportés (un donateur peut arrêter
  immédiatement après le premier paiement).
- **Devise** : dollar canadien (CA$) pour le Québec.
- **Interface en français** disponible via `fr.liberapay.com`.
- **L'URL de don** est `https://liberapay.com/<username>/donate`.

## Sources

- Liberapay, page d'inscription : <https://liberapay.com/sign-up>
- Liberapay, FAQ : <https://en.liberapay.com/about/faq>
- Liberapay, processeurs de paiement : <https://liberapay.com/about/payment-processors>
