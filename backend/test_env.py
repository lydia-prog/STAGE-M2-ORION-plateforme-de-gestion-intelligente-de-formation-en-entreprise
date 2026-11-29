import os
from dotenv import load_dotenv

load_dotenv()
print("USER :", os.getenv("SMTP_USER"))
print("Longueur du mot de passe :", len(os.getenv("SMTP_PASSWORD") or ""))