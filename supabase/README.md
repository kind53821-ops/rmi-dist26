# Supabase — RMI-DIST26

Projet distant : \`rmi-dist26\` — \`dovnkrfgkslphfwrnkzi\`.

## Migrations appliquées

- \`20261206072802_auth_profiles_and_role_guard\` — fondation profils et rôle.
- \`20261206080008_rmi_dist26_catalogue_orders_storage\` — tables catalogue, commandes, favoris, publicités, profil enrichi et stockage images.
- \`20261206080028_rmi_dist26_rls_policy_optimization\` — optimisation des politiques RLS.

Les migrations sont conservées dans \`supabase/migrations/\`.

## Tables

- \`profiles\`
- \`categories\`
- \`products\`
- \`favorites\`
- \`orders\`
- \`order_items\`
- \`ad_placements\`

La table \`profiles\` existante a été conservée ; la colonne \`phone\` a été ajoutée de manière additive.

## Sécurité

- RLS activée sur les tables exposées.
- Les droits administrateur sont validés côté serveur par \`private.is_admin()\`, qui accepte \`app_metadata.role = 'admin'\` et conserve la compatibilité avec le rôle historique de profil.
- Ne jamais autoriser un rôle depuis \`user_metadata\`.
- Aucune clé \`service_role\` dans le navigateur ou GitHub.
- Les catégories n'ont aucune policy ni aucun droit SQL DELETE.
- Les commandes client sont lisibles par leur propriétaire ; les commandes invitées ne sont rattachées à aucun compte.
- Le checkout passe par l'Edge Function \`create-order\`, qui recalcule les prix côté serveur.
- Le bucket \`product-images\` autorise la lecture publique et réserve l'écriture à l'administrateur.

## Edge Function

\`create-order\` est active. Elle valide les données de livraison, vérifie les produits actifs, calcule les remises, puis enregistre la commande et ses lignes.

Le paramètre \`verify_jwt\` est désactivé pour permettre le checkout invité ; la fonction valide elle-même tout jeton utilisateur fourni. Les appels invités utilisent uniquement la clé API publique.

Voir [DEPLOYMENT-STATUS.md](DEPLOYMENT-STATUS.md) pour l'état détaillé.
