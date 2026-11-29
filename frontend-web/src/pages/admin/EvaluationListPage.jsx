import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Icônes SVG
function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-gray-400">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function EmptyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-12 w-12 text-indigo-400">
      <path d="m9 11 3 3L22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="M7.5 12C8.7 9.5 10.2 8.3 12 8.3C13.8 8.3 15.3 9.5 16.5 12C15.3 14.5 13.8 15.7 12 15.7C10.2 15.7 8.7 14.5 7.5 12Z" />
      <circle cx="12" cy="12" r="1.6" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="M9 15.5L8.5 17.5L10.5 17L17 10.5L15 8.5L8.5 15L9 15.5Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor">
      <path d="M9.5 3.5H14.5L15.3 5.5H19V7.5H5V5.5H8.7L9.5 3.5Z" />
      <path d="M6 8.5H18L17.1 20C17 21 16.2 21.8 15.1 21.8H8.9C7.8 21.8 7 21 6.9 20L6 8.5Z" />
      <rect x="10.2" y="11" width="1.5" height="7" fill="var(--surface-2, #fff)" />
      <rect x="12.3" y="11" width="1.5" height="7" fill="var(--surface-2, #fff)" />
    </svg>
  );
}

const STATUT_LABELS = {
  brouillon: { label: "Brouillon", classes: "bg-gray-100 text-gray-600", dot: "bg-gray-400" },
  publie: { label: "Publiée", classes: "bg-emerald-100 text-emerald-800", dot: "bg-emerald-500" },
  archive: { label: "Archivée", classes: "bg-amber-100 text-amber-800", dot: "bg-amber-500" },
};

