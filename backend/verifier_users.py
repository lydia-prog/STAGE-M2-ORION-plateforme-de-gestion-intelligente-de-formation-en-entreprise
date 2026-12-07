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

def lire(conn, sql, params=None):
    with conn.cursor() as c:
        c.execute(sql, params)
        return c.fetchall()

SQL_COLONNES = """
SELECT DISTINCT TABLE_NAME, COLUMN_NAME FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA=%s AND TABLE_NAME<>'users' AND (
  COLUMN_NAME LIKE '%%user%%' OR COLUMN_NAME LIKE '%%utilisateur%%'
  OR COLUMN_NAME LIKE '%%employe%%' OR COLUMN_NAME LIKE '%%apprenant%%')
UNION
SELECT TABLE_NAME, COLUMN_NAME FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA=%s AND REFERENCED_TABLE_NAME='users'
ORDER BY 1, 2
"""

colonnes = lire(src, SQL_COLONNES, (local_db, local_db))

for table, col in colonnes:
    print(f"\n===== {table}.{col} (nombre de lignes par valeur) =====")
    for nom, conn in (("LOCAL", src), ("RAILWAY", dst)):
        try:
            res = lire(conn, f"SELECT `{col}`, COUNT(*) FROM `{table}` "
                             f"GROUP BY `{col}` ORDER BY `{col}`")
            print(f"  {nom} : {res}")
        except Exception as e:
            print(f"  {nom} : erreur {e}")

src.close()
dst.close()
print("\nTerminé.")