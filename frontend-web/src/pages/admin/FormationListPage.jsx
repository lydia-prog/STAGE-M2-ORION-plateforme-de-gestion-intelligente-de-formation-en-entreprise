import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Petite photo (tableau) : image ou lettre colorée si pas de photo / image introuvable
function Vignette({ image, titre, sizeClass = "h-10 w-10", textClass = "text-sm" }) {
  const [erreur, setErreur] = useState(false);

  if (image && !erreur) {
    return (
      <img
        src={`${API_BASE}${image}`}
        alt={titre}
        onError={() => setErreur(true)}
        className={`${sizeClass} shrink-0 rounded-lg border border-gray-200 object-cover`}
      />
    );
  }

  return (
    <div
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-lg bg-indigo-100 ${textClass} font-semibold text-indigo-600`}
    >
      {titre?.charAt(0)?.toUpperCase() || "?"}
    </div>
  );
}

// Grande photo de couverture (fenêtre "Voir")
function Couverture({ image, titre }) {
  const [erreur, setErreur] = useState(false);

  if (image && !erreur) {
    return (
      <img
        src={`${API_BASE}${image}`}
        alt={titre}
        onError={() => setErreur(true)}
        className="h-48 w-full object-cover"
      />
    );
  }

  return (
    <div className="flex h-48 w-full items-center justify-center bg-gradient-to-br from-indigo-500 to-indigo-700 text-6xl font-bold text-white/90">
      {titre?.charAt(0)?.toUpperCase() || "?"}
    </div>
  );
}

// Petite carte d'information avec icône
function InfoCard({ icone, label, valeur, couleur = "text-gray-800" }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-lg shadow-sm ring-1 ring-gray-200">
        {icone}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">{label}</p>
        <p className={`truncate text-sm font-semibold ${couleur}`}>{valeur}</p>
      </div>
    </div>
  );
}

export default function FormationListPage() {
  const navigate = useNavigate();

  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Modal de suppression
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [notification, setNotification] = useState(null);

  // Modal "Voir"
  const [viewTarget, setViewTarget] = useState(null);

  useEffect(() => {
    fetchFormations();
  }, []);

  // Fermer la fenêtre "Voir" avec la touche Échap
  useEffect(() => {
    if (!viewTarget) return;
    const onKey = (e) => {
      if (e.key === "Escape") setViewTarget(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewTarget]);

  async function fetchFormations() {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch(`${API_BASE}/formations`);
      if (!res.ok) throw new Error("Impossible de charger les formations.");
      const data = await res.json();

      // Le backend renvoie id_formation -> on le remappe en id
      const mapped = data.map((f) => ({
        ...f,
        id: f.id_formation,
        dateCreation: f.date_creation,
      }));
      setFormations(mapped);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Handlers
  const handleDelete = (id) => {
    setDeleteTargetId(id);
  };

  const confirmDelete = async () => {
    if (deleteTargetId === null) return;
    try {
      const res = await fetch(`${API_BASE}/formations/${deleteTargetId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Échec de la suppression.");
      setFormations((prev) => prev.filter((f) => f.id !== deleteTargetId));
      setNotification("Formation supprimée avec succès ✅");
    } catch (err) {
      setNotification("Erreur lors de la suppression ❌");
    } finally {
      setDeleteTargetId(null);
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const handleEdit = (id) => {
    navigate(`/admin/formations/${id}`);
  };

  const handleView = (formation) => {
    setViewTarget(formation);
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
    const total = formations.length;
    const interne = formations.filter((f) => f.type === "Interne").length;
    const externe = formations.filter((f) => f.type === "Externe").length;
    const active = formations.filter((f) => f.statut === "Active").length;
    return { total, interne, externe, active };
  }, [formations]);

  // Filtrage + Recherche + Tri
  const processedFormations = useMemo(() => {
    let filtered = formations.filter((f) => {
      const matchSearch = f.titre.toLowerCase().includes(search.trim().toLowerCase());
      const matchType = typeFilter === "all" || f.type === typeFilter;
      const matchStatus = statusFilter === "all" || f.statut === statusFilter;
      return matchSearch && matchType && matchStatus;
    });

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        if (typeof aVal === "string") {
          return sortConfig.direction === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }
        return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
      });
    }

    return filtered;
  }, [formations, search, typeFilter, statusFilter, sortConfig]);

  // Pagination
  const totalPages = Math.ceil(processedFormations.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return processedFormations.slice(start, start + itemsPerPage);
  }, [processedFormations, currentPage]);

  // Retour à la page 1 quand les filtres changent
  useEffect(() => {
    setCurrentPage(1);
  }, [search, typeFilter, statusFilter]);

  // La durée est stockée en heures en base
  const formatDuree = (heures) => {
    if (!heures) return "0h";
    return `${heures}h`;
  };

  const formatDate = (valeur) => {
    if (!valeur) return "—";
    const d = new Date(valeur);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Tableau
  const renderTable = () => {
    if (loading) {
      return <p className="py-16 text-center text-sm text-gray-500">Chargement des formations...</p>;
    }

    if (loadError) {
      return (
        <div className="py-16 text-center">
          <p className="text-sm text-red-600">{loadError}</p>
          <button
            onClick={fetchFormations}
            className="mt-3 text-sm font-medium text-indigo-600 hover:underline"
          >
            Réessayer
          </button>
        </div>
      );
    }

    if (paginatedData.length === 0) {
      return (
        <div className="py-16 text-center">
          <p className="text-sm text-gray-500">
            {search || typeFilter !== "all" || statusFilter !== "all"
              ? "Aucune formation ne correspond à ces critères."
              : "Aucune formation disponible. Utilise le bouton \"+ Nouvelle formation\" en haut pour en créer une."}
          </p>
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
                { key: "type", label: "Type" },
                { key: "duree", label: "Durée (h)" },
                { key: "places_totales", label: "Places" },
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
            {paginatedData.map((formation) => (
              <tr
                key={formation.id}
                className="transition hover:bg-indigo-50/50 group"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <Vignette image={formation.image} titre={formation.titre} />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-900">
                        {formation.titre}
                      </span>
                      <span className="text-xs text-gray-500 truncate max-w-[200px]">
                        {formation.description}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      formation.type === "Interne"
                        ? "bg-indigo-100 text-indigo-800"
                        : "bg-orange-100 text-orange-800"
                    }`}
                  >
                    {formation.type}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {formatDuree(formation.duree)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span
                    className={
                      formation.places_prises >= formation.places_totales
                        ? "font-medium text-red-600"
                        : "text-gray-700"
                    }
                  >
                    {formation.places_prises ?? 0} / {formation.places_totales ?? 0}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      formation.statut === "Active"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        formation.statut === "Active" ? "bg-emerald-500" : "bg-gray-400"
                      }`}
                    />
                    {formation.statut}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      onClick={() => handleView(formation)}
                      title="Voir"
                      aria-label="Voir"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 transition hover:bg-sky-100 hover:text-sky-700"
                    >
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                        <path d="M2 12C4 7 8 4 12 4C16 4 20 7 22 12C20 17 16 20 12 20C8 20 4 17 2 12Z" />
                        <circle cx="12" cy="12" r="3.2" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleEdit(formation.id)}
                      title="Modifier"
                      aria-label="Modifier"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 transition hover:bg-indigo-100 hover:text-indigo-700"
                    >
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 17.5L3 21L6.5 20L18 8.5L15.5 6L4 17.5Z" />
                        <path d="M14 7.5L16.5 10" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(formation.id)}
                      title="Supprimer"
                      aria-label="Supprimer"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-red-600 transition hover:bg-red-100"
                    >
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="7" x2="19" y2="7" />
                        <path d="M7 7L8 20C8 20.8 8.7 21.5 9.5 21.5H14.5C15.3 21.5 16 20.8 16 20L17 7" />
                        <path d="M9.5 7L10 4H14L14.5 7" />
                        <line x1="10.5" y1="10.5" x2="10.5" y2="18" />
                        <line x1="13.5" y1="10.5" x2="13.5" y2="18" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Données calculées pour la fenêtre "Voir"
  const placesTotales = viewTarget?.places_totales ?? 0;
  const placesPrises = viewTarget?.places_prises ?? 0;
  const placesRestantes = Math.max(placesTotales - placesPrises, 0);
  const pourcentage =
    placesTotales > 0 ? Math.min(100, Math.round((placesPrises / placesTotales) * 100)) : 0;
  const complet = placesTotales > 0 && placesPrises >= placesTotales;

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">

        {/* Notification */}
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
              📚 Formations
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Gérez l'intégralité de votre catalogue de formations
            </p>
          </div>
          <button
            onClick={() => navigate("/admin/formations/nouvelle")}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <span className="text-lg">+</span> Nouvelle formation
          </button>
        </div>

        {/* STATISTIQUES */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-sm transition hover:shadow-md">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Total</p>
            <p className="mt-1 text-2xl font-bold text-gray-800">{stats.total}</p>
          </div>
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-600">Interne</p>
            <p className="mt-1 text-2xl font-bold text-indigo-700">{stats.interne}</p>
          </div>
          <div className="rounded-xl border border-orange-100 bg-orange-50/60 p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-orange-600">Externe</p>
            <p className="mt-1 text-2xl font-bold text-orange-700">{stats.externe}</p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-emerald-600">Actives</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">{stats.active}</p>
          </div>
        </div>

        {/* FILTRES */}
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-gray-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par titre..."
            className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none sm:max-w-xs"
          />

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none sm:w-auto"
          >
            <option value="all">Tous les types</option>
            <option value="Interne">Interne</option>
            <option value="Externe">Externe</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none sm:w-auto"
          >
            <option value="all">Tous les statuts</option>
            <option value="Active">Actif</option>
            <option value="Inactive">Inactif</option>
          </select>

          {(search || typeFilter !== "all" || statusFilter !== "all") && (
            <button
              onClick={() => {
                setSearch("");
                setTypeFilter("all");
                setStatusFilter("all");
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
          {!loading && !loadError && processedFormations.length > 0 && (
            <div className="flex items-center justify-between border-t border-gray-200 px-6 py-3">
              <p className="text-sm text-gray-500">
                Affichage de <span className="font-medium text-gray-700">{(currentPage - 1) * itemsPerPage + 1}</span> à{" "}
                <span className="font-medium text-gray-700">
                  {Math.min(currentPage * itemsPerPage, processedFormations.length)}
                </span>{" "}
                sur <span className="font-medium text-gray-700">{processedFormations.length}</span> résultats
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
                Êtes-vous sûr de vouloir supprimer cette formation ? Cette action est irréversible.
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

      {/* MODAL "VOIR" — fiche détaillée de la formation */}
      {viewTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm animate-in fade-in"
          onClick={() => setViewTarget(null)}
        >
          <div
            className="w-full max-w-lg animate-in slide-in-from-bottom-5 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="overflow-hidden rounded-2xl bg-white shadow-2xl">

              {/* Photo de couverture + bouton fermer */}
              <div className="relative">
                <Couverture image={viewTarget.image} titre={viewTarget.titre} />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 to-transparent" />
                <button
                  onClick={() => setViewTarget(null)}
                  aria-label="Fermer"
                  className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow transition hover:bg-white hover:text-gray-900"
                >
                  ✕
                </button>
              </div>

              <div className="p-6">
                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      viewTarget.type === "Interne"
                        ? "bg-indigo-100 text-indigo-800"
                        : "bg-orange-100 text-orange-800"
                    }`}
                  >
                    {viewTarget.type}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      viewTarget.statut === "Active"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        viewTarget.statut === "Active" ? "bg-emerald-500" : "bg-gray-400"
                      }`}
                    />
                    {viewTarget.statut}
                  </span>
                </div>

                {/* Titre + description */}
                <h3 className="mt-3 text-xl font-bold text-gray-900">{viewTarget.titre}</h3>
                <p className="mt-1.5 max-h-28 overflow-y-auto text-sm leading-relaxed text-gray-600">
                  {viewTarget.description || "Aucune description."}
                </p>

                {/* Informations */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <InfoCard icone="⏱️" label="Durée" valeur={formatDuree(viewTarget.duree)} />
                  <InfoCard
                    icone="👥"
                    label="Places restantes"
                    valeur={complet ? "Complet" : `${placesRestantes}`}
                    couleur={complet ? "text-red-600" : "text-gray-800"}
                  />
                  <InfoCard icone="📅" label="Créée le" valeur={formatDate(viewTarget.dateCreation)} />
                  <InfoCard icone="🏷️" label="Référence" valeur={`#${viewTarget.id}`} />
                </div>

                {/* Barre de remplissage des places */}
                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-gray-500">Places occupées</span>
                    <span className={`font-semibold ${complet ? "text-red-600" : "text-gray-700"}`}>
                      {placesPrises} / {placesTotales} ({pourcentage}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className={`h-full rounded-full transition-all ${
                        complet ? "bg-red-500" : "bg-indigo-500"
                      }`}
                      style={{ width: `${pourcentage}%` }}
                    />
                  </div>
                </div>

                {/* Boutons */}
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    onClick={() => setViewTarget(null)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                  >
                    Fermer
                  </button>
                  <button
                    onClick={() => {
                      const id = viewTarget.id;
                      setViewTarget(null);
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
        </div>
      )}
    </AdminLayout>
  );
}