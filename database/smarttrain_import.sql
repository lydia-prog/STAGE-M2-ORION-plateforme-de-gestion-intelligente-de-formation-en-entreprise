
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
-- DÃ©chargement des donnÃ©es de la table `certifications`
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
-- DÃ©chargement des donnÃ©es de la table `evaluation`
--

INSERT INTO `evaluation` (`id_evaluation`, `titre`, `description`, `id_formation`, `duree_minutes`, `note_min_reussite`, `statut`, `created_by`, `date_creation`) VALUES
(6, 'Cyber SÃ©curitÃ©', 'Attaques et dÃ©fenses', 3, 15, 10, 'publie', NULL, '2026-09-27 22:42:22'),
(7, 'web', 'F Â§ B', 2, 15, 10, 'publie', NULL, '2026-10-01 20:40:44'),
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
-- DÃ©chargement des donnÃ©es de la table `formation`
--

INSERT INTO `formation` (`id_formation`, `titre`, `description`, `type`, `duree`, `statut`, `places_totales`, `places_prises`, `manager_id`, `date_creation`) VALUES
(2, 'Formation web', 'Programmation et dÃ©veloppement', 'Interne', 45, 'Inactive', 15, 2, NULL, '2026-08-29 23:20:54'),
(3, 'Devops', 'Ã©levÃ©', 'Interne', 25, 'Active', 8, 2, NULL, '2026-09-02 21:37:08'),
(4, 'Formation', 'facile', 'Externe', 50, 'Active', 25, 0, NULL, '2026-09-02 22:18:23'),
(5, 'Agile', 'scrum scrum', 'Interne', 60, 'Active', 13, 2, NULL, '2026-09-25 22:53:59'),
(6, 'Leader', 'etre leader', 'Externe', 20, 'Active', 15, 1, NULL, '2026-10-01 20:43:54'),
(7, 'DÃ©veloppement Personnel', 'LeaderShip', 'Interne', 15, 'Active', 12, 1, NULL, '2026-10-12 22:51:33');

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
-- DÃ©chargement des donnÃ©es de la table `inscription_formation`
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
-- DÃ©chargement des donnÃ©es de la table `notification`
--

INSERT INTO `notification` (`id_notification`, `destinataire_role`, `destinataire_user_id`, `message`, `lien`, `lu`, `date_creation`) VALUES
(1, NULL, 2, 'Ã‰valuation Â« Cyber SÃ©curitÃ© Â» non validÃ©e (8/20). Vous pouvez la repasser.', '/evaluations', 1, '2026-10-11 14:59:09'),
(2, 'rh', NULL, 'Lilie n\'a pas validÃ© l\'Ã©valuation Â« Cyber SÃ©curitÃ© Â» (8/20).', NULL, 1, '2026-10-11 14:59:09'),
(3, NULL, 2, 'Ã‰valuation Â« web Â» rÃ©ussie avec 14/20.', '/evaluations', 1, '2026-10-11 15:01:02'),
(4, 'rh', NULL, 'Lilie a rÃ©ussi l\'Ã©valuation Â« web Â» (14/20).', NULL, 1, '2026-10-11 15:01:02'),
(5, 'rh', NULL, 'Lilie a demandÃ© une inscription Ã  la formation Â« DÃ©veloppement Personnel Â»', '/hr/assignments', 0, '2026-10-12 22:52:12'),
(6, NULL, 2, 'Votre inscription Ã  la formation Â« DÃ©veloppement Personnel Â» a Ã©tÃ© validÃ©e.', '/demandes-inscription', 0, '2026-10-12 22:52:47');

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
-- DÃ©chargement des donnÃ©es de la table `option_question`
--

