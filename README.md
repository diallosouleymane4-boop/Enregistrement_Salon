# Salon Daba Plus – Accueil et gestion des clients
HTML / CSS / JavaScript natif + Supabase (PostgreSQL) + Vercel. Aucune dépendance à installer (supabase-js est chargé par CDN).

## Structure
- `index.html` accueil · `inscription.html` formulaire client · `admin.html` connexion admin · `dashboard.html` stats + paramètres · `clients.html` gestion
- `css/` style (identité), admin, responsive · `js/` un fichier par page + `supabase.js` (configuration) + `main.js` (fonctions communes)
- `database/schema.sql` table `clients` · `database/policies.sql` sécurité RLS + fonction d'inscription

## Installation
1. Ouvrir le dossier dans Visual Studio Code (Fichier > Ouvrir un dossier). Extension conseillée : Live Server.
2. Créer un compte sur supabase.com > **New project** (choisir un mot de passe de base de données et le garder).
3. **SQL Editor** : coller et exécuter `database/schema.sql`, puis `database/policies.sql`.
4. **Authentication > Providers > Email** : désactiver « Allow new users to sign up » (seul l'admin doit exister) et, pour simplifier, « Confirm email ».
5. **Authentication > Users > Add user > Create new user** : e-mail + mot de passe de l'administrateur.
6. **Project Settings > API** : copier *Project URL* et la clé **anon public** dans `js/supabase.js`. N'utilisez jamais la clé `service_role` dans le code.
7. Lancer `index.html` avec Live Server.

## Tests
- Inscription : `inscription.html`, remplir et valider ; refaire avec le même numéro : message « déjà enregistré », pas de doublon.
- Admin : `admin.html`, se connecter, vérifier statistiques, recherche, filtres, ajout, modification, suppression.
- Sécurité : navigateur déconnecté, `dashboard.html` renvoie vers la connexion ; dans la console, `db.from('clients').select()` renvoie une liste vide ou une erreur.

## Déploiement Vercel
1. Mettre le dossier sur GitHub (ou `npm i -g vercel` puis `vercel` dans le dossier).
2. vercel.com > Add New > Project > importer le dépôt, Framework Preset : **Other**, aucune commande de build, Deploy.
3. Le lien `https://votre-projet.vercel.app` est le lien à partager aux clients (ou générer un QR code). L'espace admin est sur `/admin.html`.
4. Supabase > Authentication > URL Configuration : ajouter l'URL Vercel dans *Site URL*.

## Sécurité en bref
La clé anon est publique par conception : la protection vient de la RLS. Les visiteurs n'ont aucun accès direct à `clients` et n'inscrivent que via `register_client()`, qui ne renvoie aucune donnée personnelle. Seul l'utilisateur authentifié gère la liste.

## Évolutions prévues (non développées)
Ajouter des tables `rendez_vous`, `visites`, `prestations` liées par `client_id` (uuid) à `clients(id)`, avec leurs propres policies, et de nouvelles pages/JS sans toucher à l'existant.

## Dépannage : « Erreur de chargement » dans l'espace admin
Dans Supabase > SQL Editor, exécutez `database/reparation.sql` (script tout-en-un, relançable sans risque), puis rechargez la page avec Ctrl + F5. L'erreur exacte s'affiche maintenant dans le tableau.

## Espace client
Les informations du salon sont dans `index.html`. Les liens Instagram et TikTok se renseignent dans `js/salon.js`.
