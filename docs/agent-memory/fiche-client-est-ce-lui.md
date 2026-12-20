---
id: fiche-client-est-ce-lui
scope: domain
paths: ['src/components/ClientBlock.tsx', 'src/components/ClientConflictDialogs.tsx', 'src/components/Form.tsx', 'src/api/operatorClients.ts', 'pnpm-workspace.yaml']
tags: [atelier, clients, forestar-248]
last_reviewed: 2026-12-03
review_after_days: 90
confidence: draft
---

# « Est-ce lui ? » : compléter une fiche créée à la caisse (FORESTAR-248, D-18)

Une fiche créée à la caisse n'a parfois ni téléphone ni e-mail. Quand l'opérateur saisit un
nouveau client dont le nom ressemble à une telle fiche, `POST /operator/clients/check` renvoie
`{ conflicts, similar, candidates }` ; `candidates` sont les fiches **complétables**.

- `Form.tsx` affiche d'abord `ClientCandidatesDialog` (« Est-ce lui ? »), puis, si besoin, la
  fenêtre « similaires » habituelle (les candidats en sont retirés pour ne pas les montrer deux fois).
- « C'est lui, compléter » renvoie le formulaire avec le champ `complete_client_id` : le serveur
  complète la fiche avec les coordonnées saisies au lieu d'en créer une. « Créer un nouveau
  client » poursuit comme avant.
- Le serveur peut refuser avec `409 client_not_completable` (la fiche a reçu un téléphone ou un
  e-mail entre-temps) : `ClientNotCompletableApiError`, message demandant de la choisir par la
  recherche. C'est un refus définitif, qui ne verrouille pas l'envoi.
- La recherche et la carte du client choisi signalent les fiches sans téléphone ni e-mail.
- Le formulaire et l'édition de la fiche utilisent la règle téléphone de
  `@forestar-be/core/clients/phone` avant l'appel à l'API. Une valeur ancienne laissée
  inchangée n'empêche pas de corriger les autres champs.
- `complete_client_id` fait partie de l'empreinte de l'envoi (`submission_id`) : changer de choix
  change d'identifiant d'envoi.

Le type vient de `@forestar-be/core` (`CompletableClient`) ; la couche réseau reste locale
(`src/api/operatorClients.ts`, `authorizedFetch`).
