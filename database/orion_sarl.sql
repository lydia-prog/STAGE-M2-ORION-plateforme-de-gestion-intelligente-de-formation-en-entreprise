-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : lun. 12 oct. 2026 à 22:02
-- Version du serveur : 10.4.24-MariaDB
-- Version de PHP : 8.1.6

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `communication`
--
CREATE DATABASE IF NOT EXISTS `communication` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `communication`;

-- --------------------------------------------------------

--
-- Structure de la table `messages`
--

CREATE TABLE `messages` (
  `id` int(11) NOT NULL,
  `chat_id` int(11) DEFAULT NULL,
  `sender` varchar(100) DEFAULT NULL,
  `content` text DEFAULT NULL,
  `time` varchar(10) DEFAULT NULL,
  `type` enum('sent','received') DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `prenom` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('utilisateur','moderateur','admin','service_systeme') DEFAULT 'utilisateur',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `nom`, `prenom`, `email`, `password`, `role`, `created_at`) VALUES
(1, 'RL', 'Lydia', 'lydialysiane0@gmail.com', '$2b$10$mTZCPmeUKSa18TJYmewatu468K2oMv2LXPrF7amFiZiDqfo4JGyrO', 'admin', '2026-03-18 19:51:51'),
(2, 'Fiavy', 'Soa', 'rasoafiavylydia@gmail.com', '$2b$10$cZ0YwMbefgE5hpBlTRM16.Qi.D0PQRzyi/BmScTk33s2Bfx8EEJUu', 'moderateur', '2026-03-18 20:36:05');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;
--
-- Base de données : `essai`
--
CREATE DATABASE IF NOT EXISTS `essai` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `essai`;
--
-- Base de données : `gestion_etudiant`
--
CREATE DATABASE IF NOT EXISTS `gestion_etudiant` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `gestion_etudiant`;

-- --------------------------------------------------------

--
-- Structure de la table `audit_inscription`
--

