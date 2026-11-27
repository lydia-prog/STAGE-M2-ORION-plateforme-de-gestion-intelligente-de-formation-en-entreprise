import os, json
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

def generer_questions(titre, description, nb_questions=10):
    prompt = f"""Tu es formateur. Crée {nb_questions} questions QCM en français sur cette formation.
Titre : {titre}
Description : {description}

Règles : 4 options par question, une seule correcte.
Réponds uniquement avec du JSON, sans texte autour, sous cette forme :
[{{"enonce": "...", "options": [{{"texte": "...", "est_correcte": 1}}, {{"texte": "...", "est_correcte": 0}}]}}]"""

    rep = client.models.generate_content(
         model="gemini-3.8-flash",
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json"),
    )
    texte = rep.text.strip().replace("```json", "").replace("```", "")
    return json.loads(texte)


if __name__ == "__main__":
    questions = generer_questions("Gestion de projet", "Bases de la planification et du suivi", 3)
    print(json.dumps(questions, indent=2, ensure_ascii=False))