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

with src.cursor() as cs:
    cs.execute("SELECT * FROM `users` ORDER BY id")
    rows = cs.fetchall()
    cols = [d[0] for d in cs.description]

i_id = cols.index("id")
i_email = cols.index("email")

with dst.cursor() as cd:
    cd.execute("SELECT id, email FROM `users`")
    existants = cd.fetchall()
ids_pris = {r[0] for r in existants}
emails_pris = {r[1].lower() for r in existants}

for row in rows:
    email = row[i_email]
    uid = row[i_id]
    if email.lower() in emails_pris:
        print(f"[DÉJÀ LÀ]  {uid} {email}")
        continue
    try:
        with dst.cursor() as cd:
            if uid in ids_pris:
                cols_ins = [c for c in cols if c != "id"]
                vals = [row[cols.index(c)] for c in cols_ins]
                note = "nouvel id automatique"
            else:
                cols_ins = cols
                vals = list(row)
                note = f"id {uid} conservé"
            col_list = ", ".join(f"`{c}`" for c in cols_ins)
            placeholders = ", ".join(["%s"] * len(cols_ins))
            cd.execute(f"INSERT INTO `users` ({col_list}) VALUES ({placeholders})", vals)
            nouvel_id = uid if uid not in ids_pris else cd.lastrowid
        dst.commit()
        ids_pris.add(nouvel_id)
        emails_pris.add(email.lower())
        print(f"[OK]       {email} copié ({note})")
    except Exception as e:
        dst.rollback()
        print(f"[ERREUR]   {email} : {e}")

with dst.cursor() as cd:
    cd.execute("SELECT id, email FROM `users` ORDER BY id")
    print("\nUtilisateurs Railway :")
    for r in cd.fetchall():
        print(r)

src.close()
dst.close()
print("\nTerminé.")