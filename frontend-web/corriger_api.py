import re
from pathlib import Path

MOTIF = re.compile(
    r'const (API_BASE|API_URL) = "http://(?:127\.0\.0\.1|localhost):8000";'
)
REMPLACEMENT = r'const \1 = import.meta.env.VITE_API_URL || "http://localhost:8000";'

EXTENSIONS = {".js", ".jsx", ".ts", ".tsx"}

modifies = []
restants = []

for chemin in Path("src").rglob("*"):
    if chemin.suffix not in EXTENSIONS:
        continue

    with open(chemin, encoding="utf-8", newline="") as f:
        texte = f.read()

    nouveau = MOTIF.sub(REMPLACEMENT, texte)

    if nouveau != texte:
        with open(chemin, "w", encoding="utf-8", newline="") as f:
            f.write(nouveau)
        modifies.append(str(chemin))

    # Adresses locales encore écrites en dur (hors valeur de secours après ||)
    for numero, ligne in enumerate(nouveau.splitlines(), 1):
        if ("127.0.0.1" in ligne or "localhost" in ligne) and "VITE_API_URL" not in ligne:
            restants.append(f"{chemin}:{numero}: {ligne.strip()}")

print("=== Fichiers modifiés ===")
for m in modifies:
    print("  ", m)

print("\n=== Adresses locales encore en dur (à vérifier) ===")
if restants:
    for r in restants:
        print("  ", r)
else:
    print("   aucune")

print("\nTerminé.")