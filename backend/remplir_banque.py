import random
from database import get_db
import models

db = next(get_db())

# Chaque question : (énoncé, bonne réponse, [3 mauvaises réponses])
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
}

for mot_cle, questions in BANQUE.items():
    evaluation = db.query(models.Evaluation).filter(
        models.Evaluation.titre.ilike(f"%{mot_cle}%")
    ).first()

    if not evaluation:
        print(f"Aucune évaluation contenant « {mot_cle} » : ignorée")
        continue

    # Effacer d'abord les questions existantes de cette évaluation
    ids_questions = [
        q.id_question for q in db.query(models.QuestionEvaluation).filter(
            models.QuestionEvaluation.id_evaluation == evaluation.id_evaluation
        ).all()
    ]
    if ids_questions:
        db.query(models.ReponseApprenant).filter(
            models.ReponseApprenant.id_question.in_(ids_questions)
        ).delete(synchronize_session=False)
        db.query(models.OptionQuestion).filter(
            models.OptionQuestion.id_question.in_(ids_questions)
        ).delete(synchronize_session=False)
        db.query(models.QuestionEvaluation).filter(
            models.QuestionEvaluation.id_question.in_(ids_questions)
        ).delete(synchronize_session=False)
        db.commit()
        print(f"[{evaluation.id_evaluation}] {evaluation.titre} : {len(ids_questions)} anciennes questions supprimées")

    ajoutees = 0
    for enonce, bonne, mauvaises in questions:
        existe = db.query(models.QuestionEvaluation).filter(
            models.QuestionEvaluation.id_evaluation == evaluation.id_evaluation,
            models.QuestionEvaluation.enonce == enonce,
        ).first()
        if existe:
            continue

        ordre = db.query(models.QuestionEvaluation).filter(
            models.QuestionEvaluation.id_evaluation == evaluation.id_evaluation
        ).count() + 1

        q = models.QuestionEvaluation(
            id_evaluation=evaluation.id_evaluation,
            enonce=enonce,
            type_question="choix_unique",
            points=1,
            ordre=ordre,
        )
        db.add(q)
        db.commit()
        db.refresh(q)

        options = [(bonne, 1)] + [(m, 0) for m in mauvaises]
        random.shuffle(options)
        for i, (texte, est_correcte) in enumerate(options, start=1):
            db.add(models.OptionQuestion(
                id_question=q.id_question,
                texte_option=texte,
                est_correcte=est_correcte,
                ordre=i,
            ))
        db.commit()
        ajoutees += 1

    total = db.query(models.QuestionEvaluation).filter(
        models.QuestionEvaluation.id_evaluation == evaluation.id_evaluation
    ).count()
    print(f"[{evaluation.id_evaluation}] {evaluation.titre} : {ajoutees} questions ajoutées, {total} au total")