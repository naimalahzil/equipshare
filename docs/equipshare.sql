-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : dim. 06 déc. 2026 à 00:38
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `equipshare`
--

-- --------------------------------------------------------

--
-- Structure de la table `equipements`
--

CREATE TABLE `equipements` (
  `id` bigint(20) NOT NULL,
  `delai_min_prevenance_heures` int(11) NOT NULL,
  `description` varchar(1000) DEFAULT NULL,
  `duree_max_heures` int(11) NOT NULL,
  `nom` varchar(255) NOT NULL,
  `reference` varchar(255) NOT NULL,
  `statut` enum('DISPONIBLE','EN_MAINTENANCE','HORS_SERVICE') NOT NULL,
  `laboratoire_id` bigint(20) NOT NULL,
  `responsable_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `equipements`
--

INSERT INTO `equipements` (`id`, `delai_min_prevenance_heures`, `description`, `duree_max_heures`, `nom`, `reference`, `statut`, `laboratoire_id`, `responsable_id`) VALUES
(1, 24, 'Imprimante 3D Prusa', 8, 'Imprimante 3D Prusa', 'IMP3D-001', 'DISPONIBLE', 1, 2),
(2, 24, 'Découpeuse laser', 8, 'Découpeuse laser', 'LAS-001', 'DISPONIBLE', 1, 2),
(3, 24, 'Kit IoT Raspberry', 8, 'Kit IoT Raspberry', 'IOT-001', 'DISPONIBLE', 2, 2),
(4, 24, 'Kit robotique', 8, 'Kit robotique', 'ROB-001', 'DISPONIBLE', 2, 2),
(5, 24, 'Serveur GPU', 8, 'Serveur GPU', 'GPU-001', 'DISPONIBLE', 2, 2),
(6, 24, 'Oscilloscope', 8, 'Oscilloscope', 'OSC-001', 'DISPONIBLE', 2, 2),
(7, 24, 'Fraiseuse CNC', 8, 'Fraiseuse CNC', 'CNC-001', 'EN_MAINTENANCE', 1, 2),
(8, 24, 'Imprimante résine', 8, 'Imprimante résine', 'IMP3D-002', 'HORS_SERVICE', 1, 2);

-- --------------------------------------------------------

--
-- Structure de la table `journal_actions`
--

CREATE TABLE `journal_actions` (
  `id` bigint(20) NOT NULL,
  `action` varchar(255) DEFAULT NULL,
  `date_action` datetime(6) DEFAULT NULL,
  `details` varchar(255) DEFAULT NULL,
  `entite` varchar(255) DEFAULT NULL,
  `entite_id` bigint(20) DEFAULT NULL,
  `auteur_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `journal_actions`
--

INSERT INTO `journal_actions` (`id`, `action`, `date_action`, `details`, `entite`, `entite_id`, `auteur_id`) VALUES
(1, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 1, 5),
(2, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 2, 6),
(3, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 3, 5),
(4, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 4, 6),
(5, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 5, 7),
(6, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 6, 8),
(7, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 7, 5),
(8, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 8, 6),
(9, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 9, 5),
(10, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 10, 6),
(11, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 11, 7),
(12, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 12, 8),
(13, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 13, 5),
(14, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 14, 6),
(15, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 15, 5),
(16, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 16, 6),
(17, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 17, 7),
(18, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 18, 8),
(19, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 19, 5),
(20, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 20, 6),
(21, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 21, 5),
(22, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 22, 6),
(23, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 23, 7),
(24, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 24, 8),
(25, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 25, 5),
(26, 'CREATION', '2026-12-06 00:32:02.000000', 'Donnée de démonstration', 'Reservation', 26, 6);

-- --------------------------------------------------------

--
-- Structure de la table `laboratoires`
--

CREATE TABLE `laboratoires` (
  `id` bigint(20) NOT NULL,
  `localisation` varchar(255) DEFAULT NULL,
  `nom` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `laboratoires`
--

INSERT INTO `laboratoires` (`id`, `localisation`, `nom`) VALUES
(1, 'Bâtiment A', 'FabLab'),
(2, 'Bâtiment B', 'Labo IoT');

-- --------------------------------------------------------

--
-- Structure de la table `maintenances`
--

CREATE TABLE `maintenances` (
  `id` bigint(20) NOT NULL,
  `date_debut` datetime(6) DEFAULT NULL,
  `date_fin` datetime(6) DEFAULT NULL,
  `motif` varchar(255) DEFAULT NULL,
  `cree_par_id` bigint(20) NOT NULL,
  `equipement_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `maintenances`
--

INSERT INTO `maintenances` (`id`, `date_debut`, `date_fin`, `motif`, `cree_par_id`, `equipement_id`) VALUES
(1, '2026-12-26 09:00:00.000000', '2026-12-26 12:00:00.000000', 'Nettoyage de la buse', 2, 1);

-- --------------------------------------------------------

--
-- Structure de la table `notifications`
--

CREATE TABLE `notifications` (
  `id` bigint(20) NOT NULL,
  `date_creation` datetime(6) DEFAULT NULL,
  `lue` bit(1) NOT NULL,
  `message` varchar(255) DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `destinataire_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `notifications`
--

INSERT INTO `notifications` (`id`, `date_creation`, `lue`, `message`, `type`, `destinataire_id`) VALUES
(1, '2026-12-06 00:32:02.000000', b'0', 'Réservation n° 11 : CONFIRMEE', 'DEMO', 7),
(2, '2026-12-06 00:32:02.000000', b'0', 'Réservation n° 12 : CONFIRMEE', 'DEMO', 8),
(3, '2026-12-06 00:32:02.000000', b'0', 'Réservation n° 13 : CONFIRMEE', 'DEMO', 5),
(4, '2026-12-06 00:32:02.000000', b'0', 'Réservation n° 14 : CONFIRMEE', 'DEMO', 6),
(5, '2026-12-06 00:32:02.000000', b'0', 'Réservation n° 15 : VALIDEE_ENCADRANT', 'DEMO', 2),
(6, '2026-12-06 00:32:02.000000', b'0', 'Réservation n° 16 : VALIDEE_ENCADRANT', 'DEMO', 2),
(7, '2026-12-06 00:32:02.000000', b'0', 'Réservation n° 17 : VALIDEE_ENCADRANT', 'DEMO', 2),
(8, '2026-12-06 00:32:02.000000', b'0', 'Réservation n° 18 : DEMANDEE', 'DEMO', 3),
(9, '2026-12-06 00:32:02.000000', b'0', 'Réservation n° 19 : DEMANDEE', 'DEMO', 3),
(10, '2026-12-06 00:32:02.000000', b'0', 'Réservation n° 20 : DEMANDEE', 'DEMO', 4),
(11, '2026-12-06 00:32:02.000000', b'0', 'Réservation n° 21 : DEMANDEE', 'DEMO', 3);

-- --------------------------------------------------------

--
-- Structure de la table `projets`
--

CREATE TABLE `projets` (
  `id` bigint(20) NOT NULL,
  `date_debut` date DEFAULT NULL,
  `date_fin` date DEFAULT NULL,
  `description` varchar(1000) DEFAULT NULL,
  `quota_heures` int(11) NOT NULL,
  `titre` varchar(255) NOT NULL,
  `encadrant_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `projets`
--

INSERT INTO `projets` (`id`, `date_debut`, `date_fin`, `description`, `quota_heures`, `titre`, `encadrant_id`) VALUES
(1, '2026-08-08', '2027-04-05', 'PFA Robot', 40, 'PFA Robot', 3),
(2, '2026-08-08', '2027-04-05', 'Club IoT', 40, 'Club IoT', 4),
(3, '2026-08-08', '2027-04-05', 'PFE Vision', 14, 'PFE Vision', 3);

-- --------------------------------------------------------

--
-- Structure de la table `projet_membres`
--

CREATE TABLE `projet_membres` (
  `projet_id` bigint(20) NOT NULL,
  `utilisateur_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `projet_membres`
--

INSERT INTO `projet_membres` (`projet_id`, `utilisateur_id`) VALUES
(1, 5),
(1, 6),
(2, 6),
(2, 7),
(3, 5),
(3, 8);

-- --------------------------------------------------------

--
-- Structure de la table `reservations`
--

CREATE TABLE `reservations` (
  `id` bigint(20) NOT NULL,
  `date_creation` datetime(6) DEFAULT NULL,
  `debut` datetime(6) DEFAULT NULL,
  `fin` datetime(6) DEFAULT NULL,
  `fin_reelle` datetime(6) DEFAULT NULL,
  `motif_refus` varchar(255) DEFAULT NULL,
  `objet` varchar(255) DEFAULT NULL,
  `statut` enum('ANNULEE','CONFIRMEE','DEMANDEE','EN_COURS','REFUSEE','TERMINEE','VALIDEE_ENCADRANT') NOT NULL,
  `demandeur_id` bigint(20) NOT NULL,
  `equipement_id` bigint(20) NOT NULL,
  `projet_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `reservations`
--

INSERT INTO `reservations` (`id`, `date_creation`, `debut`, `fin`, `fin_reelle`, `motif_refus`, `objet`, `statut`, `demandeur_id`, `equipement_id`, `projet_id`) VALUES
(1, '2026-12-06 00:32:02.000000', '2026-08-28 09:00:00.000000', '2026-08-28 12:00:00.000000', '2026-08-28 12:00:00.000000', NULL, 'Travaux PFA Robot', 'TERMINEE', 5, 1, 1),
(2, '2026-12-06 00:32:02.000000', '2026-09-12 09:00:00.000000', '2026-09-12 12:00:00.000000', '2026-09-12 12:00:00.000000', NULL, 'Travaux Club IoT', 'TERMINEE', 6, 2, 2),
(3, '2026-12-06 00:32:02.000000', '2026-09-27 09:00:00.000000', '2026-09-27 12:00:00.000000', '2026-09-27 12:00:00.000000', NULL, 'Travaux PFE Vision', 'TERMINEE', 5, 3, 3),
(4, '2026-12-06 00:32:02.000000', '2026-10-07 09:00:00.000000', '2026-10-07 12:00:00.000000', '2026-10-07 12:00:00.000000', NULL, 'Travaux PFA Robot', 'TERMINEE', 6, 4, 1),
(5, '2026-12-06 00:32:02.000000', '2026-10-22 09:00:00.000000', '2026-10-22 12:00:00.000000', '2026-10-22 12:00:00.000000', NULL, 'Travaux Club IoT', 'TERMINEE', 7, 5, 2),
(6, '2026-12-06 00:32:02.000000', '2026-11-06 09:00:00.000000', '2026-11-06 12:00:00.000000', '2026-11-06 12:00:00.000000', NULL, 'Travaux PFE Vision', 'TERMINEE', 8, 6, 3),
(7, '2026-12-06 00:32:02.000000', '2026-11-16 09:00:00.000000', '2026-11-16 12:00:00.000000', '2026-11-16 12:00:00.000000', NULL, 'Travaux PFA Robot', 'TERMINEE', 5, 1, 1),
(8, '2026-12-06 00:32:02.000000', '2026-11-24 09:00:00.000000', '2026-11-24 12:00:00.000000', '2026-11-24 12:00:00.000000', NULL, 'Travaux Club IoT', 'TERMINEE', 6, 2, 2),
(9, '2026-12-06 00:32:02.000000', '2026-12-03 09:00:00.000000', '2026-12-03 12:00:00.000000', '2026-12-03 12:00:00.000000', NULL, 'Travaux PFE Vision', 'TERMINEE', 5, 3, 3),
(10, '2026-12-06 00:32:02.000000', '2026-12-04 09:00:00.000000', '2026-12-04 12:00:00.000000', '2026-12-04 12:00:00.000000', NULL, 'Travaux PFA Robot', 'TERMINEE', 6, 4, 1),
(11, '2026-12-06 00:32:02.000000', '2026-12-09 09:00:00.000000', '2026-12-09 12:00:00.000000', NULL, NULL, 'Travaux Club IoT', 'CONFIRMEE', 7, 5, 2),
(12, '2026-12-06 00:32:02.000000', '2026-12-10 09:00:00.000000', '2026-12-10 12:00:00.000000', NULL, NULL, 'Travaux PFE Vision', 'CONFIRMEE', 8, 6, 3),
(13, '2026-12-06 00:32:02.000000', '2026-12-11 09:00:00.000000', '2026-12-11 12:00:00.000000', NULL, NULL, 'Travaux PFA Robot', 'CONFIRMEE', 5, 1, 1),
(14, '2026-12-06 00:32:02.000000', '2026-12-12 09:00:00.000000', '2026-12-12 12:00:00.000000', NULL, NULL, 'Travaux Club IoT', 'CONFIRMEE', 6, 2, 2),
(15, '2026-12-06 00:32:02.000000', '2026-12-13 09:00:00.000000', '2026-12-13 12:00:00.000000', NULL, NULL, 'Travaux PFE Vision', 'VALIDEE_ENCADRANT', 5, 3, 3),
(16, '2026-12-06 00:32:02.000000', '2026-12-14 09:00:00.000000', '2026-12-14 12:00:00.000000', NULL, NULL, 'Travaux PFA Robot', 'VALIDEE_ENCADRANT', 6, 4, 1),
(17, '2026-12-06 00:32:02.000000', '2026-12-15 09:00:00.000000', '2026-12-15 12:00:00.000000', NULL, NULL, 'Travaux Club IoT', 'VALIDEE_ENCADRANT', 7, 5, 2),
(18, '2026-12-06 00:32:02.000000', '2026-12-16 09:00:00.000000', '2026-12-16 12:00:00.000000', NULL, NULL, 'Travaux PFE Vision', 'DEMANDEE', 8, 6, 3),
(19, '2026-12-06 00:32:02.000000', '2026-12-17 09:00:00.000000', '2026-12-17 12:00:00.000000', NULL, NULL, 'Travaux PFA Robot', 'DEMANDEE', 5, 1, 1),
(20, '2026-12-06 00:32:02.000000', '2026-12-18 09:00:00.000000', '2026-12-18 12:00:00.000000', NULL, NULL, 'Travaux Club IoT', 'DEMANDEE', 6, 2, 2),
(21, '2026-12-06 00:32:02.000000', '2026-12-19 09:00:00.000000', '2026-12-19 12:00:00.000000', NULL, NULL, 'Travaux PFE Vision', 'DEMANDEE', 5, 3, 3),
(22, '2026-12-06 00:32:02.000000', '2026-12-20 09:00:00.000000', '2026-12-20 12:00:00.000000', NULL, 'Demande incomplète', 'Travaux PFA Robot', 'REFUSEE', 6, 4, 1),
(23, '2026-12-06 00:32:02.000000', '2026-12-21 09:00:00.000000', '2026-12-21 12:00:00.000000', NULL, 'Demande incomplète', 'Travaux Club IoT', 'REFUSEE', 7, 5, 2),
(24, '2026-12-06 00:32:02.000000', '2026-12-22 09:00:00.000000', '2026-12-22 12:00:00.000000', NULL, NULL, 'Travaux PFE Vision', 'ANNULEE', 8, 6, 3),
(25, '2026-12-06 00:32:02.000000', '2026-12-23 09:00:00.000000', '2026-12-23 12:00:00.000000', NULL, NULL, 'Travaux PFA Robot', 'ANNULEE', 5, 1, 1),
(26, '2026-12-06 00:32:02.000000', '2026-12-05 23:32:02.000000', '2026-12-06 02:32:02.000000', NULL, NULL, 'Travaux Club IoT', 'EN_COURS', 6, 2, 2);

-- --------------------------------------------------------

--
-- Structure de la table `utilisateurs`
--

CREATE TABLE `utilisateurs` (
  `id` bigint(20) NOT NULL,
  `actif` bit(1) NOT NULL,
  `date_creation` datetime(6) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `mot_de_passe` varchar(255) NOT NULL,
  `nom` varchar(255) NOT NULL,
  `prenom` varchar(255) NOT NULL,
  `role` enum('ADMIN','ENCADRANT','ETUDIANT','RESPONSABLE') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `utilisateurs`
--

INSERT INTO `utilisateurs` (`id`, `actif`, `date_creation`, `email`, `mot_de_passe`, `nom`, `prenom`, `role`) VALUES
(1, b'1', '2026-12-06 00:32:01.000000', 'admin@ecole.ma', '$2a$10$NGjkk9orCbBPgbJfYu.If.3gg/Uo6QzcYD/rDI/tF6XIahQE2e63q', 'SARA', 'NAIMA', 'ADMIN'),
(2, b'1', '2026-12-06 00:32:01.000000', 'responsable@ecole.ma', '$2a$10$9tYxmaFP8HNXBWNxDuE3/.bKVjS4VD7CO8ghuOwvRWQEXWjXkYkfu', 'Bennani', 'Karim', 'RESPONSABLE'),
(3, b'1', '2026-12-06 00:32:01.000000', 'encadrant@ecole.ma', '$2a$10$ZaGaPRhkQiY86XNavNb9m.9YqMYNOnph7VCT4hE1CKiN0dqKZ65Fu', 'Tazi', 'Salma', 'ENCADRANT'),
(4, b'1', '2026-12-06 00:32:01.000000', 'encadrant2@ecole.ma', '$2a$10$Khf76rvRiJxr/nlKfFZNS.H/4JEx6Dkv5VLVjcumIoLX9Z9QYtlRS', 'Idrissi', 'Youssef', 'ENCADRANT'),
(5, b'1', '2026-12-06 00:32:02.000000', 'etudiant@ecole.ma', '$2a$10$xIG9kyGXirOvR2kMBEuxqeNTje6cEq4s7cgjJrmzI8HGfAws8rCw2', 'Amrani', 'Hamza', 'ETUDIANT'),
(6, b'1', '2026-12-06 00:32:02.000000', 'etudiant2@ecole.ma', '$2a$10$v9kq7.jKaO9eOcyJ/bXSQO/c62SsAtOZKWleIjHUXyz6xzqjJUb0e', 'Berrada', 'Lina', 'ETUDIANT'),
(7, b'1', '2026-12-06 00:32:02.000000', 'etudiant3@ecole.ma', '$2a$10$IW7vKdXA3G3QUZ9Z2EQDWepbyFzTQt3vgERvnLvs84roO6FFNSKWW', 'Chraibi', 'Omar', 'ETUDIANT'),
(8, b'1', '2026-12-06 00:32:02.000000', 'etudiant4@ecole.ma', '$2a$10$Cj6rn9jHibJo/CRoM0n5xedNsqBuQWyY6A071HLUdl1ijeMqd7.Ji', 'Daoudi', 'Meryem', 'ETUDIANT');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `equipements`
--
ALTER TABLE `equipements`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `journal_actions`
--
ALTER TABLE `journal_actions`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `laboratoires`
--
ALTER TABLE `laboratoires`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `maintenances`
--
ALTER TABLE `maintenances`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `projets`
--
ALTER TABLE `projets`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `projet_membres`
--
ALTER TABLE `projet_membres`
  ADD PRIMARY KEY (`projet_id`,`utilisateur_id`);

--
-- Index pour la table `reservations`
--
ALTER TABLE `reservations`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `equipements`
--
ALTER TABLE `equipements`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT pour la table `journal_actions`
--
ALTER TABLE `journal_actions`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT pour la table `laboratoires`
--
ALTER TABLE `laboratoires`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `maintenances`
--
ALTER TABLE `maintenances`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT pour la table `projets`
--
ALTER TABLE `projets`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT pour la table `reservations`
--
ALTER TABLE `reservations`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
