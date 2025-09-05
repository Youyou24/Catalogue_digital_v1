-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : mar. 02 sep. 2025 à 10:17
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
-- Base de données : `catalogue_db`
--

-- --------------------------------------------------------

--
-- Structure de la table `catalogue_detail`
--

CREATE TABLE `catalogue_detail` (
  `catalogue_detail_id` int(11) NOT NULL,
  `catalogue_header_id` int(11) NOT NULL,
  `produit_id` int(11) DEFAULT NULL,
  `gamme_id` int(11) DEFAULT NULL,
  `ordre` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `catalogue_header`
--

CREATE TABLE `catalogue_header` (
  `catalogue_header_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `langage_id` int(11) NOT NULL,
  `ordre` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `gamme`
--

CREATE TABLE `gamme` (
  `gamme_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `actif` tinyint(1) NOT NULL DEFAULT 1,
  `ordre` int(11) DEFAULT NULL,
  `logo` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `gamme`
--

INSERT INTO `gamme` (`gamme_id`, `name`, `actif`, `ordre`, `logo`) VALUES
(1, 'PERLES', 1, NULL, NULL),
(2, 'POMMADE', 1, NULL, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `groupe`
--

CREATE TABLE `groupe` (
  `groupe_id` int(11) NOT NULL,
  `groupename` varchar(255) NOT NULL,
  `actif` tinyint(1) NOT NULL DEFAULT 1,
  `ordre` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `groupe`
--

INSERT INTO `groupe` (`groupe_id`, `groupename`, `actif`, `ordre`) VALUES
(1, 'PARFUM', 1, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `image`
--

CREATE TABLE `image` (
  `image_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `storage` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `image`
--

INSERT INTO `image` (`image_id`, `name`, `storage`) VALUES
(11, 'InstaWhite Gel DoucheJaune d\'Oeuf', '/uploads/1756745822298-InstaWhite_Gel_DoucheJaune_d_Oeuf.png'),
(12, 'InstaWhite Huile Jaune d\'Oeuf', '/uploads/1756745865298-InstaWhite_Huile_Jaune_d_Oeuf.png'),
(13, 'InstaWhite Crème Jaune d\'Oeuf', '/uploads/1756745888789-InstaWhite_Cr_me_Jaune_d_Oeuf.png'),
(14, 'InstaWhite Lait Jaune d\'Oeuf', '/uploads/1756745910166-InstaWhite_Lait_Jaune_d_Oeuf.png'),
(15, 'InstaWhite Savon Jaune d\'Oeuf', '/uploads/1756745934201-InstaWhite_Savon_Jaune_d_Oeuf.png'),
(16, 'MegaWhite Crème', '/uploads/1756746004250-MegaWhite_Cr_me.jpg'),
(17, 'MegaWhite Crème', '/uploads/1756746021935-MegaWhite_Cr_me.jpg'),
(19, 'MegaWhite Lait', '/uploads/1756746104657-MegaWhite_Lait.jpg'),
(20, 'MegaWhite Huile', '/uploads/1756746118426-MegaWhite_Huile.jpg'),
(21, 'MegaWhite Gel Douche', '/uploads/1756746144596-MegaWhite_Gel_Douche.jpg'),
(22, 'X Waves Pommade Gel', '/uploads/1756746189406-X_Waves_Pommade_Gel.jpg'),
(23, 'MeshPro Lotion Detangling', '/uploads/1756746257595-MeshPro_Lotion_Detangling.jpg'),
(24, 'MeshPro Huile', '/uploads/1756746287958-MeshPro_Huile.jpg'),
(25, 'Fix Gel Indian Hemp', '/uploads/1756746326016-Fix_Gel_Indian_Hemp.jpg'),
(26, 'Fix Gel Transparent', '/uploads/1756746356690-Fix_Gel_Transparent.jpg'),
(27, 'Fix Gel Noir', '/uploads/1756746375259-Fix_Gel_Noir.jpg'),
(28, 'Silken Pommade Indian Hemp', '/uploads/1756746398196-Silken_Pommade_Indian_Hemp.jpg');

-- --------------------------------------------------------

--
-- Structure de la table `langage`
--

CREATE TABLE `langage` (
  `langage_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(10) NOT NULL DEFAULT 'FR'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `langage`
--

INSERT INTO `langage` (`langage_id`, `name`, `code`) VALUES
(1, 'English', 'EN'),
(2, 'Français', 'FR'),
(3, 'Espagnol', 'ES');

-- --------------------------------------------------------

--
-- Structure de la table `object_has_image`
--

CREATE TABLE `object_has_image` (
  `object_has_image_id` int(11) NOT NULL,
  `image_id` int(11) NOT NULL,
  `object_id` int(11) NOT NULL,
  `type_object` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `object_has_langage`
--

CREATE TABLE `object_has_langage` (
  `object_has_langage_id` int(11) NOT NULL,
  `langage_id` int(11) NOT NULL,
  `object_id` int(11) NOT NULL,
  `type_object` varchar(50) NOT NULL,
  `designation` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `object_has_langage`
--

INSERT INTO `object_has_langage` (`object_has_langage_id`, `langage_id`, `object_id`, `type_object`, `designation`) VALUES
(2, 1, 1, 'GAMME', 'Beads'),
(3, 1, 1, 'PRODUIT', ''),
(5, 1, 2, 'GAMME', 'Ointment'),
(6, 1, 1, 'GROUPE', 'SCENT');

-- --------------------------------------------------------

--
-- Structure de la table `produit`
--

CREATE TABLE `produit` (
  `produit_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `code` varchar(50) NOT NULL,
  `colisage` varchar(50) DEFAULT NULL,
  `dosage` varchar(50) DEFAULT NULL,
  `gamme_id` int(11) DEFAULT NULL,
  `groupe_id` int(11) DEFAULT NULL,
  `actif` tinyint(1) NOT NULL DEFAULT 1,
  `ordre` int(11) DEFAULT NULL,
  `photo` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `produit`
--

INSERT INTO `produit` (`produit_id`, `name`, `code`, `colisage`, `dosage`, `gamme_id`, `groupe_id`, `actif`, `ordre`, `photo`) VALUES
(1, 'CREME', 'CR001', '30', '15', 1, 1, 1, NULL, NULL),
(3, 'SAV', 'SAV002', '30', '15', 1, 1, 1, NULL, NULL),
(4, 'SAV', 'SAV002', '30', '15', 1, 1, 1, NULL, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `_prisma_migrations`
--

CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) NOT NULL,
  `checksum` varchar(64) NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) NOT NULL,
  `logs` text DEFAULT NULL,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `applied_steps_count` int(10) UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `_prisma_migrations`
--

INSERT INTO `_prisma_migrations` (`id`, `checksum`, `finished_at`, `migration_name`, `logs`, `rolled_back_at`, `started_at`, `applied_steps_count`) VALUES
('0c37cc7c-481d-421b-8436-4ea5254c8692', '8db76b6ff68b5bdc8ae8a19b714e2a43d2a2c7c507e832db786f2f530d8b7b25', '2025-09-01 10:57:52.059', '20250830080952_init', NULL, NULL, '2025-09-01 10:57:50.558', 1);

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `catalogue_detail`
--
ALTER TABLE `catalogue_detail`
  ADD PRIMARY KEY (`catalogue_detail_id`),
  ADD KEY `CATALOGUE_DETAIL_catalogue_header_id_fkey` (`catalogue_header_id`),
  ADD KEY `CATALOGUE_DETAIL_produit_id_fkey` (`produit_id`),
  ADD KEY `CATALOGUE_DETAIL_gamme_id_fkey` (`gamme_id`);

--
-- Index pour la table `catalogue_header`
--
ALTER TABLE `catalogue_header`
  ADD PRIMARY KEY (`catalogue_header_id`),
  ADD KEY `CATALOGUE_HEADER_langage_id_fkey` (`langage_id`);

--
-- Index pour la table `gamme`
--
ALTER TABLE `gamme`
  ADD PRIMARY KEY (`gamme_id`);

--
-- Index pour la table `groupe`
--
ALTER TABLE `groupe`
  ADD PRIMARY KEY (`groupe_id`);

--
-- Index pour la table `image`
--
ALTER TABLE `image`
  ADD PRIMARY KEY (`image_id`);

--
-- Index pour la table `langage`
--
ALTER TABLE `langage`
  ADD PRIMARY KEY (`langage_id`);

--
-- Index pour la table `object_has_image`
--
ALTER TABLE `object_has_image`
  ADD PRIMARY KEY (`object_has_image_id`),
  ADD KEY `OBJECT_HAS_IMAGE_image_id_fkey` (`image_id`);

--
-- Index pour la table `object_has_langage`
--
ALTER TABLE `object_has_langage`
  ADD PRIMARY KEY (`object_has_langage_id`),
  ADD KEY `OBJECT_HAS_LANGAGE_langage_id_fkey` (`langage_id`);

--
-- Index pour la table `produit`
--
ALTER TABLE `produit`
  ADD PRIMARY KEY (`produit_id`),
  ADD KEY `PRODUIT_gamme_id_fkey` (`gamme_id`),
  ADD KEY `PRODUIT_groupe_id_fkey` (`groupe_id`);

--
-- Index pour la table `_prisma_migrations`
--
ALTER TABLE `_prisma_migrations`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `catalogue_detail`
--
ALTER TABLE `catalogue_detail`
  MODIFY `catalogue_detail_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `catalogue_header`
--
ALTER TABLE `catalogue_header`
  MODIFY `catalogue_header_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `gamme`
--
ALTER TABLE `gamme`
  MODIFY `gamme_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `groupe`
--
ALTER TABLE `groupe`
  MODIFY `groupe_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `image`
--
ALTER TABLE `image`
  MODIFY `image_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT pour la table `langage`
--
ALTER TABLE `langage`
  MODIFY `langage_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT pour la table `object_has_image`
--
ALTER TABLE `object_has_image`
  MODIFY `object_has_image_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT pour la table `object_has_langage`
--
ALTER TABLE `object_has_langage`
  MODIFY `object_has_langage_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `produit`
--
ALTER TABLE `produit`
  MODIFY `produit_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `catalogue_detail`
--
ALTER TABLE `catalogue_detail`
  ADD CONSTRAINT `CATALOGUE_DETAIL_catalogue_header_id_fkey` FOREIGN KEY (`catalogue_header_id`) REFERENCES `catalogue_header` (`catalogue_header_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `CATALOGUE_DETAIL_gamme_id_fkey` FOREIGN KEY (`gamme_id`) REFERENCES `gamme` (`gamme_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `CATALOGUE_DETAIL_produit_id_fkey` FOREIGN KEY (`produit_id`) REFERENCES `produit` (`produit_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Contraintes pour la table `catalogue_header`
--
ALTER TABLE `catalogue_header`
  ADD CONSTRAINT `CATALOGUE_HEADER_langage_id_fkey` FOREIGN KEY (`langage_id`) REFERENCES `langage` (`langage_id`) ON UPDATE CASCADE;

--
-- Contraintes pour la table `object_has_image`
--
ALTER TABLE `object_has_image`
  ADD CONSTRAINT `OBJECT_HAS_IMAGE_image_id_fkey` FOREIGN KEY (`image_id`) REFERENCES `image` (`image_id`) ON UPDATE CASCADE;

--
-- Contraintes pour la table `object_has_langage`
--
ALTER TABLE `object_has_langage`
  ADD CONSTRAINT `OBJECT_HAS_LANGAGE_langage_id_fkey` FOREIGN KEY (`langage_id`) REFERENCES `langage` (`langage_id`) ON UPDATE CASCADE;

--
-- Contraintes pour la table `produit`
--
ALTER TABLE `produit`
  ADD CONSTRAINT `PRODUIT_gamme_id_fkey` FOREIGN KEY (`gamme_id`) REFERENCES `gamme` (`gamme_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `PRODUIT_groupe_id_fkey` FOREIGN KEY (`groupe_id`) REFERENCES `groupe` (`groupe_id`) ON DELETE SET NULL ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
