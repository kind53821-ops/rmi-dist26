# État de l'installation RMI-DIST26

Date de mise en place : 6 décembre 2026.

## Supabase distant

Projet : \`rmi-dist26\` (\`dovnkrfgkslphfwrnkzi\`).

Migrations appliquées et vérifiées :
- \`20261206072802_auth_profiles_and_role_guard\` — préexistante.
- \`20261206080008_rmi_dist26_catalogue_orders_storage\` — catégories, produits, favoris, commandes, lignes de commande, emplacements publicitaires, téléphone du profil, bucket images et règles RLS.
- \`20261206080028_rmi_dist26_rls_policy_optimization\` — politiques de lecture regroupées et règles d'écriture administrateur séparées.

Tables présentes : \`profiles\`, \`categories\`, \`products\`, \`favorites\`, \`orders\`, \`order_items\`, \`ad_placements\`.

Les tables sont créées vides ; aucune donnée client ou commande n'a été importée ni supprimée.
La suppression des catégories reste bloquée par absence de droit/politique DELETE.

La fonction \`private.is_admin()\` accepte le rôle serveur \`app_metadata.role = 'admin'\` et conserve aussi la compatibilité avec le rôle existant \`profiles.role = 'admin'\`. Le navigateur ne reçoit jamais la clé service_role.

## Edge Function

\`create-order\` est déployée, active, version 2.
- Recalcule les prix côté serveur à partir des produits actifs.
- Applique la remise catalogue (38 % par défaut), puis 5 % supplémentaires.
- Accepte les commandes invitées et les commandes des utilisateurs authentifiés.
- Valide les identifiants produits, quantités, téléphone marocain et adresse.
- Enregistre commande et lignes ; annule la commande si l'insertion des lignes échoue.
- Aucun stock n'est consulté ni décrémenté.

## GitHub

Les modifications applicatives et les fichiers de migration sont sur la branche :
\`integration/commerce-foundation\`.

La branche n'est pas fusionnée dans \`main\`. Le contrôle de build GitHub Actions est ajouté pour vérifier le build Vite lors de la PR.

## Limites non terminées

- Le panneau d'administration existant n'intègre pas encore la gestion complète des clients et de l'historique des commandes.
- Le parcours d'inscription/connexion client et la synchronisation des favoris nécessitent encore leur interface.
- Le test bout-en-bout d'une commande réelle n'a pas été lancé afin de ne pas créer de fausse commande.
- Le déploiement Netlify n'a pas été effectué : aucun accès direct à Netlify n'est disponible dans cette session. Si Netlify est lié au dépôt et déploie à partir de \`main\`, il sera déclenché après fusion de la PR.

## Configuration requise côté Netlify

Build command : \`npm run build\`
Publish directory : \`dist\`
Variables publiques :
- \`VITE_SUPABASE_URL\`
- \`VITE_SUPABASE_PUBLISHABLE_KEY\`

Ne jamais ajouter \`service_role\` dans les variables \`VITE_*\`, dans le frontend ou dans Git.
