"""
Banque de questions par défaut, classée par thème de formation.
Aucune API payante : les questions sont écrites ici une fois pour toutes.

Chaque question : (énoncé, bonne réponse, [3 mauvaises réponses])
"""
import random
import re
import unicodedata

BANQUE = {
    "cyber": [
        ("Que désigne le « phishing » ?",
         "Un faux message ou faux site pour voler des informations",
         ["Un logiciel antivirus", "Une sauvegarde de données", "Un type de pare-feu"]),
        ("Quel est le rôle d'un pare-feu (firewall) ?",
         "Filtrer le trafic réseau entrant et sortant selon des règles",
         ["Accélérer la connexion Internet", "Chiffrer le disque dur", "Supprimer les virus existants"]),
        ("Quel mot de passe est le plus robuste ?",
         "Un mot de passe long mêlant lettres, chiffres et symboles",
         ["Sa date de naissance", "123456", "Son prénom"]),
        ("Que fait un ransomware ?",
         "Il chiffre les fichiers de la victime et demande une rançon",
         ["Il accélère l'ordinateur", "Il sauvegarde les fichiers", "Il met à jour le système"]),
        ("Que signifie l'authentification à deux facteurs (2FA) ?",
         "Vérifier l'identité avec deux éléments de preuve différents",
         ["Utiliser deux mots de passe identiques", "Se connecter deux fois de suite", "Installer deux antivirus"]),
        ("Quel protocole sécurise la navigation web ?",
         "HTTPS", ["HTTP", "FTP", "SMTP"]),
        ("Qu'est-ce qu'une attaque par déni de service (DoS) ?",
         "Saturer un service pour le rendre indisponible",
         ["Voler un mot de passe", "Modifier une page web", "Installer un logiciel espion"]),
        ("Quel principe consiste à donner à chaque utilisateur uniquement les droits nécessaires ?",
         "Le principe du moindre privilège",
         ["Le principe de redondance", "Le principe de traçabilité", "Le principe de compilation"]),
        ("Que garantit la confidentialité de l'information ?",
         "Que seules les personnes autorisées y accèdent",
         ["Qu'elle ne soit jamais modifiée", "Que le service soit toujours disponible", "Qu'elle soit sauvegardée"]),
        ("Quelle bonne pratique protège contre la perte de données ?",
         "Faire des sauvegardes régulières stockées séparément",
         ["Désactiver l'antivirus", "Garder un seul exemplaire des fichiers", "Partager son mot de passe"]),
    ],
    "devops": [
        ("Que signifie CI/CD ?",
         "Intégration continue et livraison (ou déploiement) continue",
         ["Contrôle interne et contrôle des données", "Code Integration et Code Debugging", "Cloud Infrastructure et Cloud Deployment"]),
        ("À quoi sert Docker ?",
         "Empaqueter une application et ses dépendances dans des conteneurs",
         ["Concevoir des maquettes graphiques", "Gérer la paie des employés", "Remplacer le système d'exploitation"]),
        ("Quel outil est utilisé pour le contrôle de version du code ?",
         "Git", ["Excel", "Photoshop", "Word"]),
        ("Que fait Kubernetes ?",
         "Orchestrer et gérer des conteneurs à grande échelle",
         ["Écrire le code de l'application", "Concevoir une base de données", "Protéger contre les virus"]),
        ("Quel est l'objectif de la culture DevOps ?",
         "Rapprocher les équipes de développement et d'exploitation",
         ["Séparer les équipes pour éviter les conflits", "Supprimer les tests", "Réduire la fréquence des livraisons"]),
        ("Que signifie « Infrastructure as Code » ?",
         "Décrire et gérer l'infrastructure avec des fichiers de code",
         ["Écrire le code sur papier", "Installer les serveurs à la main", "Un langage de design graphique"]),
        ("Quel est le rôle d'un pipeline d'intégration continue ?",
         "Automatiser la compilation et les tests à chaque modification du code",
         ["Sauvegarder les photos de l'équipe", "Envoyer les factures aux clients", "Recruter des développeurs"]),
        ("Quel outil est utilisé pour superviser (monitoring) une infrastructure ?",
         "Prometheus", ["Photoshop", "Word", "PowerPoint"]),
        ("Qu'est-ce qu'un « commit » dans Git ?",
         "Un enregistrement d'un ensemble de modifications dans l'historique",
         ["La suppression du dépôt", "Un serveur de production", "Un navigateur web"]),
        ("Pourquoi automatiser les déploiements ?",
         "Réduire les erreurs humaines et accélérer les mises en production",
         ["Augmenter le nombre de pannes", "Supprimer la documentation", "Éviter toute mise à jour"]),
    ],
    "agile": [
        ("Qu'est-ce que Scrum ?",
         "Un cadre agile de gestion de projet",
         ["Un langage de programmation", "Une base de données", "Un outil de design"]),
        ("Quelle est la durée typique d'un sprint ?",
         "Une période courte et fixe, souvent de 1 à 4 semaines",
         ["Toute la durée du projet", "Une heure", "Un an"]),
        ("Quel est le rôle du Product Owner ?",
         "Définir et prioriser le contenu du backlog produit",
         ["Coder toutes les fonctionnalités", "Nettoyer les locaux", "Gérer la paie de l'équipe"]),
        ("Quel est le rôle du Scrum Master ?",
         "Faciliter la méthode Scrum et lever les obstacles de l'équipe",
         ["Être le chef hiérarchique de l'équipe", "Valider les paiements", "Écrire toute la documentation"]),
        ("Qu'est-ce que le product backlog ?",
         "La liste priorisée des fonctionnalités à réaliser",
         ["La liste des employés", "Le planning des vacances", "Le budget annuel"]),
        ("À quoi sert le Daily Scrum ?",
         "Synchroniser l'équipe lors d'une courte réunion quotidienne",
         ["Faire le bilan financier annuel", "Former les nouveaux arrivants", "Présenter le produit aux clients"]),
        ("Quel est l'objectif de la rétrospective de sprint ?",
         "Analyser le sprint pour améliorer le fonctionnement de l'équipe",
         ["Présenter le produit final au client", "Planifier le budget", "Recruter de nouveaux membres"]),
        ("Quelle valeur figure dans le Manifeste Agile ?",
         "Les individus et leurs interactions plus que les processus et les outils",
         ["Une documentation exhaustive avant tout", "Suivre un plan à la lettre", "La négociation de contrat avant la collaboration"]),
        ("Qu'est-ce qu'une user story ?",
         "Une description courte d'un besoin du point de vue de l'utilisateur",
         ["Un document juridique", "Un schéma de base de données", "Un compte rendu de réunion"]),
        ("Que permet un tableau Kanban ?",
         "Visualiser le flux de travail (À faire, En cours, Terminé)",
         ["Calculer les salaires", "Compiler le code", "Sauvegarder les fichiers"]),
    ],
    "mobile": [
        ("Quel langage est aujourd'hui recommandé pour développer des applications Android natives ?",
         "Kotlin", ["Swift", "PHP", "COBOL"]),
        ("Quel langage est utilisé pour développer des applications iOS natives ?",
         "Swift", ["Kotlin", "Ruby", "Perl"]),
        ("Quel langage utilise le framework Flutter ?",
         "Dart", ["Java", "Go", "C#"]),
        ("Que permet React Native ?",
         "Créer des applications mobiles multiplateformes avec JavaScript",
         ["Créer uniquement des sites web", "Concevoir des bases de données", "Administrer un serveur"]),
        ("Qu'est-ce qu'un fichier APK ?",
         "Le format d'installation d'une application Android",
         ["Le format d'une image iOS", "Un fichier de base de données", "Un document texte"]),
        ("Qu'est-ce qu'une application native ?",
         "Une application développée spécifiquement pour un système (Android ou iOS)",
         ["Une application ouverte dans le navigateur", "Une simple page HTML", "Une application sans interface"]),
        ("Qu'est-ce qu'une PWA ?",
         "Une application web installable offrant une expérience proche d'une application",
         ["Un langage de programmation", "Un système d'exploitation mobile", "Un type de base de données"]),
        ("À quoi servent les permissions d'une application mobile ?",
         "Autoriser l'accès à des fonctions ou données (caméra, localisation...)",
         ["Accélérer l'application", "Réduire la taille de l'application", "Changer le fond d'écran"]),
        ("Quelle boutique distribue officiellement les applications Android ?",
         "Google Play Store", ["Apple App Store", "Windows Update", "GitHub Gists"]),
        ("Que signifie « multiplateforme » ?",
         "Une même base de code fonctionne sur plusieurs systèmes",
         ["L'application ne fonctionne que sur Android", "L'application n'a pas besoin de réseau", "L'application est gratuite"]),
    ],
    "leader": [
        ("Quelle qualité est essentielle pour un leader ?",
         "Savoir communiquer et inspirer son équipe",
         ["Tout contrôler soi-même", "Éviter toute décision", "Travailler toujours seul"]),
        ("Que signifie déléguer ?",
         "Confier une tâche avec les responsabilités nécessaires pour la réaliser",
         ["Se débarrasser d'une tâche désagréable", "Faire le travail à la place des autres", "Ignorer le suivi du travail"]),
        ("Qu'est-ce qu'un feedback constructif ?",
         "Un retour précis, factuel et orienté vers l'amélioration",
         ["Une critique vague et personnelle", "Une remarque faite en public pour se moquer", "L'absence totale de retour"]),
        ("En quoi consiste l'écoute active ?",
         "Reformuler et montrer qu'on a compris son interlocuteur",
         ["Interrompre pour donner son avis", "Préparer sa réponse sans écouter", "Regarder son téléphone pendant l'échange"]),
        ("Comment gérer un conflit dans une équipe ?",
         "Écouter chaque partie et chercher une solution commune",
         ["Ignorer le problème", "Prendre parti sans écouter", "Sanctionner tout le monde"]),
        ("Quel moyen permet de motiver une équipe ?",
         "Reconnaître les efforts et donner du sens au travail",
         ["Menacer en cas d'erreur", "Augmenter la charge sans explication", "Supprimer les pauses"]),
        ("Que signifie un objectif SMART ?",
         "Spécifique, Mesurable, Atteignable, Réaliste, Temporel",
         ["Simple, Moderne, Actif, Rapide, Total", "Secret, Mobile, Agile, Rare, Théorique", "Solide, Moyen, Adapté, Réel, Tardif"]),
        ("Quelle est la différence entre un leader et un manager ?",
         "Le leader inspire et donne une vision, le manager organise et pilote le travail",
         ["Il n'y a aucune différence", "Le leader n'a jamais d'équipe", "Le manager n'a pas d'objectifs"]),
        ("Qu'est-ce que l'intelligence émotionnelle ?",
         "La capacité à comprendre et gérer ses émotions et celles des autres",
         ["La capacité à retenir beaucoup d'informations", "La rapidité de calcul mental", "La maîtrise des outils informatiques"]),
        ("Comment prendre une bonne décision en équipe ?",
         "Impliquer l'équipe avant de trancher quand c'est utile",
         ["Décider toujours seul sans prévenir", "Ne jamais décider", "Voter sans aucune discussion"]),
    ],
    "web": [
        ("À quoi sert le langage HTML ?",
         "Structurer le contenu d'une page web",
         ["Mettre en forme les couleurs uniquement", "Programmer le serveur", "Gérer une base de données"]),
        ("À quoi sert le CSS ?",
         "Mettre en forme et styliser les pages web",
         ["Stocker les données", "Envoyer des e-mails", "Sécuriser le serveur"]),
        ("À quoi sert JavaScript dans une page web ?",
         "Ajouter de l'interactivité dans le navigateur",
         ["Définir la structure des titres", "Créer la base de données", "Installer le serveur"]),
        ("Que signifie HTTP ?",
         "HyperText Transfer Protocol",
         ["High Transfer Text Protocol", "Hyper Terminal Transport Program", "Home Tool Transfer Process"]),
        ("Que signifie le code HTTP 404 ?",
         "Ressource introuvable",
         ["Requête réussie", "Erreur interne du serveur", "Accès interdit"]),
        ("Quelle méthode HTTP est utilisée pour créer une ressource dans une API REST ?",
         "POST", ["GET", "DELETE", "HEAD"]),
        ("Que signifie « responsive design » ?",
         "Adapter l'affichage à toutes les tailles d'écran",
         ["Accélérer le serveur", "Chiffrer les pages", "Compresser les images uniquement"]),
        ("Quel format est le plus courant pour échanger des données avec une API REST ?",
         "JSON", ["EXE", "MP3", "PSD"]),
        ("Quelle balise HTML crée un lien hypertexte ?",
         "<a>", ["<link>", "<p>", "<img>"]),
        ("À quoi sert un framework comme React ?",
         "Construire des interfaces utilisateur à base de composants",
         ["Gérer le réseau de l'entreprise", "Compiler des programmes en C", "Concevoir une base de données"]),
    ],
    # Questions générales, utilisées quand aucun thème ne correspond à la formation
    "general": [
        ("Quel est l'objectif principal d'une évaluation de formation ?",
         "Mesurer les connaissances acquises",
         ["Punir les participants", "Remplacer la formation", "Classer les formateurs"]),
        ("Pourquoi se former tout au long de sa carrière ?",
         "Pour maintenir et développer ses compétences",
         ["Pour éviter de travailler", "Pour changer de bureau", "Pour réduire ses responsabilités"]),
        ("Qu'est-ce qu'une compétence professionnelle ?",
         "Un ensemble de connaissances, de savoir-faire et de savoir-être",
         ["Un diplôme uniquement", "Un titre de poste", "Un type de contrat"]),
        ("Que signifie bien gérer son temps ?",
         "Prioriser les tâches importantes et urgentes",
         ["Tout faire en même temps", "Reporter toutes les tâches", "Travailler sans planning"]),
        ("Qu'est-ce que le travail d'équipe ?",
         "Coopérer et partager l'information pour atteindre un objectif commun",
         ["Travailler chacun dans son coin", "Garder les informations pour soi", "Laisser un seul membre tout faire"]),
        ("Qu'est-ce qu'un objectif mesurable ?",
         "Un objectif dont l'atteinte peut être vérifiée par des critères précis",
         ["Un objectif très ambitieux", "Un objectif sans date", "Un objectif gardé secret"]),
        ("Pourquoi prendre des notes pendant une formation ?",
         "Pour mieux retenir et réviser les points clés",
         ["Pour occuper le temps", "Pour déranger le formateur", "Pour éviter d'écouter"]),
        ("Que désigne le savoir-être ?",
         "Les comportements et attitudes adoptés au travail",
         ["Les diplômes obtenus", "Les outils informatiques maîtrisés", "Le salaire perçu"]),
        ("Pourquoi demander un retour (feedback) après une formation ?",
         "Pour améliorer la qualité des prochaines formations",
         ["Pour critiquer le formateur", "Pour retarder la fin de la formation", "Pour éviter de pratiquer"]),
        ("Quelle est une bonne pratique de communication professionnelle ?",
         "Être clair, concis et respectueux",
         ["Utiliser un langage agressif", "Répondre toujours en retard", "Ne jamais reformuler"]),
    ],
}