INSERT INTO `option_question` (`id_option`, `id_question`, `texte_option`, `est_correcte`, `ordre`) VALUES
(378, 98, 'Un faux message ou faux site pour voler des informations', 1, 1),
(379, 98, 'Un logiciel antivirus', 0, 2),
(380, 98, 'Un type de pare-feu', 0, 3),
(381, 98, 'Une sauvegarde de donnÃ©es', 0, 4),
(382, 99, 'Filtrer le trafic rÃ©seau entrant et sortant selon des rÃ¨gles', 1, 1),
(383, 99, 'Supprimer les virus existants', 0, 2),
(384, 99, 'AccÃ©lÃ©rer la connexion Internet', 0, 3),
(385, 99, 'Chiffrer le disque dur', 0, 4),
(386, 100, 'Son prÃ©nom', 0, 1),
(387, 100, 'Sa date de naissance', 0, 2),
(388, 100, 'Un mot de passe long mÃªlant lettres, chiffres et symboles', 1, 3),
(389, 100, '123456', 0, 4),
(390, 101, 'Il met Ã  jour le systÃ¨me', 0, 1),
(391, 101, 'Il chiffre les fichiers de la victime et demande une ranÃ§on', 1, 2),
(392, 101, 'Il accÃ©lÃ¨re l\'ordinateur', 0, 3),
(393, 101, 'Il sauvegarde les fichiers', 0, 4),
(394, 102, 'Utiliser deux mots de passe identiques', 0, 1),
(395, 102, 'VÃ©rifier l\'identitÃ© avec deux Ã©lÃ©ments de preuve diffÃ©rents', 1, 2),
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
(406, 105, 'Le principe de traÃ§abilitÃ©', 0, 1),
(407, 105, 'Le principe de compilation', 0, 2),
(408, 105, 'Le principe du moindre privilÃ¨ge', 1, 3),
(409, 105, 'Le principe de redondance', 0, 4),
(410, 106, 'Qu\'elle soit sauvegardÃ©e', 0, 1),
(411, 106, 'Que seules les personnes autorisÃ©es y accÃ¨dent', 1, 2),
(412, 106, 'Que le service soit toujours disponible', 0, 3),
(413, 106, 'Qu\'elle ne soit jamais modifiÃ©e', 0, 4),
(414, 107, 'Faire des sauvegardes rÃ©guliÃ¨res stockÃ©es sÃ©parÃ©ment', 1, 1),
(415, 107, 'Garder un seul exemplaire des fichiers', 0, 2),
(416, 107, 'Partager son mot de passe', 0, 3),
(417, 107, 'DÃ©sactiver l\'antivirus', 0, 4),
(418, 108, 'Programmer le serveur', 0, 1),
(419, 108, 'Structurer le contenu d\'une page web', 1, 2),
(420, 108, 'GÃ©rer une base de donnÃ©es', 0, 3),
(421, 108, 'Mettre en forme les couleurs uniquement', 0, 4),
(422, 109, 'Stocker les donnÃ©es', 0, 1),
(423, 109, 'SÃ©curiser le serveur', 0, 2),
(424, 109, 'Mettre en forme et styliser les pages web', 1, 3),
(425, 109, 'Envoyer des e-mails', 0, 4),
(426, 110, 'Installer le serveur', 0, 1),
(427, 110, 'DÃ©finir la structure des titres', 0, 2),
(428, 110, 'Ajouter de l\'interactivitÃ© dans le navigateur', 1, 3),
(429, 110, 'CrÃ©er la base de donnÃ©es', 0, 4),
(430, 111, 'HyperText Transfer Protocol', 1, 1),
(431, 111, 'High Transfer Text Protocol', 0, 2),
(432, 111, 'Hyper Terminal Transport Program', 0, 3),
(433, 111, 'Home Tool Transfer Process', 0, 4),
(434, 112, 'RequÃªte rÃ©ussie', 0, 1),
(435, 112, 'Erreur interne du serveur', 0, 2),
(436, 112, 'AccÃ¨s interdit', 0, 3),
(437, 112, 'Ressource introuvable', 1, 4),
(438, 113, 'GET', 0, 1),
(439, 113, 'POST', 1, 2),
(440, 113, 'HEAD', 0, 3),
(441, 113, 'DELETE', 0, 4),
(442, 114, 'Compresser les images uniquement', 0, 1),
(443, 114, 'Adapter l\'affichage Ã  toutes les tailles d\'Ã©cran', 1, 2),
(444, 114, 'Chiffrer les pages', 0, 3),
(445, 114, 'AccÃ©lÃ©rer le serveur', 0, 4),
(446, 115, 'JSON', 1, 1),
(447, 115, 'MP3', 0, 2),
(448, 115, 'EXE', 0, 3),
(449, 115, 'PSD', 0, 4),
(450, 116, '<a>', 1, 1),
(451, 116, '<img>', 0, 2),
(452, 116, '<link>', 0, 3),
(453, 116, '<p>', 0, 4),
(454, 117, 'GÃ©rer le rÃ©seau de l\'entreprise', 0, 1),
(455, 117, 'Concevoir une base de donnÃ©es', 0, 2),
(456, 117, 'Compiler des programmes en C', 0, 3),
(457, 117, 'Construire des interfaces utilisateur Ã  base de composants', 1, 4),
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
(470, 121, 'CrÃ©er uniquement des sites web', 0, 1),
(471, 121, 'CrÃ©er des applications mobiles multiplateformes avec JavaScript', 1, 2),
(472, 121, 'Administrer un serveur', 0, 3),
(473, 121, 'Concevoir des bases de donnÃ©es', 0, 4),
(474, 122, 'Le format d\'une image iOS', 0, 1),
(475, 122, 'Le format d\'installation d\'une application Android', 1, 2),
(476, 122, 'Un fichier de base de donnÃ©es', 0, 3),
(477, 122, 'Un document texte', 0, 4),
(478, 123, 'Une application dÃ©veloppÃ©e spÃ©cifiquement pour un systÃ¨me (Android ou iOS)', 1, 1),
(479, 123, 'Une application ouverte dans le navigateur', 0, 2),
(480, 123, 'Une simple page HTML', 0, 3),
(481, 123, 'Une application sans interface', 0, 4),
(482, 124, 'Un systÃ¨me d\'exploitation mobile', 0, 1),
(483, 124, 'Une application web installable offrant une expÃ©rience proche d\'une application', 1, 2),
(484, 124, 'Un langage de programmation', 0, 3),
(485, 124, 'Un type de base de donnÃ©es', 0, 4),
(486, 125, 'Autoriser l\'accÃ¨s Ã  des fonctions ou donnÃ©es (camÃ©ra, localisation...)', 1, 1),
(487, 125, 'RÃ©duire la taille de l\'application', 0, 2),
(488, 125, 'AccÃ©lÃ©rer l\'application', 0, 3),
(489, 125, 'Changer le fond d\'Ã©cran', 0, 4),
(490, 126, 'Windows Update', 0, 1),
(491, 126, 'GitHub Gists', 0, 2),
(492, 126, 'Apple App Store', 0, 3),
(493, 126, 'Google Play Store', 1, 4),
(494, 127, 'L\'application n\'a pas besoin de rÃ©seau', 0, 1),
(495, 127, 'Une mÃªme base de code fonctionne sur plusieurs systÃ¨mes', 1, 2),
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
-- DÃ©chargement des donnÃ©es de la table `question_evaluation`
--

