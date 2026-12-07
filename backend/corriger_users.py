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

EMAIL_MANAGER = "rasoafiavylydia@gmail.com"

# ---------- 1. Copier l'utilisateur 19 (lydiNAH) ----------
try:
    with src.cursor() as cs:
        cs.execute("SELECT * FROM `users` WHERE id=19")
        row = cs.fetchone()
        cols = [d[0] for d in cs.description]

    if row is None:
        print("[IGNORÉ] utilisateur 19 introuvable en local")
    else:
        with dst.cursor() as cd:
            cd.execute("SELECT COUNT(*) FROM `users` WHERE id=19")
            id_pris = cd.fetchone()[0]
            email = row[cols.index("email")]
            cd.execute("SELECT COUNT(*) FROM `users` WHERE email=%s", (email,))
            email_pris = cd.fetchone()[0]

            if id_pris or email_pris:
                print("[IGNORÉ] utilisateur 19 : id ou e-mail déjà présent sur Railway")
            else:
                col_list = ", ".join(f"`{c}`" for c in cols)
                placeholders = ", ".join(["%s"] * len(cols))
                cd.execute(f"INSERT INTO `users` ({col_list}) VALUES ({placeholders})", row)
                dst.commit()
                print(f"[OK] utilisateur 19 ({email}) copié sur Railway")
except Exception as e:
    dst.rollback()
    print(f"[ERREUR] copie utilisateur 19 : {e}")

# ---------- 2. Corriger manager_id des formations (17 -> id Railway du compte) ----------
try:
    with dst.cursor() as cd:
        cd.execute("SELECT id FROM `users` WHERE email=%s", (EMAIL_MANAGER,))
        res = cd.fetchone()
        if res is None:
            print(f"[ERREUR] {EMAIL_MANAGER} introuvable sur Railway")
        else:
            bon_id = res[0]
            cd.execute("UPDATE `formation` SET manager_id=%s WHERE manager_id=17", (bon_id,))
            n = cd.rowcount
            dst.commit()
            print(f"[OK] formation : {n} lignes manager_id 17 -> {bon_id}")
except Exception as e:
    dst.rollback()
    print(f"[ERREUR] correction manager_id : {e}")

# ---------- 3. Vérification ----------
with dst.cursor() as cd:
    cd.execute("SELECT manager_id, COUNT(*) FROM `formation` GROUP BY manager_id")
    print("\nformation.manager_id sur Railway :", cd.fetchall())
    cd.execute("SELECT id, email FROM `users` ORDER BY id")
    print("Utilisateurs Railway :", cd.fetchall())

src.close()
dst.close()
print("\nTerminé.")