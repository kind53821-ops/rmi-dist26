# Supabase — Rmi-Dist

## État
Le fichier `schema.sql` est une proposition de schéma initial versionnée dans GitHub. Il n'a pas été exécuté sur le projet Supabase distant.

Projet visé : `dovnkrfgkslphfwrnkzi`.

## Contenu prévu
- Profils clients liés à Supabase Auth.
- Catégories hiérarchiques via `parent_id`.
- Produits sans gestion de stock.
- Prix produit nullable (facultatif).
- Favoris clients.
- Commandes et lignes de commande.
- Emplacements publicitaires.
- RLS activée sur toutes les tables du schéma public créées ici.

## Protections importantes
- L'accès administrateur est vérifié via `app_metadata.role = 'admin'`. Ne jamais utiliser `user_metadata` pour autoriser un administrateur : l'utilisateur peut modifier ses propres métadonnées.
- N'attribuer le rôle admin que côté serveur / Dashboard Supabase aux comptes de confiance.
- La suppression des catégories est volontairement bloquée : aucune policy ni aucun droit SQL DELETE n'est accordé. Désactiver une catégorie à la place.
- Le checkout public n'est pas encore ouvert. Les clients ne peuvent pas insérer directement des commandes depuis le navigateur. Le flux de commande devra être implémenté via une Edge Function ou une RPC validant les produits et les prix côté serveur.
- Ne jamais exposer une clé `service_role` ou une clé secrète dans le navigateur, dans GitHub ou dans une variable `VITE_*`.

## Étapes avant toute exécution
1. Vérifier dans Supabase que le projet cible est bien le nouveau projet Rmi-Dist.
2. Faire une sauvegarde/export avant toute modification.
3. Relire le SQL et confirmer explicitement son exécution.
4. Après exécution, tester les accès anon/authenticated/admin et vérifier les alertes de sécurité Supabase.

Ce dossier ne contient aucune clé, aucun mot de passe et aucun secret.
