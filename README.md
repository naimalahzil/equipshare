# EquipShare

Gestion des équipements partagés d'une école d'ingénieurs : réservation d'équipements (imprimante 3D, kits IoT, serveur GPU, oscilloscopes, salles de projet) avec validation à deux niveaux, quotas d'heures par projet, maintenance, notifications internes et statistiques d'occupation.

Projet intégrateur — Module *Frameworks de développement Web et JEE*
**Stack** : Spring Boot 3 • Spring MVC • Spring Data JPA • Spring Security (JWT) • MySQL • Angular

**Auteurs** : Prénom NOM, Prénom NOM

---

## Fonctionnalités

- Authentification JWT et 4 rôles : `ETUDIANT`, `ENCADRANT`, `RESPONSABLE`, `ADMIN`
- Catalogue d'équipements avec recherche, filtres, tri et pagination côté serveur
- Gestion des projets, de leurs membres et de leurs quotas d'heures
- Workflow de réservation : `DEMANDEE → VALIDEE_ENCADRANT → CONFIRMEE → EN_COURS → TERMINEE` (+ `REFUSEE`, `ANNULEE`)
- Détection de chevauchement de créneaux et blocage pendant les maintenances
- Journal d'audit et notifications internes
- Tableau de bord adapté à chaque profil
- API documentée avec Swagger / OpenAPI

## Architecture

```
equipshare/
├── backend/     # API REST Spring Boot
├── frontend/    # Application Angular
├── docs/        # Diagrammes, rapport, OpenAPI exporté, schema.sql
├── .env.example
└── README.md
```

Le frontend Angular est indépendant du backend et communique uniquement via l'API REST (`/api`). Les accès sont contrôlés côté backend (`@PreAuthorize`, réponses 401/403 en JSON) ; Angular adapte seulement l'affichage.

## Prérequis

| Outil | Version |
|---|---|
| JDK | 17 ou 21 |
| Maven | 3.9+ (ou le wrapper `mvnw`) |
| MySQL | 8+ |
| Node.js | 20+ (LTS) |
| Angular CLI | `npm install -g @angular/cli` |

## Installation

### 1. Cloner le dépôt

```bash
git clone https://github.com/<utilisateur>/equipshare.git
cd equipshare
```

### 2. Base de données

Créer la base (ou laisser `createDatabaseIfNotExist=true` s'en charger) :

```sql
CREATE DATABASE equipshare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Pour recréer la base avec les données de démonstration, exécuter dans l'ordre :

```bash
mysql -u root -p equipshare < docs/schema.sql
mysql -u root -p equipshare < docs/data.sql
```

### 3. Configuration (variables d'environnement)

Copier `.env.example` vers `.env` et renseigner les valeurs. **Ne jamais commiter `.env`.**

| Variable | Description | Défaut |
|---|---|---|
| `DB_HOST` | Hôte MySQL | `localhost` |
| `DB_PORT` | Port MySQL | `3306` |
| `DB_NAME` | Nom de la base | `equipshare` |
| `DB_USER` | Utilisateur MySQL | `root` |
| `DB_PASSWORD` | Mot de passe MySQL | — |
| `JWT_SECRET` | Secret de signature JWT (32 caractères min.) | — |
| `CORS_ORIGINS` | Origines autorisées | `http://localhost:4200` |

Exemple `.env.example` :

```
DB_PASSWORD=change_me
JWT_SECRET=change_me_with_at_least_32_characters
```

Avec Eclipse : *Run Configurations → Environment* pour définir ces variables. En ligne de commande (PowerShell) :

```powershell
$env:DB_PASSWORD="mon_mot_de_passe"
$env:JWT_SECRET="un_secret_d_au_moins_32_caracteres"
```

### 4. Lancer le backend

```bash
cd backend
./mvnw spring-boot:run      # Windows : mvnw.cmd spring-boot:run
```

- API : http://localhost:8080/api
- Swagger UI : http://localhost:8080/swagger-ui.html
- OpenAPI JSON : http://localhost:8080/v3/api-docs

### 5. Lancer le frontend

```bash
cd frontend
npm install
ng serve
```

Application : http://localhost:4200

## Comptes de démonstration

Mot de passe commun (à remplacer par celui défini dans `data.sql`) : `Password123!`

| Rôle | Email |
|---|---|
| ADMIN | admin@ecole.ma |
| RESPONSABLE | responsable@ecole.ma |
| ENCADRANT | encadrant1@ecole.ma |
| ENCADRANT | encadrant2@ecole.ma |
| ETUDIANT | etudiant1@ecole.ma |

## Tests

```bash
cd backend
./mvnw test
```

Les tests couvrent notamment la détection de chevauchement, le quota d'heures, les transitions interdites du workflow et la protection des endpoints par rôle.

## Scénario de démonstration

1. **Étudiant** : crée une demande de réservation pour un équipement.
2. **Encadrant** : valide la demande de son projet.
3. **Responsable** : confirme (contrôle du quota), puis démarre et termine l'utilisation.
4. **Admin** : gère les comptes et consulte le journal d'audit.
5. Tester un refus : demande sur un projet dont le quota est presque épuisé (erreur 409).

## Choix techniques

- **JWT (stateless)** : adapté à une API REST consommée par une SPA Angular, sans session serveur.
- **BCrypt** pour l'encodage des mots de passe ; DTO pour ne jamais exposer les mots de passe.
- **`@Transactional`** sur chaque transition : vérification → changement de statut → journal → notification.
- **Gestion centralisée des erreurs** via `@RestControllerAdvice` (400, 401, 403, 404, 409).

## Hors périmètre

Facturation, paiement en ligne, application mobile.

## Documentation

Diagrammes (cas d'utilisation, classes, états), rapport technique et export OpenAPI dans le dossier [`docs/`](docs/).