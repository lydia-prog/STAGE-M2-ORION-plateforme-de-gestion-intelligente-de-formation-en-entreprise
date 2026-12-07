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

def lire(conn, sql):
    with conn.cursor() as c:
        c.execute(sql)
        return c.fetchall()

print("\n--- Colonne 'type' de formation : LOCAL ---")
for r in lire(src, "SHOW COLUMNS FROM formation LIKE 'type'"):
    print(r)

print("\n--- Colonne 'type' de formation : RAILWAY ---")
for r in lire(dst, "SHOW COLUMNS FROM formation LIKE 'type'"):
    print(r)

print("\n--- Valeurs de 'type' utilisées en LOCAL ---")
for r in lire(src, "SELECT type, COUNT(*) FROM formation GROUP BY type"):
    print(r)

print("\n--- Utilisateur en double : LOCAL ---")
for r in lire(src, "SELECT id, email FROM users WHERE email='rasoafiavylydia@gmail.com'"):
    print(r)

print("\n--- Utilisateur en double : RAILWAY ---")
for r in lire(dst, "SELECT id, email FROM users WHERE email='rasoafiavylydia@gmail.com'"):
    print(r)

print("\n--- Nombre d'utilisateurs : LOCAL / RAILWAY ---")
print(lire(src, "SELECT COUNT(*) FROM users")[0], lire(dst, "SELECT COUNT(*) FROM users")[0])

src.close()
dst.close()