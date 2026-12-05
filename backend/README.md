# EquipShare : backend

API REST de gestion des équipements partagés d'une école d'ingénieurs : réservation avec validation à deux niveaux, maintenance, quota d'heures par projet, journal, notifications et tableaux de bord.

## Technologies

- Spring Boot 4.2.0 (Spring MVC, Spring Data JPA, Spring Security)
- Authentification par jeton JWT, mots de passe chiffrés avec BCrypt
- MariaDB 10.4 (XAMPP), pilote MySQL Connector/J
- Swagger / OpenAPI, JUnit 5 et Mockito

## Prérequis

- JDK 17 ou plus récent
- Eclipse avec Maven et Lombok installés
- XAMPP (module MySQL)

## Installation

1. Cloner le dépôt :

   ```
   git clone https://github.com/naimalahzil/equipshare.git
   ```

2. Démarrer **MySQL** dans XAMPP.

3. Créer le fichier `backend/equipshare-backend/secret.properties` (non versionné) :

   ```
   jwt.secret=une-longue-phrase-aleatoire-d-au-moins-32-caracteres
   ```

4. Dans Eclipse : `File > Import > Maven > Existing Maven Projects`, puis choisir `backend/equipshare-backend`.

5. Lancer `EquipshareBackendApplication` avec `Run As > Java Application`.

La configuration par défaut utilise l'utilisateur `root` sans mot de passe (voir `src/main/resources/application.properties`).

## Base de données

Au premier démarrage, la base `equipshare` est créée et remplie avec des données de démonstration si elle ne contient aucun utilisateur. Les dates sont calculées par rapport à ce jour-là.

Autre méthode : créer une base vide `equipshare` dans phpMyAdmin, puis importer `docs/equipshare.sql`.

## Adresses

| Élément | Adresse |
|---|---|
| API | `http://localhost:8081/api` |
| Swagger | `http://localhost:8081/api/swagger-ui.html` |
| OpenAPI (JSON) | `http://localhost:8081/api/v3/api-docs` |

## Comptes de démonstration

Mot de passe commun : `Demo1234!`

| Email | Rôle |
|---|---|
| admin@ecole.ma | ADMIN |
| responsable@ecole.ma | RESPONSABLE |
| encadrant@ecole.ma, encadrant2@ecole.ma | ENCADRANT |
| etudiant@ecole.ma, etudiant2@ecole.ma, etudiant3@ecole.ma, etudiant4@ecole.ma | ETUDIANT |

## Authentification

1. `POST /auth/login` avec `{ "email": "...", "motDePasse": "..." }` renvoie un `token`.
2. Envoyer ensuite l'en-tête `Authorization: Bearer <token>`.
3. Dans Swagger : bouton **Authorize**, coller le jeton seul.

Le jeton est valable 24 heures. L'API ne conserve aucune session.

## Principaux points d'accès

| Domaine | Routes |
|---|---|
| Authentification | `/auth/login`, `/auth/me` |
| Comptes (ADMIN) | `/utilisateurs` |
| Équipements | `/equipements`, `/equipements/{id}/maintenances`, `/laboratoires` |
| Projets | `/projets`, `/projets/etudiants`, `/projets/{id}/membres/{userId}`, `/projets/{id}/quota` |
| Réservations | `/reservations` et les actions `valider-encadrant`, `confirmer`, `refuser`, `demarrer`, `terminer`, `annuler` |
| Suivi | `/notifications`, `/journal`, `/dashboard/stats`, `/dashboard/occupation`, `/dashboard/heures-par-projet` |

Le détail des paramètres est disponible dans Swagger.

## Cycle de vie d'une réservation

```
DEMANDEE -> VALIDEE_ENCADRANT -> CONFIRMEE -> EN_COURS -> TERMINEE
```

Une demande peut aussi être `REFUSEE` (avec motif) ou `ANNULEE` (par le demandeur avant le début, ou à cause d'une maintenance).

## Tests

Clic droit sur la classe > `Run As > JUnit Test`.

- `ReservationServiceTest` : règles métier, sans base de données.
- `SecuriteTest` : réponses 401 et 403 (MySQL doit être démarré).

## Limites connues

- MariaDB 10.4 est inférieure à la version minimale officiellement prise en charge par Hibernate (10.6).
- Les membres d'un projet sont des étudiants : un RESPONSABLE ne peut donc pas réserver.
- Le taux d'occupation suppose 8 heures d'ouverture par jour, tous les jours du mois.
- La consultation des disponibilités d'un équipement par date n'est pas encore disponible.
- L'annulation automatique des réservations non démarrées n'est pas implémentée.
