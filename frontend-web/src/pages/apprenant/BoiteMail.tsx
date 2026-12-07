import { useState, useEffect } from "react";
import { Mail, MailOpen, RefreshCw, Inbox, ArrowLeft } from "lucide-react";

interface Email {
  id_email: number;
  destinataire: string;
  objet: string;
  contenu: string;
  lu: number;
  date_creation: string;
}

interface BoiteMailProps {
  espace?: "apprenant" | "rh";
}

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function formatDate(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function BoiteMail({ espace = "apprenant" }: BoiteMailProps) {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const storedUser = JSON.parse(localStorage.getItem("user") || "null");
  const estRh = espace === "rh";

  const loadEmails = () => {
    if (!storedUser) {
      setError("Utilisateur non connecté.");
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch(`${API_BASE}/users/${storedUser.id}/emails`)
      .then((res) => {
        if (!res.ok) throw new Error("Erreur");
        return res.json();
      })
      .then((data: Email[]) => {
        setEmails(data);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Impossible de charger la boîte mail.");
        setLoading(false);
      });
  };

  useEffect(() => {
    loadEmails();
  }, []);

  const openEmail = (email: Email) => {
    setSelectedId(email.id_email);
    if (email.lu) return;

    fetch(`${API_BASE}/emails/${email.id_email}/lire`, { method: "PUT" })
      .then((res) => {
        if (!res.ok) return;
        setEmails((liste) =>
          liste.map((e) => (e.id_email === email.id_email ? { ...e, lu: 1 } : e))
        );
        // Met à jour le compteur du menu
        window.dispatchEvent(new Event("emails-maj"));
      })
      .catch((err) => console.error(err));
  };

  const selected = emails.find((e) => e.id_email === selectedId) || null;
  const nonLus = emails.filter((e) => !e.lu).length;

  // Dans l'espace apprenant, la page est dans le MainLayout (marges à compenser).
  // Dans l'espace RH, elle est dans le HrLayout (pas de marges à compenser).
  const wrapperCls = estRh
    ? "space-y-6"
    : "space-y-6 -m-6 p-6 min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50";

  return (
    <div className={wrapperCls}>
      {/* ================= EN-TÊTE ================= */}
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-2xl">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />
        <div className="relative p-5 md:p-8 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3 text-white">
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center shadow-lg ring-2 ring-white/30">
              <Mail className="h-6 w-6 md:h-7 md:w-7 text-white" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/70 font-semibold mb-0.5">
                Messagerie
              </p>
              <h1 className="text-xl md:text-2xl font-bold drop-shadow-sm">Boîte mail</h1>
              <p className="text-xs text-white/80 mt-0.5">
                {nonLus > 0
                  ? `${nonLus} message${nonLus > 1 ? "s" : ""} non lu${nonLus > 1 ? "s" : ""}`
                  : estRh
                  ? "Les demandes d'inscription à traiter."
                  : "Les e-mails que SmartTrain vous a envoyés."}
              </p>
            </div>
          </div>

          <button
            onClick={loadEmails}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/20 rounded-full px-4 py-2 transition-all active:scale-95"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Actualiser
          </button>
        </div>
      </div>

      {/* ================= CONTENU ================= */}
      {error ? (
        <div className="rounded-[2rem] bg-white border border-red-100 shadow-md p-10 text-center text-sm text-red-500">
          {error}
        </div>
      ) : loading && emails.length === 0 ? (
        <div className="min-h-[30vh] flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm text-slate-500">Chargement...</p>
          </div>
        </div>
      ) : emails.length === 0 ? (
        <div className="rounded-[2rem] bg-white border border-slate-100 shadow-md p-12 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-blue-50 flex items-center justify-center">
            <Inbox className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-800">Aucun e-mail pour le moment</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              {estRh
                ? "Les nouvelles demandes d'inscription à valider apparaîtront ici."
                : "Vos e-mails d'inscription (demande reçue, validée ou refusée) apparaîtront ici."}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-[340px_1fr] gap-4">
          {/* ---------- Liste ---------- */}
          <div
            className={`${
              selected ? "hidden md:block" : "block"
            } rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden`}
          >
            <ul className="divide-y divide-slate-100 max-h-[70vh] overflow-y-auto">
              {emails.map((email) => {
                const actif = email.id_email === selectedId;
                return (
                  <li key={email.id_email}>
                    <button
                      onClick={() => openEmail(email)}
                      className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors ${
                        actif ? "bg-indigo-50" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {email.lu ? (
                          <MailOpen className="h-4 w-4 text-slate-400" />
                        ) : (
                          <Mail className="h-4 w-4 text-indigo-600" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`text-sm truncate ${
                              email.lu ? "text-slate-600" : "font-bold text-slate-900"
                            }`}
                          >
                            SmartTrain
                          </p>
                          <span className="text-[11px] text-slate-400 shrink-0">
                            {formatDate(email.date_creation)}
                          </span>
                        </div>
                        <p
                          className={`text-xs truncate mt-0.5 ${
                            email.lu ? "text-slate-500" : "font-semibold text-slate-800"
                          }`}
                        >
                          {email.objet}
                        </p>
                      </div>
                      {!email.lu && (
                        <span className="mt-1.5 w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* ---------- Lecture ---------- */}
          <div
            className={`${
              selected ? "block" : "hidden md:block"
            } rounded-2xl bg-white border border-slate-100 shadow-sm`}
          >
            {selected ? (
              <div className="p-5 md:p-7">
                <button
                  onClick={() => setSelectedId(null)}
                  className="md:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 mb-4"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Retour
                </button>

                <h2 className="text-lg font-bold text-slate-900 leading-snug">{selected.objet}</h2>

                <div className="mt-3 pb-4 border-b border-slate-100 text-xs text-slate-500 space-y-0.5">
                  <p>
                    <span className="text-slate-400">De :</span> SmartTrain
                  </p>
                  <p>
                    <span className="text-slate-400">À :</span> {selected.destinataire}
                  </p>
                  <p>
                    <span className="text-slate-400">Date :</span> {formatDate(selected.date_creation)}
                  </p>
                </div>

                <p className="mt-5 text-sm text-slate-700 leading-relaxed whitespace-pre-line break-words">
                  {selected.contenu}
                </p>
              </div>
            ) : (
              <div className="hidden md:flex flex-col items-center justify-center text-center p-12 min-h-[40vh] text-slate-400">
                <MailOpen className="h-10 w-10 mb-3" />
                <p className="text-sm">Sélectionnez un e-mail pour le lire.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}