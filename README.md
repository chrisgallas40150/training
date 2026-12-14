# Séances — plateforme d'entraînement entre amis

Appli web (installable sur iPhone) : banque de séances PPG / Hyrox / hybrides, bibliothèque de mouvements illustrés, constructeur de séances, lecteur chrono, historique.
Chaque membre se connecte avec son prénom et un code d'accès, publie ses séances dans la banque commune, met des **pouces** (visibles par tous) et des **cœurs** (ses favoris, sur sa page « Moi »).

- **Hébergement** : GitHub Pages (fichiers statiques)
- **Comptes et données** : Supabase (comptes créés par l'administrateur, base Postgres, règles d'accès)

## Contenu du dépôt

```
index.html               page de l'appli (structure + styles)
js/config.js             ← à remplir : URL et clé publique Supabase (+ réglages de connexion)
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

### 2. Supabase : créer les comptes des membres
Pas d'e-mail à configurer : chaque membre se connecte avec son **prénom** et un **code d'accès** que tu choisis. En coulisses, chaque membre est un compte Supabase dont :
- l'e-mail est `prénom.seances@example.com` (fictif : aucun e-mail n'est envoyé) ;
- le mot de passe est `seances-` suivi du code (Supabase exige au moins 6 caractères).

1. **Authentication → Sign In / Providers** :
   - **Email** reste activé ;
   - désactive **Allow new users to sign up** : ainsi, personne d'autre ne peut créer de compte.
2. **Authentication → Users → Add user → Create new user**, une fois par membre, en cochant **Auto Confirm User** :

   | Prénom à taper | Email | Password |
   |---|---|---|
   | Chris | `chris.seances@example.com` | `seances-1` |
   | Alex | `alex.seances@example.com` | `seances-2` |
   | Adri | `adri.seances@example.com` | `seances-3` |

   Le pseudo affiché (« Chris », « Alex », « Adri ») est créé automatiquement à partir de l'e-mail. Chacun peut le changer dans l'onglet **Moi**.
3. Si tu as déjà exécuté `schema.sql` avant cette version, exécute-le **une deuxième fois** (sans risque) pour que les pseudos prennent la majuscule.

Le prénom ne tient compte ni des majuscules ni des accents : « chris », « Chris » ou « CHRIS » fonctionnent.

**Changer un code plus tard** (SQL Editor) :
```sql
update auth.users
set encrypted_password = extensions.crypt('seances-NOUVEAUCODE', extensions.gen_salt('bf'))
where email = 'chris.seances@example.com';
```

**Ajouter un ami** : crée-lui un compte de la même façon, par exemple `lea.seances@example.com` avec le mot de passe `seances-4`.

> ⚠️ Des codes d'un seul chiffre se devinent très vite. Quelqu'un qui connaît l'adresse de l'appli et vos prénoms peut entrer sur le compte d'un autre. Choisis plutôt des codes de 4 à 6 caractères : ça ne change rien à l'appli, seul le mot de passe du compte change.

### 3. Relier l'appli à Supabase
Dans **Project Settings → API**, copie l'**URL du projet** et la clé **anon / public**, puis colle-les dans `js/config.js`.
Cette clé peut être publique : la protection des données est assurée par les règles d'accès de `schema.sql`.

### 4. GitHub Pages : mettre l'appli en ligne
1. Crée un dépôt GitHub (par exemple `seances`) et envoies-y tous les fichiers.
2. **Settings → Pages** : choisis Source **Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Une à deux minutes plus tard, l'appli est en ligne sur `https://ton-pseudo.github.io/seances/`.

### 5. Sur iPhone
Ouvre l'adresse dans **Safari**, puis **Partager → Sur l'écran d'accueil**. Lance l'appli depuis son icône, puis entre ton prénom et ton code. La session reste ouverte : tu n'as pas à te reconnecter à chaque fois.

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
