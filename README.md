# RMI-DIST26

Boutique cosmétique, beauté, soins et parapharmacie construite avec React 19, Vite 6 et Supabase.

## Développement local

1. Installer Node.js 20 ou plus récent.
2. Copier \`.env.example\` vers \`.env.local\`.
3. Renseigner les variables publiques Supabase :
   - \`VITE_SUPABASE_URL\`
   - \`VITE_SUPABASE_PUBLISHABLE_KEY\`
4. Exécuter \`npm install\`, puis \`npm run dev\`.

Ne jamais mettre une clé \`service_role\` dans le frontend ou dans une variable \`VITE_*\`.

## Déploiement Netlify

- Build command : \`npm run build\`
- Publish directory : \`dist\`
- Variables d'environnement : \`VITE_SUPABASE_URL\` et \`VITE_SUPABASE_PUBLISHABLE_KEY\`.
- Le fichier \`_redirects\` prend en charge les routes SPA.

## Fonctions disponibles

- Catalogue dynamique Supabase et affichage des images produits.
- Catégories hiérarchiques.
- Favoris locaux dans la session de navigation.
- Panier et panneau de commande.
- Checkout via l'Edge Function \`create-order\` : le navigateur n'envoie jamais de prix faisant autorité.
- Calcul serveur : remise du catalogue (38 % par défaut), puis 5 % additionnels.
- Commandes invitées ou liées à un compte authentifié.
- Administration protégée par le rôle serveur \`app_metadata.role = 'admin'\`.
- Gestion des commandes et de leurs statuts.
- Liste des comptes clients et synthèse de leur historique ; les commandes invitées restent séparées.
- Gestion des catégories et création de produits en brouillon.
- Prix de vente et prix d'achat facultatifs.
- Aucun stock n'est géré.

## Supabase

Le projet distant \`rmi-dist26\` a reçu les migrations :
- \`20261206072802_auth_profiles_and_role_guard\` (fondation initiale).
- \`20261206080008_rmi_dist26_catalogue_orders_storage\`.
- \`20261206080028_rmi_dist26_rls_policy_optimization\`.

L'Edge Function \`create-order\` est déployée. Les politiques RLS sont activées et les contrôles Supabase ne signalent aucun avertissement ou problème critique au dernier contrôle.

Détails : [supabase/DEPLOYMENT-STATUS.md](supabase/DEPLOYMENT-STATUS.md).

## Vérification

Le workflow GitHub Actions exécute \`npm install\` et \`npm run build\` lors des Pull Requests. Vérifier le résultat de la dernière exécution avant publication.

## Points restant à finaliser

- Configurer les deux variables publiques dans les paramètres du site Netlify.
- Vérifier le déploiement Netlify et le domaine depuis le compte Netlify.
- Réaliser une commande de test contrôlée après validation des variables et du catalogue.
- Compléter les fonctions de gestion produits (édition, import CSV complet, images depuis l'admin).