INSERT INTO `question_evaluation` (`id_question`, `id_evaluation`, `enonce`, `type_question`, `points`, `ordre`) VALUES
(98, 6, 'Que dÃ©signe le Â« phishing Â» ?', 'choix_unique', 1, 1),
(99, 6, 'Quel est le rÃ´le d\'un pare-feu (firewall) ?', 'choix_unique', 1, 2),
(100, 6, 'Quel mot de passe est le plus robuste ?', 'choix_unique', 1, 3),
(101, 6, 'Que fait un ransomware ?', 'choix_unique', 1, 4),
(102, 6, 'Que signifie l\'authentification Ã  deux facteurs (2FA) ?', 'choix_unique', 1, 5),
(103, 6, 'Quel protocole sÃ©curise la navigation web ?', 'choix_unique', 1, 6),
(104, 6, 'Qu\'est-ce qu\'une attaque par dÃ©ni de service (DoS) ?', 'choix_unique', 1, 7),
(105, 6, 'Quel principe consiste Ã  donner Ã  chaque utilisateur uniquement les droits nÃ©cessaires ?', 'choix_unique', 1, 8),
(106, 6, 'Que garantit la confidentialitÃ© de l\'information ?', 'choix_unique', 1, 9),
(107, 6, 'Quelle bonne pratique protÃ¨ge contre la perte de donnÃ©es ?', 'choix_unique', 1, 10),
(108, 7, 'Ã€ quoi sert le langage HTML ?', 'choix_unique', 1, 1),
(109, 7, 'Ã€ quoi sert le CSS ?', 'choix_unique', 1, 2),
(110, 7, 'Ã€ quoi sert JavaScript dans une page web ?', 'choix_unique', 1, 3),
(111, 7, 'Que signifie HTTP ?', 'choix_unique', 1, 4),
(112, 7, 'Que signifie le code HTTP 404 ?', 'choix_unique', 1, 5),
(113, 7, 'Quelle mÃ©thode HTTP est utilisÃ©e pour crÃ©er une ressource dans une API REST ?', 'choix_unique', 1, 6),
(114, 7, 'Que signifie Â« responsive design Â» ?', 'choix_unique', 1, 7),
(115, 7, 'Quel format est le plus courant pour Ã©changer des donnÃ©es avec une API REST ?', 'choix_unique', 1, 8),
(116, 7, 'Quelle balise HTML crÃ©e un lien hypertexte ?', 'choix_unique', 1, 9),
(117, 7, 'Ã€ quoi sert un framework comme React ?', 'choix_unique', 1, 10),
(118, 8, 'Quel langage est aujourd\'hui recommandÃ© pour dÃ©velopper des applications Android natives ?', 'choix_unique', 1, 1),
(119, 8, 'Quel langage est utilisÃ© pour dÃ©velopper des applications iOS natives ?', 'choix_unique', 1, 2),
(120, 8, 'Quel langage utilise le framework Flutter ?', 'choix_unique', 1, 3),
(121, 8, 'Que permet React Native ?', 'choix_unique', 1, 4),
(122, 8, 'Qu\'est-ce qu\'un fichier APK ?', 'choix_unique', 1, 5),
(123, 8, 'Qu\'est-ce qu\'une application native ?', 'choix_unique', 1, 6),
(124, 8, 'Qu\'est-ce qu\'une PWA ?', 'choix_unique', 1, 7),
(125, 8, 'Ã€ quoi servent les permissions d\'une application mobile ?', 'choix_unique', 1, 8),
(126, 8, 'Quelle boutique distribue officiellement les applications Android ?', 'choix_unique', 1, 9),
(127, 8, 'Que signifie Â« multiplateforme Â» ?', 'choix_unique', 1, 10);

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
-- DÃ©chargement des donnÃ©es de la table `reponse_apprenant`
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
-- DÃ©chargement des donnÃ©es de la table `resultat_evaluation`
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
-- DÃ©chargement des donnÃ©es de la table `users`
--

INSERT INTO `users` (`id`, `nom`, `email`, `hashed_password`, `role`) VALUES
(2, 'Lilie', 'lydialysiane0@gmail.com', '$2b$12$/anFjZyuueQXdXZMcoeB/uMcH5CT9hccy.NdA/TSJQ/mXc8NPmP32', 'apprenant'),
(12, 'Didie', 'dianeana@gmail.com', '$2b$12$vozRxmkH.ysv0k.RccRjpeyORvhKvQQ.yU/wKfty.o7VNyPSbBJ4y', 'rh'),
(15, 'RL', 'rasoafiavylydia@gmail.com', '$2b$12$D7eV4yAPF/D/skjfkxFDxOxKJQW7Qcxh1YYtfdxt6J7x4.HRj5Z2W', 'admin'),
(16, 'Lysiane', 'rasoalydia@gmail.com', '$2b$12$MMB7HL3C3fGl1fYOJm6sy.GY9wf58psygfOWslMnowmxGHgOQ3QgO', 'apprenant');

--
-- Index pour les tables dÃ©chargÃ©es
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
-- AUTO_INCREMENT pour les tables dÃ©chargÃ©es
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
-- Contraintes pour les tables dÃ©chargÃ©es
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
