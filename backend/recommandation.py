import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def recommander(formations, suivies_ids, nb=3):
    if not formations:
        return []

    # Texte de chaque formation : titre + type + description
    textes = [f"{f.titre} {f.type} {f.description or ''}" for f in formations]
    matrice = TfidfVectorizer().fit_transform(textes)

    indices_suivies = [i for i, f in enumerate(formations)
                       if f.id_formation in suivies_ids]

    # Aucun historique : on renvoie les premières formations
    if not indices_suivies:
        return formations[:nb]

    # Profil de l'apprenant = moyenne des formations qu'il a suivies
    profil = np.asarray(matrice[indices_suivies].mean(axis=0))
    scores = cosine_similarity(profil, matrice).flatten()

    resultat = []
    for i in scores.argsort()[::-1]:
        if i not in indices_suivies:
            resultat.append(formations[i])
        if len(resultat) == nb:
            break
    return resultat