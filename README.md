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

## Administration — première base

- Accès via la route `/admin` après démarrage ou déploiement de l'application.
- Authentification par Supabase Auth (e-mail et mot de passe).
- Le panneau n'accorde les fonctions d'administration que si le JWT contient `app_metadata.role = "admin"`.
- Le rôle doit être attribué par une opération de confiance côté serveur / console Supabase. Ne jamais le définir depuis le navigateur ni dans `user_metadata`.
- Catégories : création avec parent facultatif, lecture hiérarchique simple et désactivation. Aucun bouton de suppression.
- Produits : création en brouillon. Le prix de vente peut être laissé vide. Aucun champ ni mécanisme de stock.
- CSV : l'écran actuel lit uniquement un aperçu local des cinq premières lignes. Il ne crée et ne modifie aucun produit.

## Limites actuelles à connaître

Ce panneau est une première fondation d'interface, pas encore une administration complète prête pour la production. Il suppose que le schéma `supabase/schema.sql` a été examiné puis appliqué manuellement avec autorisation. Le schéma n'a pas été exécuté par ce projet. L'import CSV réel, la modification des produits existants, les images, les commandes, les clients, les publicités et les tests de bout en bout restent à réaliser.
