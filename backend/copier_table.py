import pymysql

print("=== Connexion à la base LOCALE (XAMPP) ===")
local_db = input("Nom de la base locale : ").strip()

print("\n=== Connexion à la base RAILWAY ===")
r_host = input("Hôte public (xxxx.proxy.rlwy.net) : ").strip()
r_port = int(input("Port public : ").strip())
r_user = input("Utilisateur (souvent root) : ").strip() or "root"
r_pass = input("Mot de passe (visible, colle-le avec clic droit) : ").strip()
r_db = input("Nom de la base Railway (souvent railway) : ").strip() or "railway"

LOCAL = dict(host="127.0.0.1", port=3306, user="root",
             password="", database=local_db)
RAILWAY = dict(host=r_host, port=r_port, user=r_user,
               password=r_pass, database=r_db)

src = pymysql.connect(**LOCAL, charset="utf8mb4")
dst = pymysql.connect(**RAILWAY, charset="utf8mb4")

with src.cursor() as c:
    c.execute("SHOW TABLES")
    tables_local = [r[0] for r in c.fetchall()]

with dst.cursor() as c:
    c.execute("SHOW TABLES")
    tables_railway = {r[0] for r in c.fetchall()}

with dst.cursor() as cd:
    cd.execute("SET FOREIGN_KEY_CHECKS=0")

for table in tables_local:
    if table not in tables_railway:
        print(f"[IGNORÉE] {table} n'existe pas sur Railway")
        continue
    try:
        with src.cursor() as cs:
            cs.execute(f"SELECT * FROM `{table}`")
            rows = cs.fetchall()
            cols = [d[0] for d in cs.description]

        if not rows:
            print(f"[VIDE]    {table} : 0 ligne en local")
            continue

        col_list = ", ".join(f"`{c}`" for c in cols)
        placeholders = ", ".join(["%s"] * len(cols))
        updates = ", ".join(f"`{c}`=VALUES(`{c}`)" for c in cols)
        sql = (f"INSERT INTO `{table}` ({col_list}) VALUES ({placeholders}) "
               f"ON DUPLICATE KEY UPDATE {updates}")

        with dst.cursor() as cd:
            cd.executemany(sql, rows)
            cd.execute(f"SELECT COUNT(*) FROM `{table}`")
            total = cd.fetchone()[0]
        dst.commit()
        print(f"[OK]      {table} : {len(rows)} lignes copiées, {total} sur Railway")
    except Exception as e:
        dst.rollback()
        print(f"[ERREUR]  {table} : {e}")

with dst.cursor() as cd:
    cd.execute("SET FOREIGN_KEY_CHECKS=1")
dst.commit()

src.close()
dst.close()
print("Terminé.")