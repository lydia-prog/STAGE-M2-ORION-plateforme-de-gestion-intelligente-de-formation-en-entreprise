import os
import json
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


async def call_gemini(prompt: str) -> str:
    resp = await client.aio.models.generate_content(
        model="gemini-3.8-flash",
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json"),
    )
    return resp.text


# Mba tsy hisy tapaka raha misy fichier hafa mbola mampiasa ny anarana taloha
call_claude = call_gemini


async def generate_quiz(content: str, nb_questions: int = 5) -> list[dict]:
    prompt = f"""Génère {nb_questions} questions QCM à partir de ce contenu de cours.
Réponds UNIQUEMENT en JSON valide, sans texte autour, sans balises markdown, format exact :
[{{"question": "...", "options": ["...", "...", "...", "..."], "correct_index": 0}}]

Contenu du cours :
{content}"""

    text = await call_gemini(prompt)
    text = text.strip().removeprefix("```json").removesuffix("```").strip()

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        raise ValueError("La réponse de l'IA n'est pas un JSON valide")