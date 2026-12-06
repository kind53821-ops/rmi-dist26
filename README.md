# Rmi-Dist

Nouvelle boutique indépendante, construite depuis zéro avec React, Vite et Supabase.

## Démarrage local

1. Installer Node.js 20 ou plus récent.
2. Copier `.env.example` vers `.env.local`.
3. Renseigner l'URL Supabase et une clé **publishable** (jamais service_role).
4. Dans un terminal : `npm install`, puis `npm run dev`.

## Netlify

- Build command : `npm run build`
- Publish directory : `dist`
- Ajouter les variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` dans les variables d'environnement Netlify.

## État du projet

Cette première base fournit l'interface de la boutique et des interactions locales de démonstration. Le catalogue, les commandes, l'administration, l'import CSV et l'authentification ne sont pas encore reliés à la base. Ils seront ajoutés après validation du schéma et des règles de sécurité Supabase.

Aucune migration SQL ni aucun déploiement distant n'est effectué par ce dépôt à ce stade.