export default function EvaluationListPage() {
  const navigate = useNavigate();

  const [evaluations, setEvaluations] = useState([]);
  const [formationsMap, setFormationsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // États filtres/tri/pagination
  const [search, setSearch] = useState("");
  const [statutFilter, setStatutFilter] = useState("all");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Modal et notification
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [notification, setNotification] = useState(null);

  // État pour le modal "Voir" (aperçu en lecture seule, avec les questions)
  const [viewTarget, setViewTarget] = useState(null);
  const [viewQuestions, setViewQuestions] = useState(null); // null = en chargement
  const [viewError, setViewError] = useState(false);

  // --- Chargement des données ---
  const fetchEvaluations = async () => {
    setLoading(true);
    setError(null);
    try {
      const [evalRes, formRes] = await Promise.all([
        fetch(`${API_URL}/evaluations`),
        fetch(`${API_URL}/formations`),
      ]);
      if (!evalRes.ok) throw new Error("Erreur lors du chargement des évaluations");
      const evalData = await evalRes.json();
      const formData = formRes.ok ? await formRes.json() : [];

      const map = {};
      formData.forEach((f) => {
        map[f.id_formation] = f.titre;
      });

      setFormationsMap(map);
      setEvaluations(evalData);
    } catch (err) {
      setError(err.message || "Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvaluations();
  }, []);

  // Handlers
  const handleDelete = (id) => {
    setDeleteTargetId(id);
  };

  const confirmDelete = async () => {
    if (deleteTargetId === null) return;
    try {
      const res = await fetch(`${API_URL}/evaluations/${deleteTargetId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Échec de la suppression");
      setEvaluations((prev) => prev.filter((e) => e.id_evaluation !== deleteTargetId));
      setNotification("Évaluation supprimée avec succès ✅");
    } catch (err) {
      setNotification("Erreur lors de la suppression ❌");
    } finally {
      setDeleteTargetId(null);
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const handleEdit = (id) => {
    navigate(`/admin/evaluations/${id}`);
  };

  // Ouvre l'aperçu et charge les questions de l'évaluation
  const handleView = async (evaluation) => {
    setViewTarget(evaluation);
    setViewQuestions(null);
    setViewError(false);
    try {
      const res = await fetch(`${API_URL}/evaluations/${evaluation.id_evaluation}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setViewQuestions(data.questions || []);
    } catch {
      setViewError(true);
      setViewQuestions([]);
    }
  };

  const closeView = () => {
    setViewTarget(null);
    setViewQuestions(null);
    setViewError(false);
  };

  const handleSort = (key) => {
    if (!key) return;
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  // Statistiques
  const stats = useMemo(() => {
    const total = evaluations.length;
    const publie = evaluations.filter((e) => e.statut === "publie").length;
    const brouillon = evaluations.filter((e) => e.statut === "brouillon").length;
    const archive = evaluations.filter((e) => e.statut === "archive").length;
    return { total, publie, brouillon, archive };
  }, [evaluations]);

  // Filtrage + Recherche + Tri
  const processedEvaluations = useMemo(() => {
    let filtered = evaluations.filter((e) => {
      const formationNom = formationsMap[e.id_formation] || "";
      const matchSearch =
        e.titre.toLowerCase().includes(search.trim().toLowerCase()) ||
        formationNom.toLowerCase().includes(search.trim().toLowerCase());
      const matchStatut = statutFilter === "all" || e.statut === statutFilter;
      return matchSearch && matchStatut;
    });

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aVal = a[sortConfig.key] ?? "";
        const bVal = b[sortConfig.key] ?? "";
        if (typeof aVal === "string") {
          return sortConfig.direction === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }
        return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
      });
    }

    return filtered;
  }, [evaluations, search, statutFilter, sortConfig, formationsMap]);

  // Pagination
  const totalPages = Math.ceil(processedEvaluations.length / itemsPerPage) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return processedEvaluations.slice(start, start + itemsPerPage);
  }, [processedEvaluations, currentPage]);

  // Retour à la première page quand les filtres changent
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statutFilter]);

  // Render du tableau
  const renderTable = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-sm font-medium text-gray-500">Chargement des évaluations...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-sm font-medium text-red-600">{error}</p>
          <button
            onClick={fetchEvaluations}
            className="mt-4 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            Réessayer
          </button>
        </div>
      );
    }

    if (paginatedData.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50">
            <EmptyIcon />
          </div>
          <p className="text-sm font-medium text-gray-700">
            {search || statutFilter !== "all"
              ? "Aucune évaluation ne correspond à ces critères."
              : "Aucune évaluation disponible."}
          </p>
          {!search && statutFilter === "all" && (
            <button
              onClick={() => navigate("/admin/evaluations/nouvelle")}
              className="mt-4 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              + Créer une évaluation
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {[
                { key: "titre", label: "Titre" },
                { key: "duree_minutes", label: "Durée (min)" },
                { key: "statut", label: "Statut" },
              ].map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 cursor-pointer hover:text-indigo-700 transition select-none"
                  onClick={() => handleSort(col.key)}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {sortConfig.key === col.key && (
                      <span className="text-indigo-600">
                        {sortConfig.direction === "asc" ? "↑" : "↓"}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              <th scope="col" className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {paginatedData.map((evaluation) => {
              const statutInfo = STATUT_LABELS[evaluation.statut] || STATUT_LABELS.brouillon;
              return (
                <tr
                  key={evaluation.id_evaluation}
                  className="transition hover:bg-indigo-50/50 group"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-900">
                        {evaluation.titre}
                      </span>
                      <span className="text-xs text-gray-500 truncate max-w-[200px]">
                        {evaluation.description}
                      </span>
                      {evaluation.id_formation && (
                        <span className="text-xs text-gray-400 mt-0.5">
                          Formation : {formationsMap[evaluation.id_formation] || `#${evaluation.id_formation}`}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {evaluation.duree_minutes ? `${evaluation.duree_minutes} min` : "—"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${statutInfo.classes}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${statutInfo.dot}`} />
                      {statutInfo.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleView(evaluation)}
                        title="Voir"
                        aria-label="Voir"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-gray-700 transition hover:bg-sky-100 hover:text-sky-700"
                      >
                        <EyeIcon />
                      </button>
                      <button
                        onClick={() => handleEdit(evaluation.id_evaluation)}
                        title="Modifier"
                        aria-label="Modifier"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-gray-700 transition hover:bg-indigo-100 hover:text-indigo-700"
                      >
                        <EditIcon />
                      </button>
                      <button
                        onClick={() => handleDelete(evaluation.id_evaluation)}
                        title="Supprimer"
                        aria-label="Supprimer"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-red-600 transition hover:bg-red-100"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">

        {/* Notification Toast */}
        {notification && (
          <div className="fixed right-6 top-6 z-50 animate-in slide-in-from-top-5 fade-in duration-300">
            <div className="rounded-xl bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-800 shadow-lg ring-1 ring-emerald-600/20 backdrop-blur-sm">
              {notification}
            </div>
          </div>
        )}

        {/* EN-TÊTE */}
        <div className="mb-8 flex flex-col items-start justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200/80 sm:flex-row sm:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-gray-900">
              📝 Évaluations
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Gérez les évaluations rattachées aux formations
            </p>
          </div>
          <button
            onClick={() => navigate("/admin/evaluations/nouvelle")}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <span className="text-lg">+</span> Nouvelle évaluation
          </button>
        </div>

        {/* PANNEAU STATISTIQUES */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Total</p>
            <p className="mt-1 text-2xl font-bold text-gray-800">{stats.total}</p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-emerald-600">Publiées</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">{stats.publie}</p>
          </div>
          <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-600">Brouillons</p>
            <p className="mt-1 text-2xl font-bold text-gray-700">{stats.brouillon}</p>
          </div>
          <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-amber-600">Archivées</p>
            <p className="mt-1 text-2xl font-bold text-amber-700">{stats.archive}</p>
          </div>
        </div>

        {/* BARRE DE FILTRES */}
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-gray-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
              <SearchIcon />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un titre ou une formation..."
              className="w-full rounded-lg border border-gray-300 bg-gray-50 py-2 pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>

          <select
            value={statutFilter}
            onChange={(e) => setStatutFilter(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none sm:w-auto"
          >
            <option value="all">Tous les statuts</option>
            <option value="brouillon">Brouillon</option>
            <option value="publie">Publiée</option>
            <option value="archive">Archivée</option>
          </select>

          {(search || statutFilter !== "all") && (
            <button
              onClick={() => {
                setSearch("");
                setStatutFilter("all");
                setSortConfig({ key: null, direction: "asc" });
              }}
              className="text-sm font-medium text-indigo-600 underline-offset-2 transition hover:text-indigo-800 hover:underline sm:ml-auto"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>

        {/* TABLEAU */}
        <div className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm">
          {renderTable()}

          {/* PAGINATION */}
          {!loading && !error && processedEvaluations.length > 0 && (
            <div className="flex items-center justify-between border-t border-gray-200 px-6 py-3">
              <p className="text-sm text-gray-500">
                Affichage de <span className="font-medium text-gray-700">{(currentPage - 1) * itemsPerPage + 1}</span> à{" "}
                <span className="font-medium text-gray-700">
                  {Math.min(currentPage * itemsPerPage, processedEvaluations.length)}
                </span>{" "}
                sur <span className="font-medium text-gray-700">{processedEvaluations.length}</span> résultats
              </p>
              <div className="flex gap-1">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="rounded-lg border border-gray-300 px-3 py-1 text-sm text-gray-600 transition hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Précédent
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    onClick={() => setCurrentPage(num)}
                    className={`rounded-lg px-3 py-1 text-sm transition ${
                      currentPage === num
                        ? "bg-indigo-600 text-white"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {num}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-gray-300 px-3 py-1 text-sm text-gray-600 transition hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODAL DE SUPPRESSION */}
      {deleteTargetId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md animate-in slide-in-from-bottom-5 duration-200">
            <div className="rounded-2xl bg-white p-6 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600">
                  ⚠️
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Confirmer la suppression</h3>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Êtes-vous sûr de vouloir supprimer cette évaluation ? Cette action est irréversible.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setDeleteTargetId(null)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  onClick={confirmDelete}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                >
                  Oui, supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL "VOIR" — aperçu en lecture seule avec les questions */}
      {viewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-2xl animate-in slide-in-from-bottom-5 duration-200">
            <div className="rounded-2xl bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{viewTarget.titre}</h3>
                  <p className="mt-1 text-sm text-gray-500">{viewTarget.description || "Aucune description."}</p>
                  {viewTarget.id_formation && (
                    <p className="mt-1 text-xs text-gray-400">
                      Formation : {formationsMap[viewTarget.id_formation] || `#${viewTarget.id_formation}`}
                    </p>
                  )}
                </div>
                <button
                  onClick={closeView}
                  aria-label="Fermer"
                  className="rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Statut</p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {(STATUT_LABELS[viewTarget.statut] || STATUT_LABELS.brouillon).label}
                  </p>
                </div>
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Durée</p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {viewTarget.duree_minutes ? `${viewTarget.duree_minutes} min` : "—"}
                  </p>
                </div>
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Questions</p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {viewQuestions === null ? "…" : viewQuestions.length}
                  </p>
                </div>
              </div>

              {/* Liste des questions */}
              <div className="mt-5">
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-400">
                  Questions de l'évaluation
                </p>
                <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                  {viewQuestions === null ? (
                    <p className="text-sm text-gray-500">Chargement des questions...</p>
                  ) : viewError ? (
                    <p className="text-sm text-red-600">Impossible de charger les questions.</p>
                  ) : viewQuestions.length === 0 ? (
                    <p className="text-sm text-gray-500">Cette évaluation ne contient aucune question.</p>
                  ) : (
                    viewQuestions.map((q, index) => (
                      <div key={q.id_question} className="rounded-lg border border-gray-200 p-3">
                        <p className="text-sm font-medium text-gray-900">
                          {index + 1}. {q.enonce}
                        </p>
                        <ul className="mt-2 space-y-1">
                          {(q.options || []).map((opt) => (
                            <li
                              key={opt.id_option}
                              className={`flex items-center gap-2 rounded px-2 py-1 text-sm ${
                                opt.est_correcte
                                  ? "bg-emerald-50 font-medium text-emerald-800"
                                  : "text-gray-600"
                              }`}
                            >
                              <span className="w-4 text-center">{opt.est_correcte ? "✓" : "•"}</span>
                              {opt.texte_option}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={closeView}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Fermer
                </button>
                <button
                  onClick={() => {
                    const id = viewTarget.id_evaluation;
                    closeView();
                    handleEdit(id);
                  }}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  Modifier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}