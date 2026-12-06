# Scénarios de démonstration

Durée visée : 10 à 12 minutes. Mot de passe de tous les comptes : `Demo1234!`.

## Préparation (avant la soutenance)

1. Repartir d'une base propre : supprimer la base `equipshare`, la recréer vide, puis lancer le backend (les données de démonstration sont recréées).
2. Lancer le frontend (`ng serve`).
3. Ouvrir deux fenêtres de navigation : l'une normale, l'autre privée, pour garder deux sessions en parallèle.
4. Garder Swagger UI (`http://localhost:8081/api/swagger-ui.html`) et un terminal prêts pour la partie sécurité.

## Parcours principal : le cycle de vie d'une réservation

### 1. Étudiant (`etudiant@ecole.ma`)

1. Se connecter. Le tableau de bord affiche ses indicateurs et le graphique de ses heures par mois.
2. Ouvrir **Équipements**, chercher « imprimante », puis cliquer sur **Réserver** : l'équipement est déjà choisi.
3. Choisir un projet et une date de début : la barre de disponibilités montre les créneaux occupés (réservations en rouge, maintenance en orange).
4. Envoyer une demande qui chevauche un créneau occupé : message d'erreur du serveur (409).
5. Envoyer une demande valide : confirmation, et la ligne apparaît avec le statut **En attente**.

### 2. Encadrant (`encadrant@ecole.ma`, fenêtre privée)

1. Après au plus 30 secondes, la cloche affiche une notification non lue.
2. Ouvrir **Réservations** : valider la demande de l'étudiant.
3. Montrer un refus : refuser une autre demande en saisissant un motif (obligatoire).
4. Ouvrir **Projets** : ajouter ou retirer un membre, voir le quota.

### 3. Responsable (`responsable@ecole.ma`)

1. Confirmer la réservation validée, puis la **démarrer** et la **terminer**.
2. Montrer le contrôle du quota : confirmer une réservation du 3e projet, dont il ne reste qu'environ 2 h. Le serveur refuse avec un message explicite.
3. Ouvrir **Équipements** : planifier une maintenance sur un créneau qui contient une réservation. La réservation passe en « Annulée » et son demandeur est notifié.
4. Ouvrir le **Journal d'audit** : les actions précédentes y figurent, avec leur auteur et leur date. Filtrer par auteur.
5. Tableau de bord : taux d'occupation et heures par projet.

### 4. Étudiant (retour)

1. La cloche signale la validation, la confirmation, le refus et l'annulation.
2. La liste affiche le motif du refus sous le statut.

### 5. Administrateur (`admin@ecole.ma`)

1. Ouvrir **Utilisateurs** : créer un compte, changer son rôle, le désactiver.
2. Montrer que ce compte désactivé ne peut plus se connecter.
3. Montrer qu'aucun bouton « Nouvelle réservation » n'existe pour l'administrateur (moindre privilège).
4. Tableau de bord : utilisateurs actifs, réservations par statut.

## Démonstration de la sécurité côté backend

Le masquage des boutons dans Angular ne suffit pas : on le prouve sur l'API.

1. Connecté en étudiant, taper `http://localhost:4200/utilisateurs` dans l'adresse : retour à l'accueil.
2. Dans le terminal, lancer le script de vérification des droits :
   ```powershell
   powershell -ExecutionPolicy Bypass -File docs\verifier-droits.ps1
   ```
   Il appelle l'API directement pour chaque profil : 401 sans jeton ou avec un faux jeton, 403 pour les actions interdites, et aucune fuite de mot de passe dans les réponses.
3. Option : dans Swagger, appeler `GET /utilisateurs` avec le jeton d'un étudiant (403), puis avec celui de l'admin (200).

## Cas limites à citer

- Chevauchement de créneaux, quota dépassé, préavis non respecté, durée maximale dépassée.
- Équipement avec réservations : suppression refusée (409).
- Transition interdite (par exemple démarrer une réservation non confirmée) : 409.
- Formulaires incomplets : messages de validation côté client et côté serveur.
- Un encadrant ne peut agir que sur les projets dont il est propriétaire.
