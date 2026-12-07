import pymysql

print("=== Connexion à la base LOCALE (XAMPP) ===")
local_db = input("Nom de la base locale : ").strip()

print("\n=== Connexion à la base RAILWAY ===")
r_host = input("Hôte public : ").strip()
r_port = int(input("Port public : ").strip())
r_user = input("Utilisateur (souvent root) : ").strip() or "root"
r_pass = input("Mot de passe : ").strip()
r_db = input("Nom de la base Railway (souvent railway) : ").strip() or "railway"

src = pymysql.connect(host="127.0.0.1", port=3306, user="root",
                      password="", database=local_db, charset="utf8mb4")
dst = pymysql.connect(host=r_host, port=r_port, user=r_user,
                      password=r_pass, database=r_db, charset="utf8mb4")

# ---------- 1. Copie des formations (type vide -> Interne) ----------
with src.cursor() as cs:
    cs.execute("SELECT * FROM `formation`")
    rows = cs.fetchall()
    cols = [d[0] for d in cs.description]

idx_type = cols.index("type")
rows_corrigees = []
nb_corriges = 0
for row in rows:
    row = list(row)
    if row[idx_type] not in ("Interne", "Externe"):
        row[idx_type] = "Interne"
        nb_corriges += 1
    rows_corrigees.append(tuple(row))

col_list = ", ".join(f"`{c}`" for c in cols)
placeholders = ", ".join(["%s"] * len(cols))
updates = ", ".join(f"`{c}`=VALUES(`{c}`)" for c in cols)
sql = (f"INSERT INTO `formation` ({col_list}) VALUES ({placeholders}) "
       f"ON DUPLICATE KEY UPDATE {updates}")

try:
    with dst.cursor() as cd:
        cd.execute("SET FOREIGN_KEY_CHECKS=0")
        cd.executemany(sql, rows_corrigees)
        cd.execute("SET FOREIGN_KEY_CHECKS=1")
        cd.execute("SELECT COUNT(*) FROM `formation`")
        total = cd.fetchone()[0]
    dst.commit()
    print(f"\n[OK] formation : {len(rows)} lignes copiées "
          f"({nb_corriges} type corrigés en 'Interne'), {total} sur Railway")
except Exception as e:
    dst.rollback()
    print(f"\n[ERREUR] formation : {e}")

# ---------- 2. Liste des utilisateurs (lecture seule) ----------
def lire(conn, sql):
    with conn.cursor() as c:
        c.execute(sql)
        return c.fetchall()

print("\n--- Utilisateurs LOCAL (id, email) ---")
for r in lire(src, "SELECT id, email FROM users ORDER BY id"):
    print(r)

print("\n--- Utilisateurs RAILWAY (id, email) ---")
for r in lire(dst, "SELECT id, email FROM users ORDER BY id"):
    print(r)

src.close()
dst.close()
print("\nTerminé.")