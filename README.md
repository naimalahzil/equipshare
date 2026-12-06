# EquipShare

Gestion des équipements partagés d'une école d'ingénieurs : réservation d'équipements (imprimante 3D, kits IoT, serveur GPU, oscilloscopes, salles de projet) avec validation à deux niveaux, quotas d'heures par projet, maintenance, notifications internes et statistiques d'occupation.

Projet intégrateur, module *Frameworks de développement Web et JEE*.
**Stack** : Spring Boot • Spring MVC • Spring Data JPA • Spring Security (JWT) • MySQL • Angular (Angular Material, Chart.js)

**Auteurs** : Prénom NOM, Prénom NOM

---

## Fonctionnalités

- Authentification JWT et 4 rôles aux droits distincts : `ETUDIANT`, `ENCADRANT`, `RESPONSABLE`, `ADMIN`
- Catalogue d'équipements : recherche, filtres (statut, laboratoire), tri, pagination côté serveur, CRUD et planification de maintenance
- Projets : membres, encadrant propriétaire, quota d'heures
- Workflow de réservation : `DEMANDEE → VALIDEE_ENCADRANT → CONFIRMEE → EN_COURS → TERMINEE` (+ `REFUSEE`, `ANNULEE`), avec détection de chevauchement, contrôle du quota et des préavis
- Formulaire de réservation avec visualisation des créneaux déjà occupés
- Journal d'audit et notifications internes (rafraîchissement toutes les 30 s)
- Tableau de bord propre à chaque profil (indicateurs et graphiques)
- Gestion des utilisateurs (création, rôles, activation et désactivation)
- API REST documentée avec Swagger / OpenAPI

## Rôles et droits

| Action | Étudiant | Encadrant | Responsable | Admin |
|---|:-:|:-:|:-:|:-:|
| Consulter le catalogue, ses notifications, son tableau de bord | ✓ | ✓ | ✓ | ✓ |
| Créer ou annuler (avant début) une réservation | ✓ | ✓ | ✓ | - |
| Valider les demandes de ses projets | - | ✓ | - | - |
| Créer et gérer ses projets et leurs membres | - | ✓ | - | - |
| Confirmer, démarrer, terminer une réservation | - | - | ✓ | - |
| Refuser une réservation | - | ✓ | ✓ | - |
| CRUD équipements, maintenance, quotas des projets | - | - | ✓ | ✓ |
| Journal d'audit | - | - | ✓ | ✓ |
| Gestion des utilisateurs | - | - | - | ✓ |

Le contrôle d'accès est appliqué **côté backend** (401 non authentifié, 403 accès interdit). L'interface Angular adapte seulement les menus et les boutons.

## Architecture

```
equipshare/
├── backend/equipshare-backend/   # API REST Spring Boot
├── frontend/                     # Application Angular
├── docs/                         # Diagrammes, OpenAPI, scénarios, script de vérification des droits
└── README.md
```

Le frontend Angular est indépendant du backend et communique uniquement par l'API REST (`/api`), avec un jeton JWT envoyé par un interceptor HTTP.

## Prérequis

| Outil | Version |
|---|---|
| JDK | 21 (17 minimum) |
| MySQL | 8 |
| Node.js | 20 ou plus (testé avec 24) |
| Angular CLI | `npm install -g @angular/cli` |

Maven n'est pas à installer : le projet fournit `mvnw`.

## Installation

### 1. Cloner le dépôt

Utiliser de préférence un chemin sans espace ni caractère `&` (certains scripts Windows s'y trompent).

```bash
git clone https://github.com/naimalahzil/equipshare.git
cd equipshare
```

### 2. Base de données

Créer une base vide :

```sql
CREATE DATABASE equipshare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Au premier démarrage du backend, les tables sont créées et la base est remplie avec les données de démonstration (`DataInitializer`), uniquement si elle est vide. Pour repartir de zéro :

```sql
DROP DATABASE equipshare;
CREATE DATABASE equipshare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

puis relancer le backend. Le modèle de données est décrit dans `docs/diagrammes/classes.puml`.

### 3. Configuration (secrets hors dépôt)

Créer le fichier `secret.properties` (ignoré par Git) **dans le dossier depuis lequel le backend est lancé** : le chemin `file:secret.properties` est relatif au répertoire de travail. Avec `mvnw` lancé dans `backend/equipshare-backend`, c'est ce dossier ; avec VS Code ou un IDE, c'est la racine ouverte, sauf si la configuration de lancement précise un autre `cwd`.

```properties
jwt.secret=une-longue-phrase-aleatoire-de-32-caracteres-minimum
spring.datasource.password=mot-de-passe-mysql
```

L'URL et l'utilisateur MySQL se trouvent dans `application.properties`. Chaque membre de l'équipe crée son propre `secret.properties`.

### 4. Lancer le backend

```bash
cd backend/equipshare-backend
./mvnw spring-boot:run        # Windows : .\mvnw.cmd spring-boot:run
```

- API : http://localhost:8081/api
- Swagger UI : http://localhost:8081/api/swagger-ui.html
- OpenAPI JSON : http://localhost:8081/api/v3/api-docs (export dans `docs/openapi.json`)

### 5. Lancer le frontend

```bash
cd frontend
npm install
ng serve
```

Application : http://localhost:4200. L'adresse de l'API se règle dans `src/environments/environment.ts` (`apiUrl`). Le backend doit autoriser l'origine `http://localhost:4200` (CORS).

## Comptes de démonstration

Mot de passe commun : `Demo1234!`

| Rôle | Email |
|---|---|
| Admin | admin@ecole.ma |
| Responsable | responsable@ecole.ma |
| Encadrant | encadrant@ecole.ma, encadrant2@ecole.ma |
| Étudiant | etudiant@ecole.ma à etudiant4@ecole.ma |

Les données comprennent 2 laboratoires, 8 équipements (dont 1 en maintenance et 1 hors service), 3 projets (le troisième est proche de son quota, pour démontrer le refus), des réservations dans tous les statuts et une maintenance planifiée.

## Tests

Backend (tests unitaires des règles métier avec Mockito, tests d'intégration des droits d'accès) :

```bash
cd backend/equipshare-backend
./mvnw test
```

Vérification des droits (401 et 403) par profil, directement sur l'API, backend démarré :

```powershell
powershell -ExecutionPolicy Bypass -File docs\verifier-droits.ps1
```

## Choix techniques

- **JWT sans état** : adapté à une API REST consommée par une application Angular, sans session côté serveur. Le jeton est envoyé dans l'en-tête `Authorization: Bearer`.
- **BCrypt** pour les mots de passe ; **DTO** pour ne jamais exposer de mot de passe dans les réponses.
- **Transactions** : chaque transition du workflow (vérifications, changement de statut, écriture dans le journal, notification) est enregistrée entièrement ou pas du tout.
- **Gestion centralisée des erreurs** (`@RestControllerAdvice`) : 400 validation, 401, 403, 404, 409 (chevauchement, quota dépassé, transition interdite, suppression d'un élément lié).
- **Angular** : composants autonomes, services HTTP centralisés, `authInterceptor`, `authGuard` et `roleGuard`, formulaires réactifs avec validation, retours utilisateur par messages (snackbar).

## Hors périmètre

Facturation, paiement en ligne, application mobile.

## Documentation

Dans `docs/` :

- `diagrammes/cas-utilisation.puml`, `classes.puml`, `etats-reservation.puml`, `sequence-confirmation.puml` (sources PlantUML)
- `openapi.json` : contrat de l'API
- `scenarios-demo.md` : scénarios de démonstration par profil
- `verifier-droits.ps1` : contrôle automatique des droits d'accès
