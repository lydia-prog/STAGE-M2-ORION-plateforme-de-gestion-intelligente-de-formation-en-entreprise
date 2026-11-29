import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

/* ---------- Icônes ---------- */

function ClipboardIcon({ size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="6" y="4" width="12" height="17" rx="2" />
      <path d="M9 4V3h6v1" />
      <path d="m9 13 2 2 4-4" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function TargetIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

/* ---------- Page ---------- */

// Page apprenant : liste des évaluations disponibles.
// Ne montre que les évaluations liées aux formations où l'apprenant
// est inscrit ET en cours (statut "en_cours").
export default function Evaluations() {
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Adapter user.id selon comment l'auth est stockée côté front (context, localStorage, etc.)
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user?.id) {
      setError("Utilisateur non connecté.");
      setLoading(false);
      return;
    }

    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/users/${user.id}/evaluations`)
      .then((res) => {
        if (!res.ok) throw new Error("Erreur lors du chargement des évaluations");
        return res.json();
      })
      .then((data) => {
        setEvaluations(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [user?.id]);

  return (
    <div className="min-h-full bg-[#EEF6FF] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">
        {/* En-tête */}
        <header className="mb-6 flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-400 text-white shadow-lg shadow-blue-500/20">
            <ClipboardIcon />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#123B82]">
              Mes évaluations
            </h1>
            <p className="text-sm text-slate-500">
              Passez vos évaluations pour valider vos formations et obtenir vos
              certifications.
            </p>
          </div>
        </header>

        {/* Chargement */}
        {loading && (
          <div className="space-y-3" aria-busy="true">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-24 animate-pulse rounded-2xl border border-slate-100 bg-white"
              />
            ))}
          </div>
        )}

        {/* Erreur */}
        {!loading && error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        {/* Liste vide */}
        {!loading && !error && evaluations.length === 0 && (
          <div className="rounded-2xl border border-dashed border-blue-200 bg-white px-6 py-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-500">
              <ClipboardIcon />
            </div>
            <p className="font-semibold text-[#123B82]">
              Aucune évaluation disponible
            </p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              Elles apparaissent ici dès qu'une formation en cours en comporte
              une.
            </p>
          </div>
        )}

        {/* Liste */}
        {!loading && !error && evaluations.length > 0 && (
          <>
            <p className="mb-3 text-sm font-medium text-slate-500">
              {evaluations.length} évaluation
              {evaluations.length > 1 ? "s" : ""} à passer
            </p>

            <ul className="space-y-3">
              {evaluations.map((evalItem) => (
                <li
                  key={evalItem.id_evaluation}
                  className="group flex flex-col gap-4 rounded-2xl border border-white bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                      <ClipboardIcon size={22} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#123B82]">
                        {evalItem.titre}
                      </p>

                      {evalItem.formation_titre && (
                        <p className="mt-0.5 text-sm text-slate-500">
                          Formation : {evalItem.formation_titre}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap gap-2">
                        {evalItem.duree_minutes && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                            <ClockIcon />
                            {evalItem.duree_minutes} min
                          </span>
                        )}

                        {evalItem.note_min_reussite != null && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-medium text-cyan-700">
                            <TargetIcon />
                            Réussite dès {evalItem.note_min_reussite}/20
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:from-blue-700 hover:to-blue-600"
                    onClick={() =>
                      navigate(`/evaluations/${evalItem.id_evaluation}/passer`)
                    }
                  >
                    Passer l'évaluation
                    <ArrowIcon />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}