CREATE TABLE `audit_inscription` (
  `id_audit` int(11) NOT NULL,
  `type_action` varchar(20) DEFAULT NULL,
  `date_mise_a_jour` datetime DEFAULT NULL,
  `matricule` int(11) DEFAULT NULL,
  `nom` varchar(100) DEFAULT NULL,
  `droit_ancien` decimal(10,2) DEFAULT NULL,
  `droit_nouveau` decimal(10,2) DEFAULT NULL,
  `utilisateur` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Déchargement des données de la table `audit_inscription`
--

INSERT INTO `audit_inscription` (`id_audit`, `type_action`, `date_mise_a_jour`, `matricule`, `nom`, `droit_ancien`, `droit_nouveau`, `utilisateur`) VALUES
(1, 'AJOUT', '2026-03-07 18:10:23', 123, 'lpom', NULL, '123654.00', 'root@localhost'),
(2, 'AJOUT', '2026-03-07 18:34:03', 125, 'lpom', NULL, '123654.00', 'root@localhost'),
(3, 'AJOUT', '2026-03-07 18:40:38', 124, 'mplo', NULL, '1236561.00', 'root@localhost'),
(4, 'AJOUT', '2026-03-07 18:46:51', 127, 'moli', NULL, '12425.00', 'root@localhost'),
(5, 'AJOUT', '2026-03-07 18:49:06', 128, 'molik', NULL, '1242.00', 'root@localhost'),
(6, 'AJOUT', '2026-03-07 18:50:35', 147, 'lydia', NULL, '472500.00', 'root@localhost'),
(7, 'AJOUT', '2026-03-07 18:54:52', 2, 'lydia', NULL, '147.00', 'root@localhost'),
(8, 'AJOUT', '2026-03-07 18:54:53', 2, 'lydia', NULL, '147.00', '::1'),
(9, 'AJOUT', '2026-03-07 18:55:25', 111, 'lucas', NULL, '1230000.00', 'root@localhost'),
(10, 'AJOUT', '2026-03-07 18:55:25', 111, 'lucas', NULL, '1230000.00', '::1'),
(11, 'MODIFICATION', '2026-03-07 19:25:53', 12, 'lpom', '123654.00', '123654.00', 'root@localhost'),
(12, 'MODIFICATION', '2026-03-07 19:25:53', 12, 'lpom', '123654.00', '123654.00', '::1'),
(13, 'SUPPRESSION', '2026-03-10 19:23:19', 12, 'lpom', '123654.00', NULL, '::1'),
(14, 'SUPPRESSION', '2026-03-10 19:23:19', 12, 'lpom', '123654.00', NULL, 'root@localhost'),
(15, 'SUPPRESSION', '2026-03-10 19:23:31', 2, 'lydia', '147.00', NULL, '::1'),
(16, 'SUPPRESSION', '2026-03-10 19:23:31', 2, 'lydia', '147.00', NULL, 'root@localhost'),
(17, 'MODIFICATION', '2026-03-10 19:25:02', 125, 'Mahalahatse', '123654.00', '123654.00', 'root@localhost'),
(18, 'MODIFICATION', '2026-03-10 19:25:02', 125, 'Mahalahatse', '123654.00', '123654.00', '::1'),
(19, 'AJOUT', '2026-03-10 19:27:14', 3848, 'RLM', NULL, '682500.00', 'root@localhost'),
(20, 'AJOUT', '2026-03-10 19:27:14', 3848, 'RLM', NULL, '682500.00', '::1'),
(21, 'MODIFICATION', '2026-03-10 19:30:23', 127, 'Dinah', '12425.00', '12425.00', 'root@localhost'),
(22, 'MODIFICATION', '2026-03-10 19:30:24', 127, 'Dinah', '12425.00', '12425.00', '::1'),
(23, 'MODIFICATION', '2026-03-10 19:31:36', 128, 'Rasoafiavy', '1242.00', '1242.00', 'root@localhost'),
(24, 'MODIFICATION', '2026-03-10 19:31:36', 128, 'Rasoafiavy', '1242.00', '1242.00', '::1'),
(25, 'MODIFICATION', '2026-03-10 19:31:53', 124, 'RL', '1236561.00', '1236561.00', 'root@localhost'),
(26, 'MODIFICATION', '2026-03-10 19:31:53', 124, 'RL', '1236561.00', '1236561.00', '::1'),
(27, 'AJOUT', '2026-03-13 00:19:28', 12345, 'liolpm', NULL, '145200.00', 'root@localhost'),
(28, 'AJOUT', '2026-03-13 00:19:28', 12345, 'liolpm', NULL, '145200.00', '::1'),
(29, 'SUPPRESSION', '2026-03-13 00:20:33', 12345, 'liolpm', '145200.00', NULL, '::1'),
(30, 'SUPPRESSION', '2026-03-13 00:20:33', 12345, 'liolpm', '145200.00', NULL, 'root@localhost'),
(31, 'SUPPRESSION', '2026-03-28 09:35:39', 3848, 'RLM', '682500.00', NULL, '::1'),
(32, 'SUPPRESSION', '2026-03-28 09:35:39', 3848, 'RLM', '682500.00', NULL, 'root@localhost'),
(33, 'AJOUT', '2026-03-28 09:41:06', 12, 'Herlin', NULL, '1450000.00', 'root@localhost'),
(34, 'AJOUT', '2026-03-28 09:41:06', 12, 'Herlin', NULL, '1450000.00', '::1'),
(35, 'MODIFICATION', '2026-03-28 09:42:18', 127, 'Dinah', '12425.00', '12428.00', 'root@localhost'),
(36, 'MODIFICATION', '2026-03-28 09:42:18', 127, 'Dinah', '12425.00', '12428.00', '::1');

-- --------------------------------------------------------

--
-- Structure de la table `inscription`
--

CREATE TABLE `inscription` (
  `matricule` int(11) NOT NULL,
  `nom` varchar(100) DEFAULT NULL,
  `droit_inscription` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Déchargement des données de la table `inscription`
--

INSERT INTO `inscription` (`matricule`, `nom`, `droit_inscription`) VALUES
(12, 'Herlin', '1450000.00'),
(111, 'lucas', '1230000.00'),
(124, 'RL', '1236561.00'),
(125, 'Mahalahatse', '123654.00'),
(127, 'Dinah', '12428.00'),
(128, 'Rasoafiavy', '1242.00'),
(147, 'lydia', '472500.00');

--
-- Déclencheurs `inscription`
--
DELIMITER $$
CREATE TRIGGER `trigger_delete_inscription` AFTER DELETE ON `inscription` FOR EACH ROW BEGIN
INSERT INTO audit_inscription
(type_action,date_mise_a_jour,matricule,nom,droit_ancien,utilisateur)
VALUES
('SUPPRESSION',NOW(),OLD.matricule,OLD.nom,OLD.droit_inscription,USER());
END
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `trigger_insert_inscription` AFTER INSERT ON `inscription` FOR EACH ROW BEGIN
INSERT INTO audit_inscription
(type_action,date_mise_a_jour,matricule,nom,droit_nouveau,utilisateur)
VALUES
('AJOUT',NOW(),NEW.matricule,NEW.nom,NEW.droit_inscription,USER());
END
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `trigger_update_inscription` AFTER UPDATE ON `inscription` FOR EACH ROW BEGIN
INSERT INTO audit_inscription
(type_action,date_mise_a_jour,matricule,nom,droit_ancien,droit_nouveau,utilisateur)
VALUES
('MODIFICATION',NOW(),NEW.matricule,NEW.nom,OLD.droit_inscription,NEW.droit_inscription,USER());
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Structure de la table `utilisateurs`
--

CREATE TABLE `utilisateurs` (
  `id` int(11) NOT NULL,
  `nom_utilisateur` varchar(50) NOT NULL,
  `mot_de_passe` varchar(255) NOT NULL,
  `role` enum('admin','user') NOT NULL DEFAULT 'user',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Déchargement des données de la table `utilisateurs`
--

INSERT INTO `utilisateurs` (`id`, `nom_utilisateur`, `mot_de_passe`, `role`, `created_at`) VALUES
(5, 'admin', '$2y$10$60TR0CPRIxkjVXZYCov1a.5gZQpoh1YJIWJUbTDudYT7pdEvokzWG', 'admin', '2026-03-12 21:09:22'),
(6, 'etudiant', '$2y$10$kKGO9OAKSg1ztiV/1PEIuOtRjJDVBx9SKojAmMnuGh4VyWA9Gc3G.', 'user', '2026-03-12 21:09:22');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `audit_inscription`
--
ALTER TABLE `audit_inscription`
  ADD PRIMARY KEY (`id_audit`);

--
-- Index pour la table `inscription`
--
ALTER TABLE `inscription`
  ADD PRIMARY KEY (`matricule`);

--
-- Index pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nom_utilisateur` (`nom_utilisateur`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `audit_inscription`
--
ALTER TABLE `audit_inscription`
  MODIFY `id_audit` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;
--
-- Base de données : `orion_db`
--
CREATE DATABASE IF NOT EXISTS `orion_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `orion_db`;

-- --------------------------------------------------------

--
-- Structure de la table `certifications`
--

CREATE TABLE `certifications` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `intitule` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `date_obtention` date DEFAULT NULL,
  `fichier_pdf` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `certifications`
--

INSERT INTO `certifications` (`id`, `user_id`, `intitule`, `date_obtention`, `fichier_pdf`) VALUES
(1, 2, 'Devops', '2026-09-27', NULL),
(2, 16, 'Devops', '2026-10-02', NULL),
(3, 2, 'Formation web', '2026-10-04', NULL);

-- --------------------------------------------------------

--
-- Structure de la table `evaluation`
--

CREATE TABLE `evaluation` (
  `id_evaluation` int(11) NOT NULL,
  `titre` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(5000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_formation` int(11) DEFAULT NULL,
  `duree_minutes` int(11) DEFAULT NULL,
  `note_min_reussite` int(11) NOT NULL,
  `statut` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_by` int(11) DEFAULT NULL,
  `date_creation` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `evaluation`
--

INSERT INTO `evaluation` (`id_evaluation`, `titre`, `description`, `id_formation`, `duree_minutes`, `note_min_reussite`, `statut`, `created_by`, `date_creation`) VALUES
(6, 'Cyber Sécurité', 'Attaques et défenses', 3, 15, 10, 'publie', NULL, '2026-09-27 22:42:22'),
(7, 'web', 'F § B', 2, 15, 10, 'publie', NULL, '2026-10-01 20:40:44'),
(8, 'Mobile', 'wwwopp', 3, 15, 10, 'publie', NULL, '2026-10-01 20:50:53');

-- --------------------------------------------------------

--
-- Structure de la table `formation`
--

CREATE TABLE `formation` (
  `id_formation` int(11) NOT NULL,
  `titre` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `type` enum('Interne','Externe') NOT NULL DEFAULT 'Interne',
  `duree` int(11) NOT NULL DEFAULT 0,
  `statut` enum('Active','Inactive') NOT NULL DEFAULT 'Inactive',
  `places_totales` int(11) NOT NULL DEFAULT 0,
  `places_prises` int(11) NOT NULL DEFAULT 0,
  `manager_id` int(11) DEFAULT NULL,
  `date_creation` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Déchargement des données de la table `formation`
--

INSERT INTO `formation` (`id_formation`, `titre`, `description`, `type`, `duree`, `statut`, `places_totales`, `places_prises`, `manager_id`, `date_creation`) VALUES
(2, 'Formation web', 'Programmation et développement', 'Interne', 45, 'Inactive', 15, 2, NULL, '2026-08-29 23:20:54'),
(3, 'Devops', 'élevé', 'Interne', 25, 'Active', 8, 2, NULL, '2026-09-02 21:37:08'),
(4, 'Formation', 'facile', 'Externe', 50, 'Active', 25, 0, NULL, '2026-09-02 22:18:23'),
(5, 'Agile', 'scrum scrum', 'Interne', 60, 'Active', 13, 2, NULL, '2026-09-25 22:53:59'),
(6, 'Leader', 'etre leader', 'Externe', 20, 'Active', 15, 1, NULL, '2026-10-01 20:43:54'),
(7, 'Développement Personnel', 'LeaderShip', 'Interne', 15, 'Active', 12, 1, NULL, '2026-10-12 22:51:33');

-- --------------------------------------------------------

--
-- Structure de la table `inscription_formation`
--

CREATE TABLE `inscription_formation` (
  `id_inscription` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `id_formation` int(11) NOT NULL,
  `date_inscription` datetime DEFAULT current_timestamp(),
  `statut` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT 'en_cours',
  `progression` int(11) DEFAULT 0,
  `disponibilite` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_debut_souhaitee` date DEFAULT NULL,
  `motivation` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `inscription_formation`
--

INSERT INTO `inscription_formation` (`id_inscription`, `user_id`, `id_formation`, `date_inscription`, `statut`, `progression`, `disponibilite`, `date_debut_souhaitee`, `motivation`) VALUES
(1, 2, 2, '2026-09-08 22:28:11', 'en_cours', 0, NULL, NULL, NULL),
(2, 2, 3, '2026-09-11 22:03:15', 'en_cours', 0, 'temps_plein', '2026-09-05', 'commentaire'),
(3, 2, 4, '2026-09-11 22:11:29', 'refusee', 0, 'temps_partiel', '2026-09-03', 'okkk'),
(4, 2, 5, '2026-09-25 22:55:21', 'en_cours', 0, 'temps_partiel', '2026-09-26', 'azerty'),
(5, 2, 6, '2026-10-01 20:45:20', 'en_cours', 0, 'temps_partiel', '2026-10-03', 'wow'),
(6, 16, 5, '2026-10-02 22:40:12', 'en_cours', 0, 'temps_plein', '2026-10-02', 'comme c\'est bon'),
(7, 16, 2, '2026-10-02 22:42:09', 'en_cours', 0, 'temps_partiel', '2026-10-04', 'hmmgmgm'),
(8, 16, 3, '2026-10-02 22:42:30', 'en_cours', 0, 'temps_plein', '2026-10-03', 'oknn,,;'),
(9, 2, 7, '2026-10-12 22:52:12', 'en_cours', 0, 'temps_partiel', '2026-10-22', NULL);

-- --------------------------------------------------------

--
-- Structure de la table `notification`
--

CREATE TABLE `notification` (
  `id_notification` int(11) NOT NULL,
  `destinataire_role` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `destinataire_user_id` int(11) DEFAULT NULL,
  `message` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lien` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `lu` int(11) NOT NULL DEFAULT 0,
  `date_creation` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `notification`
--

INSERT INTO `notification` (`id_notification`, `destinataire_role`, `destinataire_user_id`, `message`, `lien`, `lu`, `date_creation`) VALUES
(1, NULL, 2, 'Évaluation « Cyber Sécurité » non validée (8/20). Vous pouvez la repasser.', '/evaluations', 1, '2026-10-11 14:59:09'),
(2, 'rh', NULL, 'Lilie n\'a pas validé l\'évaluation « Cyber Sécurité » (8/20).', NULL, 1, '2026-10-11 14:59:09'),
(3, NULL, 2, 'Évaluation « web » réussie avec 14/20.', '/evaluations', 1, '2026-10-11 15:01:02'),
(4, 'rh', NULL, 'Lilie a réussi l\'évaluation « web » (14/20).', NULL, 1, '2026-10-11 15:01:02'),
(5, 'rh', NULL, 'Lilie a demandé une inscription à la formation « Développement Personnel »', '/hr/assignments', 0, '2026-10-12 22:52:12'),
(6, NULL, 2, 'Votre inscription à la formation « Développement Personnel » a été validée.', '/demandes-inscription', 0, '2026-10-12 22:52:47');

-- --------------------------------------------------------

--
-- Structure de la table `option_question`
--

CREATE TABLE `option_question` (
  `id_option` int(11) NOT NULL,
  `id_question` int(11) NOT NULL,
  `texte_option` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `est_correcte` int(11) NOT NULL,
  `ordre` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `option_question`
--

INSERT INTO `option_question` (`id_option`, `id_question`, `texte_option`, `est_correcte`, `ordre`) VALUES
(378, 98, 'Un faux message ou faux site pour voler des informations', 1, 1),
(379, 98, 'Un logiciel antivirus', 0, 2),
(380, 98, 'Un type de pare-feu', 0, 3),
(381, 98, 'Une sauvegarde de données', 0, 4),
(382, 99, 'Filtrer le trafic réseau entrant et sortant selon des règles', 1, 1),
(383, 99, 'Supprimer les virus existants', 0, 2),
(384, 99, 'Accélérer la connexion Internet', 0, 3),
(385, 99, 'Chiffrer le disque dur', 0, 4),
(386, 100, 'Son prénom', 0, 1),
(387, 100, 'Sa date de naissance', 0, 2),
(388, 100, 'Un mot de passe long mêlant lettres, chiffres et symboles', 1, 3),
(389, 100, '123456', 0, 4),
(390, 101, 'Il met à jour le système', 0, 1),
(391, 101, 'Il chiffre les fichiers de la victime et demande une rançon', 1, 2),
(392, 101, 'Il accélère l\'ordinateur', 0, 3),
(393, 101, 'Il sauvegarde les fichiers', 0, 4),
(394, 102, 'Utiliser deux mots de passe identiques', 0, 1),
(395, 102, 'Vérifier l\'identité avec deux éléments de preuve différents', 1, 2),
(396, 102, 'Se connecter deux fois de suite', 0, 3),
(397, 102, 'Installer deux antivirus', 0, 4),
(398, 103, 'FTP', 0, 1),
(399, 103, 'HTTPS', 1, 2),
(400, 103, 'SMTP', 0, 3),
(401, 103, 'HTTP', 0, 4),
(402, 104, 'Saturer un service pour le rendre indisponible', 1, 1),
(403, 104, 'Installer un logiciel espion', 0, 2),
(404, 104, 'Modifier une page web', 0, 3),
(405, 104, 'Voler un mot de passe', 0, 4),
(406, 105, 'Le principe de traçabilité', 0, 1),
(407, 105, 'Le principe de compilation', 0, 2),
(408, 105, 'Le principe du moindre privilège', 1, 3),
(409, 105, 'Le principe de redondance', 0, 4),
(410, 106, 'Qu\'elle soit sauvegardée', 0, 1),
(411, 106, 'Que seules les personnes autorisées y accèdent', 1, 2),
(412, 106, 'Que le service soit toujours disponible', 0, 3),
(413, 106, 'Qu\'elle ne soit jamais modifiée', 0, 4),
(414, 107, 'Faire des sauvegardes régulières stockées séparément', 1, 1),
(415, 107, 'Garder un seul exemplaire des fichiers', 0, 2),
(416, 107, 'Partager son mot de passe', 0, 3),
(417, 107, 'Désactiver l\'antivirus', 0, 4),
(418, 108, 'Programmer le serveur', 0, 1),
(419, 108, 'Structurer le contenu d\'une page web', 1, 2),
(420, 108, 'Gérer une base de données', 0, 3),
(421, 108, 'Mettre en forme les couleurs uniquement', 0, 4),
(422, 109, 'Stocker les données', 0, 1),
(423, 109, 'Sécuriser le serveur', 0, 2),
(424, 109, 'Mettre en forme et styliser les pages web', 1, 3),
(425, 109, 'Envoyer des e-mails', 0, 4),
(426, 110, 'Installer le serveur', 0, 1),
(427, 110, 'Définir la structure des titres', 0, 2),
(428, 110, 'Ajouter de l\'interactivité dans le navigateur', 1, 3),
(429, 110, 'Créer la base de données', 0, 4),
(430, 111, 'HyperText Transfer Protocol', 1, 1),
(431, 111, 'High Transfer Text Protocol', 0, 2),
(432, 111, 'Hyper Terminal Transport Program', 0, 3),
(433, 111, 'Home Tool Transfer Process', 0, 4),
(434, 112, 'Requête réussie', 0, 1),
(435, 112, 'Erreur interne du serveur', 0, 2),
(436, 112, 'Accès interdit', 0, 3),
(437, 112, 'Ressource introuvable', 1, 4),
(438, 113, 'GET', 0, 1),
(439, 113, 'POST', 1, 2),
(440, 113, 'HEAD', 0, 3),
(441, 113, 'DELETE', 0, 4),
(442, 114, 'Compresser les images uniquement', 0, 1),
(443, 114, 'Adapter l\'affichage à toutes les tailles d\'écran', 1, 2),
(444, 114, 'Chiffrer les pages', 0, 3),
(445, 114, 'Accélérer le serveur', 0, 4),
(446, 115, 'JSON', 1, 1),
(447, 115, 'MP3', 0, 2),
(448, 115, 'EXE', 0, 3),
(449, 115, 'PSD', 0, 4),
(450, 116, '<a>', 1, 1),
(451, 116, '<img>', 0, 2),
(452, 116, '<link>', 0, 3),
(453, 116, '<p>', 0, 4),
(454, 117, 'Gérer le réseau de l\'entreprise', 0, 1),
(455, 117, 'Concevoir une base de données', 0, 2),
(456, 117, 'Compiler des programmes en C', 0, 3),
(457, 117, 'Construire des interfaces utilisateur à base de composants', 1, 4),
(458, 118, 'Swift', 0, 1),
(459, 118, 'Kotlin', 1, 2),
(460, 118, 'PHP', 0, 3),
(461, 118, 'COBOL', 0, 4),
(462, 119, 'Swift', 1, 1),
(463, 119, 'Perl', 0, 2),
(464, 119, 'Ruby', 0, 3),
(465, 119, 'Kotlin', 0, 4),
(466, 120, 'Go', 0, 1),
(467, 120, 'C#', 0, 2),
(468, 120, 'Dart', 1, 3),
(469, 120, 'Java', 0, 4),
(470, 121, 'Créer uniquement des sites web', 0, 1),
(471, 121, 'Créer des applications mobiles multiplateformes avec JavaScript', 1, 2),
(472, 121, 'Administrer un serveur', 0, 3),
(473, 121, 'Concevoir des bases de données', 0, 4),
(474, 122, 'Le format d\'une image iOS', 0, 1),
(475, 122, 'Le format d\'installation d\'une application Android', 1, 2),
(476, 122, 'Un fichier de base de données', 0, 3),
(477, 122, 'Un document texte', 0, 4),
(478, 123, 'Une application développée spécifiquement pour un système (Android ou iOS)', 1, 1),
(479, 123, 'Une application ouverte dans le navigateur', 0, 2),
(480, 123, 'Une simple page HTML', 0, 3),
(481, 123, 'Une application sans interface', 0, 4),
(482, 124, 'Un système d\'exploitation mobile', 0, 1),
(483, 124, 'Une application web installable offrant une expérience proche d\'une application', 1, 2),
(484, 124, 'Un langage de programmation', 0, 3),
(485, 124, 'Un type de base de données', 0, 4),
(486, 125, 'Autoriser l\'accès à des fonctions ou données (caméra, localisation...)', 1, 1),
(487, 125, 'Réduire la taille de l\'application', 0, 2),
(488, 125, 'Accélérer l\'application', 0, 3),
(489, 125, 'Changer le fond d\'écran', 0, 4),
(490, 126, 'Windows Update', 0, 1),
(491, 126, 'GitHub Gists', 0, 2),
(492, 126, 'Apple App Store', 0, 3),
(493, 126, 'Google Play Store', 1, 4),
(494, 127, 'L\'application n\'a pas besoin de réseau', 0, 1),
(495, 127, 'Une même base de code fonctionne sur plusieurs systèmes', 1, 2),
(496, 127, 'L\'application ne fonctionne que sur Android', 0, 3),
(497, 127, 'L\'application est gratuite', 0, 4);

-- --------------------------------------------------------

--
-- Structure de la table `question_evaluation`
--

CREATE TABLE `question_evaluation` (
  `id_question` int(11) NOT NULL,
  `id_evaluation` int(11) NOT NULL,
  `enonce` varchar(2000) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type_question` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `points` int(11) NOT NULL,
  `ordre` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `question_evaluation`
--

INSERT INTO `question_evaluation` (`id_question`, `id_evaluation`, `enonce`, `type_question`, `points`, `ordre`) VALUES
(98, 6, 'Que désigne le « phishing » ?', 'choix_unique', 1, 1),
(99, 6, 'Quel est le rôle d\'un pare-feu (firewall) ?', 'choix_unique', 1, 2),
(100, 6, 'Quel mot de passe est le plus robuste ?', 'choix_unique', 1, 3),
(101, 6, 'Que fait un ransomware ?', 'choix_unique', 1, 4),
(102, 6, 'Que signifie l\'authentification à deux facteurs (2FA) ?', 'choix_unique', 1, 5),
(103, 6, 'Quel protocole sécurise la navigation web ?', 'choix_unique', 1, 6),
(104, 6, 'Qu\'est-ce qu\'une attaque par déni de service (DoS) ?', 'choix_unique', 1, 7),
(105, 6, 'Quel principe consiste à donner à chaque utilisateur uniquement les droits nécessaires ?', 'choix_unique', 1, 8),
(106, 6, 'Que garantit la confidentialité de l\'information ?', 'choix_unique', 1, 9),
(107, 6, 'Quelle bonne pratique protège contre la perte de données ?', 'choix_unique', 1, 10),
(108, 7, 'À quoi sert le langage HTML ?', 'choix_unique', 1, 1),
(109, 7, 'À quoi sert le CSS ?', 'choix_unique', 1, 2),
(110, 7, 'À quoi sert JavaScript dans une page web ?', 'choix_unique', 1, 3),
(111, 7, 'Que signifie HTTP ?', 'choix_unique', 1, 4),
(112, 7, 'Que signifie le code HTTP 404 ?', 'choix_unique', 1, 5),
(113, 7, 'Quelle méthode HTTP est utilisée pour créer une ressource dans une API REST ?', 'choix_unique', 1, 6),
(114, 7, 'Que signifie « responsive design » ?', 'choix_unique', 1, 7),
(115, 7, 'Quel format est le plus courant pour échanger des données avec une API REST ?', 'choix_unique', 1, 8),
(116, 7, 'Quelle balise HTML crée un lien hypertexte ?', 'choix_unique', 1, 9),
(117, 7, 'À quoi sert un framework comme React ?', 'choix_unique', 1, 10),
(118, 8, 'Quel langage est aujourd\'hui recommandé pour développer des applications Android natives ?', 'choix_unique', 1, 1),
(119, 8, 'Quel langage est utilisé pour développer des applications iOS natives ?', 'choix_unique', 1, 2),
(120, 8, 'Quel langage utilise le framework Flutter ?', 'choix_unique', 1, 3),
(121, 8, 'Que permet React Native ?', 'choix_unique', 1, 4),
(122, 8, 'Qu\'est-ce qu\'un fichier APK ?', 'choix_unique', 1, 5),
(123, 8, 'Qu\'est-ce qu\'une application native ?', 'choix_unique', 1, 6),
(124, 8, 'Qu\'est-ce qu\'une PWA ?', 'choix_unique', 1, 7),
(125, 8, 'À quoi servent les permissions d\'une application mobile ?', 'choix_unique', 1, 8),
(126, 8, 'Quelle boutique distribue officiellement les applications Android ?', 'choix_unique', 1, 9),
(127, 8, 'Que signifie « multiplateforme » ?', 'choix_unique', 1, 10);

-- --------------------------------------------------------

--
-- Structure de la table `quizzes`
--

CREATE TABLE `quizzes` (
  `id` int(11) NOT NULL,
  `titre` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contenu_source` varchar(5000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `questions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`questions`)),
  `date_creation` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `reponse_apprenant`
--

CREATE TABLE `reponse_apprenant` (
  `id_reponse` int(11) NOT NULL,
  `id_resultat` int(11) NOT NULL,
  `id_question` int(11) NOT NULL,
  `id_option` int(11) NOT NULL,
  `est_correcte` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `reponse_apprenant`
--

INSERT INTO `reponse_apprenant` (`id_reponse`, `id_resultat`, `id_question`, `id_option`, `est_correcte`) VALUES
(17, 20, 98, 380, 0),
(18, 20, 99, 385, 0),
(19, 20, 100, 388, 1),
(20, 20, 101, 391, 1),
(21, 20, 102, 395, 1),
(22, 20, 103, 401, 0),
(23, 20, 104, 405, 0),
(24, 20, 105, 407, 0),
(25, 20, 106, 411, 1),
(26, 20, 107, 417, 0),
(27, 21, 108, 419, 1),
(28, 21, 109, 424, 1),
(29, 21, 110, 428, 1),
(30, 21, 111, 430, 1),
(31, 21, 112, 435, 0),
(32, 21, 113, 441, 0),
(33, 21, 114, 443, 1),
(34, 21, 115, 446, 1),
(35, 21, 116, 452, 0),
(36, 21, 117, 457, 1);

-- --------------------------------------------------------

--
-- Structure de la table `resultat_evaluation`
--

CREATE TABLE `resultat_evaluation` (
  `id_resultat` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `id_evaluation` int(11) NOT NULL,
  `note` int(11) NOT NULL DEFAULT 0,
  `reussite` tinyint(1) NOT NULL DEFAULT 0,
  `date_passage` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `resultat_evaluation`
--

INSERT INTO `resultat_evaluation` (`id_resultat`, `user_id`, `id_evaluation`, `note`, `reussite`, `date_passage`) VALUES
(8, 2, 6, 67, 1, '2026-09-27 22:42:50'),
(9, 2, 7, 50, 0, '2026-10-01 20:46:14'),
(10, 2, 8, 50, 1, '2026-10-01 20:52:22'),
(11, 16, 6, 67, 1, '2026-10-02 22:44:05'),
(13, 16, 8, 50, 1, '2026-10-02 22:44:26'),
(15, 2, 8, 10, 1, '2026-10-03 22:54:37'),
(16, 2, 7, 10, 1, '2026-10-04 12:18:53'),
(20, 2, 6, 8, 0, '2026-10-11 14:59:09'),
(21, 2, 7, 14, 1, '2026-10-11 15:01:01');

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `nom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `hashed_password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `role` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'apprenant'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `nom`, `email`, `hashed_password`, `role`) VALUES
(2, 'Lilie', 'lydialysiane0@gmail.com', '$2b$12$/anFjZyuueQXdXZMcoeB/uMcH5CT9hccy.NdA/TSJQ/mXc8NPmP32', 'apprenant'),
(12, 'Didie', 'dianeana@gmail.com', '$2b$12$vozRxmkH.ysv0k.RccRjpeyORvhKvQQ.yU/wKfty.o7VNyPSbBJ4y', 'rh'),
(15, 'RL', 'rasoafiavylydia@gmail.com', '$2b$12$D7eV4yAPF/D/skjfkxFDxOxKJQW7Qcxh1YYtfdxt6J7x4.HRj5Z2W', 'admin'),
(16, 'Lysiane', 'rasoalydia@gmail.com', '$2b$12$MMB7HL3C3fGl1fYOJm6sy.GY9wf58psygfOWslMnowmxGHgOQ3QgO', 'apprenant');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `certifications`
--
ALTER TABLE `certifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Index pour la table `evaluation`
--
ALTER TABLE `evaluation`
  ADD PRIMARY KEY (`id_evaluation`),
  ADD KEY `id_formation` (`id_formation`),
  ADD KEY `ix_evaluation_id_evaluation` (`id_evaluation`);

--
-- Index pour la table `formation`
--
ALTER TABLE `formation`
  ADD PRIMARY KEY (`id_formation`),
  ADD KEY `fk_formation_manager` (`manager_id`);

--
-- Index pour la table `inscription_formation`
--
ALTER TABLE `inscription_formation`
  ADD PRIMARY KEY (`id_inscription`),
  ADD UNIQUE KEY `unique_inscription` (`user_id`,`id_formation`),
  ADD KEY `id_formation` (`id_formation`);

--
-- Index pour la table `notification`
--
ALTER TABLE `notification`
  ADD PRIMARY KEY (`id_notification`),
  ADD KEY `destinataire_user_id` (`destinataire_user_id`);

--
-- Index pour la table `option_question`
--
ALTER TABLE `option_question`
  ADD PRIMARY KEY (`id_option`),
  ADD KEY `id_question` (`id_question`),
  ADD KEY `ix_option_question_id_option` (`id_option`);

--
-- Index pour la table `question_evaluation`
--
ALTER TABLE `question_evaluation`
  ADD PRIMARY KEY (`id_question`),
  ADD KEY `id_evaluation` (`id_evaluation`),
  ADD KEY `ix_question_evaluation_id_question` (`id_question`);

--
-- Index pour la table `quizzes`
--
ALTER TABLE `quizzes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `ix_quizzes_id` (`id`);

--
-- Index pour la table `reponse_apprenant`
--
ALTER TABLE `reponse_apprenant`
  ADD PRIMARY KEY (`id_reponse`),
  ADD KEY `id_resultat` (`id_resultat`),
  ADD KEY `id_question` (`id_question`),
  ADD KEY `id_option` (`id_option`);

--
-- Index pour la table `resultat_evaluation`
--
ALTER TABLE `resultat_evaluation`
  ADD PRIMARY KEY (`id_resultat`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `id_evaluation` (`id_evaluation`);

--
-- Index pour la table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `ix_users_email` (`email`),
  ADD KEY `ix_users_id` (`id`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `certifications`
--
ALTER TABLE `certifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT pour la table `evaluation`
--
ALTER TABLE `evaluation`
  MODIFY `id_evaluation` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT pour la table `formation`
--
ALTER TABLE `formation`
  MODIFY `id_formation` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT pour la table `inscription_formation`
--
ALTER TABLE `inscription_formation`
  MODIFY `id_inscription` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT pour la table `notification`
--
ALTER TABLE `notification`
  MODIFY `id_notification` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `option_question`
--
ALTER TABLE `option_question`
  MODIFY `id_option` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=498;

--
-- AUTO_INCREMENT pour la table `question_evaluation`
--
ALTER TABLE `question_evaluation`
  MODIFY `id_question` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=128;

--
-- AUTO_INCREMENT pour la table `quizzes`
--
ALTER TABLE `quizzes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `reponse_apprenant`
--
ALTER TABLE `reponse_apprenant`
  MODIFY `id_reponse` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT pour la table `resultat_evaluation`
--
ALTER TABLE `resultat_evaluation`
  MODIFY `id_resultat` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT pour la table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `certifications`
--
ALTER TABLE `certifications`
  ADD CONSTRAINT `certifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `evaluation`
--
ALTER TABLE `evaluation`
  ADD CONSTRAINT `evaluation_ibfk_1` FOREIGN KEY (`id_formation`) REFERENCES `formation` (`id_formation`);

--
-- Contraintes pour la table `formation`
--
ALTER TABLE `formation`
  ADD CONSTRAINT `fk_formation_manager` FOREIGN KEY (`manager_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Contraintes pour la table `inscription_formation`
--
ALTER TABLE `inscription_formation`
  ADD CONSTRAINT `inscription_formation_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `inscription_formation_ibfk_2` FOREIGN KEY (`id_formation`) REFERENCES `formation` (`id_formation`);

--
-- Contraintes pour la table `notification`
--
ALTER TABLE `notification`
  ADD CONSTRAINT `notification_ibfk_1` FOREIGN KEY (`destinataire_user_id`) REFERENCES `users` (`id`);

--
-- Contraintes pour la table `option_question`
--
ALTER TABLE `option_question`
  ADD CONSTRAINT `option_question_ibfk_1` FOREIGN KEY (`id_question`) REFERENCES `question_evaluation` (`id_question`);

--
-- Contraintes pour la table `question_evaluation`
--
ALTER TABLE `question_evaluation`
  ADD CONSTRAINT `question_evaluation_ibfk_1` FOREIGN KEY (`id_evaluation`) REFERENCES `evaluation` (`id_evaluation`);

--
-- Contraintes pour la table `reponse_apprenant`
--
ALTER TABLE `reponse_apprenant`
  ADD CONSTRAINT `reponse_apprenant_ibfk_1` FOREIGN KEY (`id_resultat`) REFERENCES `resultat_evaluation` (`id_resultat`),
  ADD CONSTRAINT `reponse_apprenant_ibfk_2` FOREIGN KEY (`id_question`) REFERENCES `question_evaluation` (`id_question`),
  ADD CONSTRAINT `reponse_apprenant_ibfk_3` FOREIGN KEY (`id_option`) REFERENCES `option_question` (`id_option`);

--
-- Contraintes pour la table `resultat_evaluation`
--
ALTER TABLE `resultat_evaluation`
  ADD CONSTRAINT `resultat_evaluation_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `resultat_evaluation_ibfk_2` FOREIGN KEY (`id_evaluation`) REFERENCES `evaluation` (`id_evaluation`);
--
-- Base de données : `phpmyadmin`
--
CREATE DATABASE IF NOT EXISTS `phpmyadmin` DEFAULT CHARACTER SET utf8 COLLATE utf8_bin;
USE `phpmyadmin`;

-- --------------------------------------------------------

--
-- Structure de la table `pma__bookmark`
--

CREATE TABLE `pma__bookmark` (
  `id` int(10) UNSIGNED NOT NULL,
  `dbase` varchar(255) COLLATE utf8_bin NOT NULL DEFAULT '',
  `user` varchar(255) COLLATE utf8_bin NOT NULL DEFAULT '',
  `label` varchar(255) CHARACTER SET utf8 NOT NULL DEFAULT '',
  `query` text COLLATE utf8_bin NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Bookmarks';

-- --------------------------------------------------------

--
-- Structure de la table `pma__central_columns`
--

CREATE TABLE `pma__central_columns` (
  `db_name` varchar(64) COLLATE utf8_bin NOT NULL,
  `col_name` varchar(64) COLLATE utf8_bin NOT NULL,
  `col_type` varchar(64) COLLATE utf8_bin NOT NULL,
  `col_length` text COLLATE utf8_bin DEFAULT NULL,
  `col_collation` varchar(64) COLLATE utf8_bin NOT NULL,
  `col_isNull` tinyint(1) NOT NULL,
  `col_extra` varchar(255) COLLATE utf8_bin DEFAULT '',
  `col_default` text COLLATE utf8_bin DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Central list of columns';

-- --------------------------------------------------------

--
-- Structure de la table `pma__column_info`
--

CREATE TABLE `pma__column_info` (
  `id` int(5) UNSIGNED NOT NULL,
  `db_name` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `table_name` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `column_name` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `comment` varchar(255) CHARACTER SET utf8 NOT NULL DEFAULT '',
  `mimetype` varchar(255) CHARACTER SET utf8 NOT NULL DEFAULT '',
  `transformation` varchar(255) COLLATE utf8_bin NOT NULL DEFAULT '',
  `transformation_options` varchar(255) COLLATE utf8_bin NOT NULL DEFAULT '',
  `input_transformation` varchar(255) COLLATE utf8_bin NOT NULL DEFAULT '',
  `input_transformation_options` varchar(255) COLLATE utf8_bin NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Column information for phpMyAdmin';

-- --------------------------------------------------------

--
-- Structure de la table `pma__designer_settings`
--

CREATE TABLE `pma__designer_settings` (
  `username` varchar(64) COLLATE utf8_bin NOT NULL,
  `settings_data` text COLLATE utf8_bin NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Settings related to Designer';

-- --------------------------------------------------------

--
-- Structure de la table `pma__export_templates`
--

CREATE TABLE `pma__export_templates` (
  `id` int(5) UNSIGNED NOT NULL,
  `username` varchar(64) COLLATE utf8_bin NOT NULL,
  `export_type` varchar(10) COLLATE utf8_bin NOT NULL,
  `template_name` varchar(64) COLLATE utf8_bin NOT NULL,
  `template_data` text COLLATE utf8_bin NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Saved export templates';

-- --------------------------------------------------------

--
-- Structure de la table `pma__favorite`
--

CREATE TABLE `pma__favorite` (
  `username` varchar(64) COLLATE utf8_bin NOT NULL,
  `tables` text COLLATE utf8_bin NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Favorite tables';

-- --------------------------------------------------------

--
-- Structure de la table `pma__history`
--

CREATE TABLE `pma__history` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `username` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `db` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `table` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `timevalue` timestamp NOT NULL DEFAULT current_timestamp(),
  `sqlquery` text COLLATE utf8_bin NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='SQL history for phpMyAdmin';

-- --------------------------------------------------------

--
-- Structure de la table `pma__navigationhiding`
--

CREATE TABLE `pma__navigationhiding` (
  `username` varchar(64) COLLATE utf8_bin NOT NULL,
  `item_name` varchar(64) COLLATE utf8_bin NOT NULL,
  `item_type` varchar(64) COLLATE utf8_bin NOT NULL,
  `db_name` varchar(64) COLLATE utf8_bin NOT NULL,
  `table_name` varchar(64) COLLATE utf8_bin NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Hidden items of navigation tree';

-- --------------------------------------------------------

--
-- Structure de la table `pma__pdf_pages`
--

CREATE TABLE `pma__pdf_pages` (
  `db_name` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `page_nr` int(10) UNSIGNED NOT NULL,
  `page_descr` varchar(50) CHARACTER SET utf8 NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='PDF relation pages for phpMyAdmin';

-- --------------------------------------------------------

--
-- Structure de la table `pma__recent`
--

CREATE TABLE `pma__recent` (
  `username` varchar(64) COLLATE utf8_bin NOT NULL,
  `tables` text COLLATE utf8_bin NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Recently accessed tables';

--
-- Déchargement des données de la table `pma__recent`
--

INSERT INTO `pma__recent` (`username`, `tables`) VALUES
('root', '[{\"db\":\"toliara\",\"table\":\"utilisateurs\"},{\"db\":\"toliara\",\"table\":\"gains\"},{\"db\":\"toliara\",\"table\":\"budgets\"},{\"db\":\"toliara\",\"table\":\"transactions\"},{\"db\":\"toliara\",\"table\":\"users\"},{\"db\":\"toliara\",\"table\":\"paiements\"},{\"db\":\"toliara\",\"table\":\"login\"},{\"db\":\"banque\",\"table\":\"clientbancaire\"}]');

-- --------------------------------------------------------

--
-- Structure de la table `pma__relation`
--

CREATE TABLE `pma__relation` (
  `master_db` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `master_table` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `master_field` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `foreign_db` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `foreign_table` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `foreign_field` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Relation table';

-- --------------------------------------------------------

--
-- Structure de la table `pma__savedsearches`
--

CREATE TABLE `pma__savedsearches` (
  `id` int(5) UNSIGNED NOT NULL,
  `username` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `db_name` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `search_name` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `search_data` text COLLATE utf8_bin NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Saved searches';

-- --------------------------------------------------------

--
-- Structure de la table `pma__table_coords`
--

CREATE TABLE `pma__table_coords` (
  `db_name` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `table_name` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `pdf_page_number` int(11) NOT NULL DEFAULT 0,
  `x` float UNSIGNED NOT NULL DEFAULT 0,
  `y` float UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Table coordinates for phpMyAdmin PDF output';

-- --------------------------------------------------------

--
-- Structure de la table `pma__table_info`
--

CREATE TABLE `pma__table_info` (
  `db_name` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `table_name` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT '',
  `display_field` varchar(64) COLLATE utf8_bin NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Table information for phpMyAdmin';

-- --------------------------------------------------------

--
-- Structure de la table `pma__table_uiprefs`
--

CREATE TABLE `pma__table_uiprefs` (
  `username` varchar(64) COLLATE utf8_bin NOT NULL,
  `db_name` varchar(64) COLLATE utf8_bin NOT NULL,
  `table_name` varchar(64) COLLATE utf8_bin NOT NULL,
  `prefs` text COLLATE utf8_bin NOT NULL,
  `last_update` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Tables'' UI preferences';

-- --------------------------------------------------------

--
-- Structure de la table `pma__tracking`
--

CREATE TABLE `pma__tracking` (
  `db_name` varchar(64) COLLATE utf8_bin NOT NULL,
  `table_name` varchar(64) COLLATE utf8_bin NOT NULL,
  `version` int(10) UNSIGNED NOT NULL,
  `date_created` datetime NOT NULL,
  `date_updated` datetime NOT NULL,
  `schema_snapshot` text COLLATE utf8_bin NOT NULL,
  `schema_sql` text COLLATE utf8_bin DEFAULT NULL,
  `data_sql` longtext COLLATE utf8_bin DEFAULT NULL,
  `tracking` set('UPDATE','REPLACE','INSERT','DELETE','TRUNCATE','CREATE DATABASE','ALTER DATABASE','DROP DATABASE','CREATE TABLE','ALTER TABLE','RENAME TABLE','DROP TABLE','CREATE INDEX','DROP INDEX','CREATE VIEW','ALTER VIEW','DROP VIEW') COLLATE utf8_bin DEFAULT NULL,
  `tracking_active` int(1) UNSIGNED NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Database changes tracking for phpMyAdmin';

-- --------------------------------------------------------

--
-- Structure de la table `pma__userconfig`
--

CREATE TABLE `pma__userconfig` (
  `username` varchar(64) COLLATE utf8_bin NOT NULL,
  `timevalue` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `config_data` text COLLATE utf8_bin NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='User preferences storage for phpMyAdmin';

--
-- Déchargement des données de la table `pma__userconfig`
--

INSERT INTO `pma__userconfig` (`username`, `timevalue`, `config_data`) VALUES
('root', '2025-09-19 18:08:46', '{\"Console\\/Mode\":\"collapse\",\"lang\":\"fr\"}');

-- --------------------------------------------------------

--
-- Structure de la table `pma__usergroups`
--

CREATE TABLE `pma__usergroups` (
  `usergroup` varchar(64) COLLATE utf8_bin NOT NULL,
  `tab` varchar(64) COLLATE utf8_bin NOT NULL,
  `allowed` enum('Y','N') COLLATE utf8_bin NOT NULL DEFAULT 'N'
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='User groups with configured menu items';

-- --------------------------------------------------------

--
-- Structure de la table `pma__users`
--

CREATE TABLE `pma__users` (
  `username` varchar(64) COLLATE utf8_bin NOT NULL,
  `usergroup` varchar(64) COLLATE utf8_bin NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Users and their assignments to user groups';

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `pma__bookmark`
--
ALTER TABLE `pma__bookmark`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `pma__central_columns`
--
ALTER TABLE `pma__central_columns`
  ADD PRIMARY KEY (`db_name`,`col_name`);

--
-- Index pour la table `pma__column_info`
--
ALTER TABLE `pma__column_info`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `db_name` (`db_name`,`table_name`,`column_name`);

--
-- Index pour la table `pma__designer_settings`
--
ALTER TABLE `pma__designer_settings`
  ADD PRIMARY KEY (`username`);

--
-- Index pour la table `pma__export_templates`
--
ALTER TABLE `pma__export_templates`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `u_user_type_template` (`username`,`export_type`,`template_name`);

--
-- Index pour la table `pma__favorite`
--
ALTER TABLE `pma__favorite`
  ADD PRIMARY KEY (`username`);

--
-- Index pour la table `pma__history`
--
ALTER TABLE `pma__history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `username` (`username`,`db`,`table`,`timevalue`);

--
-- Index pour la table `pma__navigationhiding`
--
ALTER TABLE `pma__navigationhiding`
  ADD PRIMARY KEY (`username`,`item_name`,`item_type`,`db_name`,`table_name`);

--
-- Index pour la table `pma__pdf_pages`
--
ALTER TABLE `pma__pdf_pages`
  ADD PRIMARY KEY (`page_nr`),
  ADD KEY `db_name` (`db_name`);

--
-- Index pour la table `pma__recent`
--
ALTER TABLE `pma__recent`
  ADD PRIMARY KEY (`username`);

--
-- Index pour la table `pma__relation`
--
ALTER TABLE `pma__relation`
  ADD PRIMARY KEY (`master_db`,`master_table`,`master_field`),
  ADD KEY `foreign_field` (`foreign_db`,`foreign_table`);

--
-- Index pour la table `pma__savedsearches`
--
ALTER TABLE `pma__savedsearches`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `u_savedsearches_username_dbname` (`username`,`db_name`,`search_name`);

--
-- Index pour la table `pma__table_coords`
--
ALTER TABLE `pma__table_coords`
  ADD PRIMARY KEY (`db_name`,`table_name`,`pdf_page_number`);

--
-- Index pour la table `pma__table_info`
--
ALTER TABLE `pma__table_info`
  ADD PRIMARY KEY (`db_name`,`table_name`);

--
-- Index pour la table `pma__table_uiprefs`
--
ALTER TABLE `pma__table_uiprefs`
  ADD PRIMARY KEY (`username`,`db_name`,`table_name`);

--
-- Index pour la table `pma__tracking`
--
ALTER TABLE `pma__tracking`
  ADD PRIMARY KEY (`db_name`,`table_name`,`version`);

--
-- Index pour la table `pma__userconfig`
--
ALTER TABLE `pma__userconfig`
  ADD PRIMARY KEY (`username`);

--
-- Index pour la table `pma__usergroups`
--
ALTER TABLE `pma__usergroups`
  ADD PRIMARY KEY (`usergroup`,`tab`,`allowed`);

--
-- Index pour la table `pma__users`
--
ALTER TABLE `pma__users`
  ADD PRIMARY KEY (`username`,`usergroup`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `pma__bookmark`
--
ALTER TABLE `pma__bookmark`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `pma__column_info`
--
ALTER TABLE `pma__column_info`
  MODIFY `id` int(5) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `pma__export_templates`
--
ALTER TABLE `pma__export_templates`
  MODIFY `id` int(5) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `pma__history`
--
ALTER TABLE `pma__history`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `pma__pdf_pages`
--
ALTER TABLE `pma__pdf_pages`
  MODIFY `page_nr` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `pma__savedsearches`
--
ALTER TABLE `pma__savedsearches`
  MODIFY `id` int(5) UNSIGNED NOT NULL AUTO_INCREMENT;
--
-- Base de données : `toliara`
--
CREATE DATABASE IF NOT EXISTS `toliara` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `toliara`;

-- --------------------------------------------------------

--
-- Structure de la table `appel`
--

CREATE TABLE `appel` (
  `id_appel` int(11) NOT NULL,
  `type` enum('audio','vidéo') NOT NULL,
  `id_createur` int(11) DEFAULT NULL,
  `date_debut` datetime DEFAULT NULL,
  `date_fin` datetime DEFAULT NULL,
  `duree` int(11) DEFAULT NULL,
  `enregistrement` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Structure de la table `budgets`
--

CREATE TABLE `budgets` (
  `id` int(11) NOT NULL,
  `nom` varchar(255) NOT NULL,
  `type` enum('revenu','depense') NOT NULL,
  `montant` decimal(10,2) NOT NULL,
  `categorie` varchar(100) NOT NULL,
  `date` date NOT NULL,
  `description` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Déchargement des données de la table `budgets`
--

INSERT INTO `budgets` (`id`, `nom`, `type`, `montant`, `categorie`, `date`, `description`) VALUES
(1, 'Salaire', 'revenu', '1500.00', 'Travail', '2025-08-01', 'Salaire du mois d’août'),
(2, 'Loyer', 'depense', '400.00', 'Logement', '2025-08-02', 'Appartement Toliara'),
(3, 'Courses', 'depense', '120.50', 'Alimentation', '2025-08-05', 'Courses de la semaine'),
(4, 'Transport Taxi', 'depense', '30.00', 'Transport', '2025-08-07', 'Déplacements en ville'),
(9, 'kojl', 'revenu', '1200.00', 'klompi', '2025-11-11', 'mplkoijuhn');

-- --------------------------------------------------------

--
-- Structure de la table `cautions`
--

CREATE TABLE `cautions` (
  `id` int(11) NOT NULL,
  `type` enum('individuelle','collective','bancaire') NOT NULL,
  `montant` decimal(12,2) NOT NULL,
  `duree` int(11) NOT NULL,
  `date_debut` date NOT NULL,
  `date_fin` date NOT NULL,
  `etat` enum('active','en_attente','liberee','expiree','suspendue') DEFAULT 'en_attente',
  `validation_partie1` tinyint(1) DEFAULT 0,
  `validation_partie2` tinyint(1) DEFAULT 0,
  `beneficiaire` varchar(255) NOT NULL,
  `depositaire` varchar(255) NOT NULL,
  `motif` text NOT NULL,
  `frais` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Structure de la table `commercants`
--

CREATE TABLE `commercants` (
  `id_commercant` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `nombre_tickets_vendus` int(11) DEFAULT 0,
  `commission` decimal(10,2) DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Déchargement des données de la table `commercants`
--

INSERT INTO `commercants` (`id_commercant`, `nom`, `nombre_tickets_vendus`, `commission`) VALUES
(2, 'mopicom', 124, '1200.00'),
(3, 'comtem', 123, '5000.00'),
(5, 'comco', 120, '500000.00'),
(6, 'nompoly', 12, '780000.00');

-- --------------------------------------------------------

--
-- Structure de la table `conversation`
--

CREATE TABLE `conversation` (
  `id_conversation` int(11) NOT NULL,
  `type` enum('privée','groupe','canal') NOT NULL,
  `nom_conversation` varchar(150) DEFAULT NULL,
  `id_createur` int(11) DEFAULT NULL,
  `date_creation` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Structure de la table `fichier`
--

CREATE TABLE `fichier` (
  `id_fichier` int(11) NOT NULL,
  `nom_fichier` varchar(255) DEFAULT NULL,
  `type_fichier` varchar(50) DEFAULT NULL,
  `taille` float DEFAULT NULL,
  `url_stockage` varchar(255) DEFAULT NULL,
  `id_user` int(11) DEFAULT NULL,
  `id_conversation` int(11) DEFAULT NULL,
  `date_upload` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Structure de la table `gains`
--

CREATE TABLE `gains` (
  `idgain` int(11) NOT NULL,
  `conditions` varchar(255) NOT NULL,
  `montant_de_gain` decimal(15,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Déchargement des données de la table `gains`
--

INSERT INTO `gains` (`idgain`, `conditions`, `montant_de_gain`) VALUES
(1, '4 numeros bonus', '1200.00'),
(2, '3 numeros bonus', '40000.00'),
(3, '05 numeros de bonus', '130000.00'),
(5, '2 numéros de  bonus', '20400.00');

-- --------------------------------------------------------

--
-- Structure de la table `message`
--

CREATE TABLE `message` (
  `id_message` int(11) NOT NULL,
  `id_conversation` int(11) NOT NULL,
  `id_expediteur` int(11) NOT NULL,
  `contenu` text DEFAULT NULL,
  `type` enum('texte','image','audio','vidéo','fichier') DEFAULT 'texte',
  `date_envoi` datetime DEFAULT current_timestamp(),
  `statut` enum('envoyé','reçu','lu') DEFAULT 'envoyé'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Structure de la table `notification`
--

CREATE TABLE `notification` (
  `id_notification` int(11) NOT NULL,
  `id_user` int(11) NOT NULL,
  `type` enum('message','appel','système','alerte') DEFAULT 'message',
  `contenu` text DEFAULT NULL,
  `lu` tinyint(1) DEFAULT 0,
  `date_notification` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Structure de la table `paiements`
--

CREATE TABLE `paiements` (
  `id` int(11) NOT NULL,
  `type` enum('facture','service') NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `currency` varchar(10) DEFAULT 'MGA',
  `facture_type` varchar(50) DEFAULT NULL,
  `reference` varchar(100) DEFAULT NULL,
  `service_type` varchar(50) DEFAULT NULL,
  `is_recurrent` tinyint(1) DEFAULT 0,
  `recurrence_interval` enum('HEBDOMADAIRE','MENSUEL','TRIMESTRIEL','ANNUEL') DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Déchargement des données de la table `paiements`
--

INSERT INTO `paiements` (`id`, `type`, `amount`, `currency`, `facture_type`, `reference`, `service_type`, `is_recurrent`, `recurrence_interval`, `email`, `phone`, `created_at`) VALUES
(13, 'facture', '50000.00', 'MGA', 'JIRAMA', 'fac-tt-001', NULL, 1, 'MENSUEL', 'rasoafiavylydia@gmail.com', '+261337395489', '2026-07-03 06:24:35');

-- --------------------------------------------------------

--
-- Structure de la table `participant_conversation`
--

CREATE TABLE `participant_conversation` (
  `id_participant` int(11) NOT NULL,
  `id_conversation` int(11) NOT NULL,
  `id_user` int(11) NOT NULL,
  `role_dans_conversation` enum('admin','membre') DEFAULT 'membre',
  `date_ajout` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Structure de la table `tickets`
--

CREATE TABLE `tickets` (
  `id_ticket` int(11) NOT NULL,
  `numero_choix` varchar(255) NOT NULL,
  `type_ticket` enum('physique','virtuel') NOT NULL,
  `code_qr` varchar(100) NOT NULL,
  `statut` enum('gagnant','perdant') NOT NULL DEFAULT 'perdant',
  `date_achat` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Déchargement des données de la table `tickets`
--

INSERT INTO `tickets` (`id_ticket`, `numero_choix`, `type_ticket`, `code_qr`, `statut`, `date_achat`) VALUES
(1, '04-10-20-25-23', '', '11108', 'gagnant', '2025-09-28 12:45:00'),
(2, '01-02-03-01-09', '', '11107', 'gagnant', '2025-09-28 13:26:00'),
(3, '10-20-12-23-11', '', '100052', 'gagnant', '2025-09-28 16:33:00'),
(4, '11-18-16-14-10', 'physique', '445600', 'perdant', '0000-00-00 00:00:00'),
(5, '00-14-23-15-25', '', '123650', 'perdant', '0000-00-00 00:00:00');

-- --------------------------------------------------------

--
-- Structure de la table `tirages`
--

CREATE TABLE `tirages` (
  `id_tirage` int(11) NOT NULL,
  `date_tirage` datetime NOT NULL,
  `numero_bonus` int(11) NOT NULL,
  `numero_gagnant` varchar(50) NOT NULL,
  `participants` int(11) NOT NULL DEFAULT 0,
  `montant_gains` decimal(10,2) NOT NULL DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Déchargement des données de la table `tirages`
--

INSERT INTO `tirages` (`id_tirage`, `date_tirage`, `numero_bonus`, `numero_gagnant`, `participants`, `montant_gains`) VALUES
(45, '2025-09-28 12:56:15', 3, '10-15-16-09-08', 778, '1230000.00'),
(49, '2025-10-04 11:14:00', 3, '01', 1200, '2300000.00'),
(50, '2025-10-03 16:15:00', 2, '01-08-09-07-24', 20, '10000.00'),
(51, '2025-12-11 16:46:00', 1, '03-09-01-15-06', 123, '4000000.00');

-- --------------------------------------------------------

--
-- Structure de la table `transa`
--

CREATE TABLE `transa` (
  `id_transa` int(11) NOT NULL,
  `id_utilisateur` int(11) NOT NULL,
  `id_ticket` int(11) NOT NULL,
  `type` enum('Achat','Gain','Retrait','Commission') NOT NULL,
  `montant` decimal(15,2) NOT NULL,
  `moyen_paiement` enum('Mobile Money','Portefeuille') NOT NULL,
  `date` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Déchargement des données de la table `transa`
--

INSERT INTO `transa` (`id_transa`, `id_utilisateur`, `id_ticket`, `type`, `montant`, `moyen_paiement`, `date`) VALUES
(17, 2, 3, 'Achat', '30000.00', 'Portefeuille', '2025-10-11'),
(18, 1, 4, 'Gain', '5000.00', 'Mobile Money', '2025-10-11'),
(20, 2, 1, 'Commission', '800000.00', 'Portefeuille', '2026-07-02'),
(22, 2, 1, 'Retrait', '1500000.00', 'Portefeuille', '2026-07-03'),
(23, 1, 3, 'Commission', '560000.00', 'Mobile Money', '2026-07-01');

-- --------------------------------------------------------

--
-- Structure de la table `transactions`
--

CREATE TABLE `transactions` (
  `id` int(11) NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `type` enum('toolart','externe','qr') NOT NULL,
  `recipient_toolart_id` varchar(100) DEFAULT NULL,
  `external_account` varchar(50) DEFAULT NULL,
  `phone_number` varchar(20) DEFAULT NULL,
  `qr_code` varchar(255) DEFAULT NULL,
  `timestamp` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Structure de la table `user`
--

CREATE TABLE `user` (
  `id_user` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `mot_de_passe` varchar(255) NOT NULL,
  `photo_profil` varchar(255) DEFAULT NULL,
  `role` enum('admin','modérateur','utilisateur') DEFAULT 'utilisateur',
  `statut` enum('en ligne','hors ligne','occupé') DEFAULT 'hors ligne',
  `date_creation` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `firstName` varchar(100) NOT NULL,
  `lastName` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `firstName`, `lastName`, `email`, `password`) VALUES
(2, 'Soa', 'Fiavy', 'rasoafiavylydia@gmail.com', '$2b$10$/OdaBfoo7LhkkVqOgU26veG6qdcr/Gcodd7SFkv7AOJiEvNiKnlSq'),
(3, 'Lydia ', 'RL', 'lydialysiane0@gmail.com', '$2b$10$ybNjYu0Qz9EwVDtuhL7GwORVboHeSn9ycrt94eKfYXlvXprgvXPDi');

-- --------------------------------------------------------

--
-- Structure de la table `utilisateurs`
--

CREATE TABLE `utilisateurs` (
  `id_utilisateur` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `prenom` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `numero_mobile` varchar(20) NOT NULL,
  `solde_portefeuille` decimal(10,2) NOT NULL DEFAULT 0.00,
  `statut` varchar(10) NOT NULL CHECK (`statut` in ('actif','inactif')),
  `date_inscription` date NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Déchargement des données de la table `utilisateurs`
--

INSERT INTO `utilisateurs` (`id_utilisateur`, `nom`, `prenom`, `email`, `numero_mobile`, `solde_portefeuille`, `statut`, `date_inscription`, `created_at`, `updated_at`) VALUES
(0, 'ANA', 'Diane', 'anadiane@gmail.com', '+261341933631', '5000.00', 'inactif', '2026-07-03', '2026-07-03 06:54:33', '2026-07-03 06:54:33'),
(1, 'Lydia', 'RASOAFIAVY', 'lydialysiane0@gmail.com', '+261383306855', '720.00', 'actif', '2025-09-24', '2025-09-24 17:27:53', '2026-07-03 06:51:26'),
(2, 'Soa', 'Fiavy', 'rasoafiavylydia@gmail.com', '0325791207', '500000.00', 'actif', '2025-09-27', '2025-10-05 14:16:04', '2025-10-05 14:16:04');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `appel`
--
ALTER TABLE `appel`
  ADD PRIMARY KEY (`id_appel`),
  ADD KEY `id_createur` (`id_createur`);

--
-- Index pour la table `budgets`
--
ALTER TABLE `budgets`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `cautions`
--
ALTER TABLE `cautions`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `commercants`
--
ALTER TABLE `commercants`
  ADD PRIMARY KEY (`id_commercant`);

--
-- Index pour la table `conversation`
--
ALTER TABLE `conversation`
  ADD PRIMARY KEY (`id_conversation`),
  ADD KEY `id_createur` (`id_createur`);

--
-- Index pour la table `fichier`
--
ALTER TABLE `fichier`
  ADD PRIMARY KEY (`id_fichier`),
  ADD KEY `id_user` (`id_user`),
  ADD KEY `id_conversation` (`id_conversation`);

--
-- Index pour la table `gains`
--
ALTER TABLE `gains`
  ADD PRIMARY KEY (`idgain`);

--
-- Index pour la table `message`
--
ALTER TABLE `message`
  ADD PRIMARY KEY (`id_message`),
  ADD KEY `id_conversation` (`id_conversation`),
  ADD KEY `id_expediteur` (`id_expediteur`);

--
-- Index pour la table `notification`
--
ALTER TABLE `notification`
  ADD PRIMARY KEY (`id_notification`),
  ADD KEY `id_user` (`id_user`);

--
-- Index pour la table `paiements`
--
ALTER TABLE `paiements`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `participant_conversation`
--
ALTER TABLE `participant_conversation`
  ADD PRIMARY KEY (`id_participant`),
  ADD KEY `id_conversation` (`id_conversation`),
  ADD KEY `id_user` (`id_user`);

--
-- Index pour la table `tickets`
--
ALTER TABLE `tickets`
  ADD PRIMARY KEY (`id_ticket`),
  ADD UNIQUE KEY `code_qr` (`code_qr`);

--
-- Index pour la table `tirages`
--
ALTER TABLE `tirages`
  ADD PRIMARY KEY (`id_tirage`);

--
-- Index pour la table `transa`
--
ALTER TABLE `transa`
  ADD PRIMARY KEY (`id_transa`),
  ADD KEY `id_utilisateur` (`id_utilisateur`),
  ADD KEY `id_ticket` (`id_ticket`);

--
-- Index pour la table `transactions`
--
ALTER TABLE `transactions`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id_user`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Index pour la table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Index pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  ADD PRIMARY KEY (`id_utilisateur`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `numero_mobile` (`numero_mobile`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `appel`
--
ALTER TABLE `appel`
  MODIFY `id_appel` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `budgets`
--
ALTER TABLE `budgets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT pour la table `cautions`
--
ALTER TABLE `cautions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `commercants`
--
ALTER TABLE `commercants`
  MODIFY `id_commercant` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `conversation`
--
ALTER TABLE `conversation`
  MODIFY `id_conversation` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `fichier`
--
ALTER TABLE `fichier`
  MODIFY `id_fichier` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `gains`
--
ALTER TABLE `gains`
  MODIFY `idgain` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `message`
--
ALTER TABLE `message`
  MODIFY `id_message` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `notification`
--
ALTER TABLE `notification`
  MODIFY `id_notification` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `paiements`
--
ALTER TABLE `paiements`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT pour la table `participant_conversation`
--
ALTER TABLE `participant_conversation`
  MODIFY `id_participant` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `tickets`
--
ALTER TABLE `tickets`
  MODIFY `id_ticket` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `tirages`
--
ALTER TABLE `tirages`
  MODIFY `id_tirage` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=52;

--
-- AUTO_INCREMENT pour la table `transa`
--
ALTER TABLE `transa`
  MODIFY `id_transa` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT pour la table `transactions`
--
ALTER TABLE `transactions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `user`
--
ALTER TABLE `user`
  MODIFY `id_user` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `appel`
--
ALTER TABLE `appel`
  ADD CONSTRAINT `appel_ibfk_1` FOREIGN KEY (`id_createur`) REFERENCES `user` (`id_user`) ON DELETE SET NULL;

--
-- Contraintes pour la table `conversation`
--
ALTER TABLE `conversation`
  ADD CONSTRAINT `conversation_ibfk_1` FOREIGN KEY (`id_createur`) REFERENCES `user` (`id_user`) ON DELETE SET NULL;

--
-- Contraintes pour la table `fichier`
--
ALTER TABLE `fichier`
  ADD CONSTRAINT `fichier_ibfk_1` FOREIGN KEY (`id_user`) REFERENCES `user` (`id_user`) ON DELETE SET NULL,
  ADD CONSTRAINT `fichier_ibfk_2` FOREIGN KEY (`id_conversation`) REFERENCES `conversation` (`id_conversation`) ON DELETE CASCADE;

--
-- Contraintes pour la table `message`
--
ALTER TABLE `message`
  ADD CONSTRAINT `message_ibfk_1` FOREIGN KEY (`id_conversation`) REFERENCES `conversation` (`id_conversation`) ON DELETE CASCADE,
  ADD CONSTRAINT `message_ibfk_2` FOREIGN KEY (`id_expediteur`) REFERENCES `user` (`id_user`) ON DELETE CASCADE;

--
-- Contraintes pour la table `notification`
--
ALTER TABLE `notification`
  ADD CONSTRAINT `notification_ibfk_1` FOREIGN KEY (`id_user`) REFERENCES `user` (`id_user`) ON DELETE CASCADE;

--
-- Contraintes pour la table `participant_conversation`
--
ALTER TABLE `participant_conversation`
  ADD CONSTRAINT `participant_conversation_ibfk_1` FOREIGN KEY (`id_conversation`) REFERENCES `conversation` (`id_conversation`) ON DELETE CASCADE,
  ADD CONSTRAINT `participant_conversation_ibfk_2` FOREIGN KEY (`id_user`) REFERENCES `user` (`id_user`) ON DELETE CASCADE;

--
-- Contraintes pour la table `transa`
--
ALTER TABLE `transa`
  ADD CONSTRAINT `transa_ibfk_1` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id_utilisateur`) ON DELETE CASCADE,
  ADD CONSTRAINT `transa_ibfk_2` FOREIGN KEY (`id_ticket`) REFERENCES `tickets` (`id_ticket`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
