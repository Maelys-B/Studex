# Suppression de compte

## Ce que ça fait

Un joueur peut supprimer son compte en bas de la page Profil, ou sous la création de carte s'il n'a pas encore de carte. Il confirme avec son mot de passe.

| Moment | Effet |
| --- | --- |
| **Demande** | La date est notée dans `users.deletion_requested_at`. Toutes les sessions sont coupées, WebSocket compris. |
| **Pendant 7 jours** | Sa carte ne tombe plus dans les boosters et il n'apparaît plus dans la recherche. Les autres joueurs gardent leurs exemplaires. |
| **Reconnexion** | La demande est annulée et le site l'affiche. Personne n'a rien perdu. |
| **Après 7 jours** | Les propriétaires de la carte sont remboursés, puis la carte et le compte sont effacés. |

La suppression définitive se fait dans une seule transaction :

1. les échanges en attente qui contiennent la carte sont annulés ;
2. chaque propriétaire reçoit la valeur de revente de ses exemplaires (rareté × quantité) et une notification ;
3. les exemplaires, puis la carte, sont effacés ;
4. le compte est effacé. Sa collection, son deck, ses amis, ses échanges, ses blocages, ses notifications et ses signalements (faits et reçus) partent avec lui (`ON DELETE CASCADE`).

Les combats restent, sans lien vers le joueur (`ON DELETE SET NULL`).

Le serveur cherche les comptes arrivés à échéance au démarrage, puis toutes les heures.

## Pourquoi c'est fait ainsi

- Règle 10 de `CLAUDE.md` (section 5). Décisions du 2026-12-31 dans `docs/DECISIONS.md`.
- **Mot de passe demandé** : une personne qui trouve un ordinateur ouvert ne peut pas supprimer le compte.
- **Remboursement à la fin, pas à la demande** : si le joueur annule, personne n'a perdu de carte.
- **Échanges annulés avant d'effacer la carte** : sinon la carte disparaîtrait de l'échange, et un joueur pourrait donner ses cartes contre rien.
- **Transaction `Serializable`** : elle verrouille les lignes lues. Sinon, un joueur pourrait vendre sa carte pendant le calcul et être payé deux fois.
- **Date revérifiée au moment d'effacer** (`deleteIfDue`) : si le joueur vient de se reconnecter, toute la transaction est annulée.
- **`cards.created_by` reste en `ON DELETE NO ACTION`** : effacer un compte sans avoir effacé sa carte échoue, au lieu de laisser une carte avec des données personnelles.
- **Notification sans nom** : le nom de la carte est celui de l'étudiant qui vient de partir.

## Route

`DELETE /api/profile`, avec le token et `{ "password": "..." }`.

| Réponse | Cas |
| --- | --- |
| 200 `{ deletionDate }` | Demande enregistrée |
| 400 | Mot de passe absent |
| 401 | Non connecté, ou mot de passe faux |

`POST /api/auth/login` renvoie en plus `deletionCancelled`, vrai si la connexion vient d'annuler une demande.

## Tester

Compte de test : `suppression@studex.local`, mot de passe `studex123`. Joueur et Ami possèdent sa carte.

Après avoir fait la demande sur le site, avancer la date et redémarrer le serveur :

```powershell
docker compose exec db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" studex -e "update users set deletion_requested_at = now() - interval 8 day where id = 1000"'
docker compose restart server
```

Joueur passe à 1009 coins et Ami à 560, chacun avec une notification. Au démarrage suivant, le seed recrée le compte de test.

## Fichiers concernés

- `server/src/services/account/accountDeletionLogic.ts` : délai et calcul des remboursements, testés dans `accountDeletionLogic.test.ts`.
- `server/src/services/account/accountDeletion.service.ts` : demande et suppression définitive.
- `server/src/services/auth/auth.service.ts` (`login`) : annulation.
- `server/src/realtime/connection.ts` (`disconnect`) : coupure du WebSocket.
- `server/src/index.ts` : vérification régulière.
- `src/features/profile/components/DeleteAccountForm.tsx`, `src/features/ui/components/Notice.tsx` : formulaire et message.
- `src/features/notifications/components/NotificationBell.tsx` : texte du remboursement.

## Points ouverts

- **Journal des combats** : `battles.log` garde l'identifiant numérique du joueur effacé (ni nom ni e-mail). À traiter avec la durée de conservation des journaux.
- **Mails de signalement** déjà reçus par les admins : ils ne sont pas effacés.
- **Joueur signalé** : il peut supprimer son compte, puis se réinscrire sans historique. Accepté le 2026-12-31.
- **Application mobile** : pas de bouton de suppression. S'y connecter annule la demande sans l'afficher.
