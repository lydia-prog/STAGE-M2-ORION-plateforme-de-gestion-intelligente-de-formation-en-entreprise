import { useState, useRef, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const CLE_UTILISATEUR = "user"; // nom de la clé dans localStorage (à changer si différent)

function lireUtilisateur() {
  try {
    return JSON.parse(localStorage.getItem(CLE_UTILISATEUR));
  } catch {
    return null;
  }
}

export default function AssistantIA() {
  const [ouvert, setOuvert] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Bonjour ! Je suis l'Assistant IA de SmartTrain. Comment puis-je vous aider ?" },
  ]);
  const [texte, setTexte] = useState("");
  const [chargement, setChargement] = useState(false);
  const finRef = useRef(null);

  const user = lireUtilisateur();

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chargement, ouvert]);

  if (!user) return null;

  const envoyer = async () => {
    const message = texte.trim();
    if (!message || chargement) return;

    const historique = messages.slice(1); // on ne renvoie pas le message d'accueil
    setMessages((m) => [...m, { role: "user", text: message }]);
    setTexte("");
    setChargement(true);

    try {
      const res = await fetch(`${API_URL}/assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, role: user.role, historique }),
      });
      if (!res.ok) throw new Error("Erreur serveur");
      const data = await res.json();
      setMessages((m) => [...m, { role: "assistant", text: data.reponse }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: "Désolé, l'assistant est indisponible pour le moment. Réessayez dans quelques instants." },
      ]);
    } finally {
      setChargement(false);
    }
  };

  const touche = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      envoyer();
    }
  };

  return (
    <>
      <style>{`
        .ia-bouton {
          position: fixed; right: 24px; bottom: 24px; z-index: 9999;
          width: 56px; height: 56px; border-radius: 50%; border: none;
          background: linear-gradient(135deg, #4f46e5, #14b8a6);
          color: #fff; font-size: 24px; cursor: pointer;
          box-shadow: 0 6px 18px rgba(79, 70, 229, 0.4);
        }
        .ia-fenetre {
          position: fixed; right: 24px; bottom: 92px; z-index: 9999;
          width: 340px; max-width: calc(100vw - 32px); height: 460px; max-height: calc(100vh - 120px);
          background: #fff; border-radius: 16px; display: flex; flex-direction: column;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2); overflow: hidden; font-family: inherit;
        }
        .ia-entete {
          background: linear-gradient(135deg, #4f46e5, #14b8a6); color: #fff;
          padding: 12px 16px; display: flex; justify-content: space-between; align-items: center;
          font-weight: 600;
        }
        .ia-fermer { background: none; border: none; color: #fff; font-size: 20px; cursor: pointer; }
        .ia-messages {
          flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column;
          gap: 8px; background: #f8fafc;
        }
        .ia-msg { max-width: 85%; padding: 8px 12px; border-radius: 12px; font-size: 14px; line-height: 1.4; white-space: pre-wrap; }
        .ia-msg.user { align-self: flex-end; background: #4f46e5; color: #fff; }
        .ia-msg.assistant { align-self: flex-start; background: #fff; color: #1e293b; border: 1px solid #e2e8f0; }
        .ia-saisie { display: flex; gap: 8px; padding: 10px; border-top: 1px solid #e2e8f0; background: #fff; }
        .ia-saisie textarea {
          flex: 1; resize: none; border: 1px solid #cbd5e1; border-radius: 8px;
          padding: 8px; font-size: 14px; font-family: inherit; outline: none;
        }
        .ia-saisie button {
          border: none; border-radius: 8px; padding: 0 14px; background: #4f46e5;
          color: #fff; cursor: pointer; font-size: 14px;
        }
        .ia-saisie button:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>

      {ouvert && (
        <div className="ia-fenetre">
          <div className="ia-entete">
            <span>Assistant IA</span>
            <button className="ia-fermer" onClick={() => setOuvert(false)} aria-label="Fermer">
              ×
            </button>
          </div>

          <div className="ia-messages">
            {messages.map((m, i) => (
              <div key={i} className={`ia-msg ${m.role}`}>
                {m.text}
              </div>
            ))}
            {chargement && <div className="ia-msg assistant">…</div>}
            <div ref={finRef} />
          </div>

          <div className="ia-saisie">
            <textarea
              rows={1}
              value={texte}
              onChange={(e) => setTexte(e.target.value)}
              onKeyDown={touche}
              placeholder="Posez votre question..."
            />
            <button onClick={envoyer} disabled={chargement || !texte.trim()}>
              Envoyer
            </button>
          </div>
        </div>
      )}

      <button className="ia-bouton" onClick={() => setOuvert(!ouvert)} aria-label="Assistant IA">
        💬
      </button>
    </>
  );
}