from dotenv import load_dotenv
load_dotenv()

from email_service import generer_code, envoyer_code

code = generer_code()
envoyer_code("ton.email@gmail.com", code)
print("Envoyé, code :", code)