# Mots-clés détectés dans le titre / la description de la formation (ordre = priorité)
MOTS_CLES = [
    ("cyber", ["cyber", "securite", "securit", "hacking", "pare-feu"]),
    ("devops", ["devops", "docker", "kubernetes", "ci/cd", "deploiement"]),
    ("agile", ["agile", "agilit", "scrum", "kanban"]),
    ("mobile", ["mobile", "android", "ios", "flutter", "react native"]),
    ("leader", ["leader", "management", "manager", "encadrement", "commandement"]),
    ("web", ["web", "html", "css", "javascript", "react", "site internet", "frontend", "backend"]),
]


def _normaliser(texte):
    """Minuscules sans accents, pour comparer les mots-clés."""
    texte = unicodedata.normalize("NFD", texte or "")
    texte = "".join(c for c in texte if unicodedata.category(c) != "Mn")
    return texte.lower()


def detecter_theme(texte):
    """Renvoie le thème correspondant à la formation ('general' si aucun)."""
    t = _normaliser(texte)
    for theme, mots in MOTS_CLES:
        for m in mots:
            # mots courts (web, ios, css...) : mot entier ; mots longs : début de mot
            motif = r"\b" + re.escape(m) + (r"\b" if len(m) <= 4 else "")
            if re.search(motif, t):
                return theme
    return "general"


def questions_par_defaut(texte, nb=10):
    """
    Renvoie jusqu'à `nb` questions adaptées au texte (titre + description de la formation).
    Format : liste de dicts {enonce, type_question, points, ordre, options:[{texte_option, est_correcte, ordre}]}
    """
    theme = detecter_theme(texte)
    modeles = BANQUE[theme][:nb]

    resultat = []
    for i, (enonce, bonne, mauvaises) in enumerate(modeles, start=1):
        options = [(bonne, True)] + [(m, False) for m in mauvaises]
        random.shuffle(options)
        resultat.append({
            "enonce": enonce,
            "type_question": "choix_unique",
            "points": 1,
            "ordre": i,
            "options": [
                {"texte_option": t, "est_correcte": ok, "ordre": j}
                for j, (t, ok) in enumerate(options, start=1)
            ],
        })
    return resultat