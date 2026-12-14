# Séances — plateforme d'entraînement entre amis

Appli web (installable sur iPhone) : banque de séances PPG / Hyrox / hybrides, bibliothèque de mouvements illustrés, constructeur de séances, lecteur chrono, historique.
Chaque membre se connecte, publie ses séances dans la banque commune, met des **pouces** (visibles par tous) et des **cœurs** (ses favoris, sur sa page « Moi »).

- **Hébergement** : GitHub Pages (fichiers statiques)
- **Comptes et données** : Supabase (connexion par code e-mail, base Postgres, règles d'accès)

## Contenu du dépôt

```
index.html               page de l'appli (structure + styles)
js/config.js             ← à remplir : URL et clé publique Supabase
js/data.js               personnage, mouvements, séances de base
js/app.js                fonctionnement de l'appli
manifest.webmanifest     installation sur l'écran d'accueil
icons/, img/             icônes et visuels de la charte
supabase/schema.sql      tables + règles d'accès (à exécuter en 1er)
supabase/seed.sql        séances de base (à exécuter en 2e)
supabase/genere-seed.js  régénère seed.sql depuis js/data.js
```

## Mise en ligne (environ 20 minutes)

### 1. Supabase : la base de données
1. Sur [supabase.com](https://supabase.com), crée un projet (région Europe).
2. Ouvre **SQL Editor**, colle le contenu de `supabase/schema.sql`, puis clique **Run**.
3. Fais de même avec `supabase/seed.sql` : il ajoute les séances de base.

### 2. Supabase : la connexion par code
L'appli envoie un **code à 6 chiffres** par e-mail. C'est plus pratique qu'un lien sur iPhone, parce qu'un lien s'ouvrirait dans Safari et pas dans l'appli installée.
1. **Authentication → Emails → Templates**. Dans les modèles **Magic Link** et **Confirm signup**, ajoute le code, par exemple :
   ```html
   <h2>Ton code de connexion</h2>
   <p style="font-size:28px;font-weight:bold">{{ .Token }}</p>
   ```
2. **Authentication → URL Configuration** : dans **Site URL**, mets l'adresse GitHub Pages (étape 4), par exemple `https://ton-pseudo.github.io/seances/`.
3. **Réserver l'accès à tes amis (recommandé)** : dans **Authentication → Sign In / Providers**, désactive **Allow new users to sign up**. Ensuite, invite chaque ami depuis **Authentication → Users → Invite user**. Une fois invité, il lui suffit de taper son e-mail dans l'appli pour recevoir un code.

> L'envoi d'e-mails intégré à Supabase est limité à quelques messages par heure. Si des codes n'arrivent pas, branche un service d'envoi gratuit (Brevo, Resend…) dans **Authentication → Emails → SMTP Settings**.

### 3. Relier l'appli à Supabase
Dans **Project Settings → API**, copie l'**URL du projet** et la clé **anon / public**, puis colle-les dans `js/config.js`.
Cette clé peut être publique : la protection des données est assurée par les règles d'accès de `schema.sql`.

### 4. GitHub Pages : mettre l'appli en ligne
1. Crée un dépôt GitHub (par exemple `seances`) et envoies-y tous les fichiers.
2. **Settings → Pages** : choisis Source **Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Une à deux minutes plus tard, l'appli est en ligne sur `https://ton-pseudo.github.io/seances/`.

### 5. Sur iPhone
Ouvre l'adresse dans **Safari**, puis **Partager → Sur l'écran d'accueil**. Lance l'appli depuis son icône, entre ton e-mail, puis le code reçu.

## Qui voit quoi

| Donnée | Visible par | Modifiable par |
|---|---|---|
| Séances (de base et des membres) | tous les membres connectés | leur auteur (les séances de base : personne depuis l'appli) |
| Pouces | tous (compteur) | chacun ses pouces |
| Cœurs / favoris | soi uniquement | soi |
| Historique | soi uniquement | soi |
| Pseudo | tous les membres | soi |

Un visiteur non connecté ne voit rien.

## Modifier les séances de base
1. Modifie la liste `BANK` dans `js/data.js`.
2. Lance `node supabase/genere-seed.js` (Node.js requis).
3. Exécute de nouveau `supabase/seed.sql` dans Supabase. Les séances existantes sont mises à jour, rien n'est dupliqué.

## Bon à savoir
- Sur l'offre gratuite, Supabase met en pause un projet resté longtemps sans activité. Il se réactive en un clic depuis le tableau de bord.
- Une séance en cours est gardée sur le téléphone : si l'appli se ferme, un bandeau propose de la reprendre.

## Prochaines étapes prévues
- Plan d'entraînement (calendrier des séances à venir)
- Connexion Strava par membre (via une Edge Function Supabase, pour que la clé secrète Strava reste côté serveur)
- Tableau de bord (km par semaine, charge, répartition par sport)
