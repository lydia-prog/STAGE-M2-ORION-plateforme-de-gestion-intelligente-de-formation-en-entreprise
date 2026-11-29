import React, { useState, useMemo } from "react";
import AdminSidebar from "../../components/admin/AdminSidebar";

// Données mockées
const MOCK_USERS = [
  { id: "u1", name: "Rasoa Hery" },
  { id: "u2", name: "Andry Rakoto" },
  { id: "u3", name: "Fara Ny" },
  { id: "u4", name: "Miora Raz" },
];
const MOCK_FORMATIONS = [
  { id: "f1", title: "Sécurité incendie" },
  { id: "f2", title: "RGPD & protection des données" },
  { id: "f3", title: "Onboarding nouvel employé" },
];
const MOCK_ASSIGNMENTS = [
  { id: "a1", userId: "u1", userName: "Rasoa Hery", formationId: "f1", formationTitle: "Sécurité incendie", dueDate: "2026-09-01", status: "en_cours", progress: 45 },
  { id: "a2", userId: "u2", userName: "Andry Rakoto", formationId: "f2", formationTitle: "RGPD & protection des données", dueDate: "2026-08-20", status: "en_retard", progress: 10 },
  { id: "a3", userId: "u3", userName: "Fara Ny", formationId: "f3", formationTitle: "Onboarding nouvel employé", dueDate: "2026-08-30", status: "terminee", progress: 100 },
];

export default function AssignmentListPage() {
  const [assignments, setAssignments] = useState(MOCK_ASSIGNMENTS);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  // États de filtres
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [userFilter, setUserFilter] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // États pour modal/notification
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [notification, setNotification] = useState(null);

  // Handlers
  const handleCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const handleEdit = (assignment) => {
    setEditing(assignment);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    setDeleteTargetId(id);
  };

  const confirmDelete = () => {
    if (!deleteTargetId) return;
    setAssignments((prev) => prev.filter((a) => a.id !== deleteTargetId));
    setDeleteTargetId(null);
    setNotification("Affectation supprimée avec succès ✅");
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSubmit = (data) => {
    const user = MOCK_USERS.find((u) => u.id === data.userId);
    const formation = MOCK_FORMATIONS.find((f) => f.id === data.formationId);

    if (data.id) {
      // Édition
      setAssignments((prev) =>
        prev.map((a) =>
          a.id === data.id
            ? {
                ...a,
                ...data,
                userName: user?.name || a.userName,
                formationTitle: formation?.title || a.formationTitle,
              }
            : a
        )
      );
      setNotification("Affectation mise à jour ✅");
    } else {
      // Création
      const newAssignment = {
        id: `a${Date.now()}`,
        userId: data.userId,
        userName: user?.name || "Inconnu",
        formationId: data.formationId,
        formationTitle: formation?.title || "Inconnu",
        dueDate: data.dueDate,
        status: "en_cours",
        progress: 0,
      };
      setAssignments((prev) => [...prev, newAssignment]);
      setNotification("Nouvelle affectation créée ✅");
    }
    setTimeout(() => setNotification(null), 3000);
    setShowForm(false);
    setEditing(null);
  };

  // Statistiques
  const stats = useMemo(() => {
    const total = assignments.length;
    const enCours = assignments.filter((a) => a.status === "en_cours").length;
    const enRetard = assignments.filter((a) => a.status === "en_retard").length;
    const terminees = assignments.filter((a) => a.status === "terminee").length;
    return { total, enCours, enRetard, terminees };
  }, [assignments]);

  // Filtrage + recherche
  const filteredAssignments = useMemo(() => {
    return assignments.filter((a) => {
      const matchSearch =
        a.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.formationTitle.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === "all" || a.status === statusFilter;
      const matchUser = userFilter === "all" || a.userId === userFilter;
      return matchSearch && matchStatus && matchUser;
    });
  }, [assignments, searchQuery, statusFilter, userFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredAssignments.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAssignments.slice(start, start + itemsPerPage);
  }, [filteredAssignments, currentPage]);

  // Reset page quand filtres changent
  useMemo(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, userFilter]);

  // Render tableau
  const renderTable = () => {
    if (paginatedData.length === 0) {
      return (
        <div className="py-16 text-center">
          <p className="text-sm text-gray-500">
            {searchQuery || statusFilter !== "all" || userFilter !== "all"
              ? "Aucune affectation ne correspond à ces critères."
              : "Aucune affectation disponible."}
          </p>
          {!searchQuery && statusFilter === "all" && userFilter === "all" && (
            <button
              onClick={handleCreate}
              className="mt-4 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
            >
              + Créer une affectation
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
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Employé
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Formation
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Date limite
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Statut
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Progression
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {paginatedData.map((assignment) => {
              const statusConfig = {
                en_cours: { label: "En cours", color: "bg-blue-100 text-blue-800", dot: "bg-blue-500" },
                en_retard: { label: "En retard", color: "bg-red-100 text-red-800", dot: "bg-red-500" },
                terminee: { label: "Terminée", color: "bg-emerald-100 text-emerald-800", dot: "bg-emerald-500" },
              };
              const config = statusConfig[assignment.status];

              return (
                <tr key={assignment.id} className="transition hover:bg-indigo-50/50 group">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {assignment.userName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {assignment.formationTitle}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {new Date(assignment.dueDate).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${config.color}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
                      {config.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full transition-all"
                          style={{ width: `${assignment.progress}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-600">{assignment.progress}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(assignment)}
                        className="rounded p-1 text-gray-400 transition hover:bg-indigo-100 hover:text-indigo-700"
                        aria-label="Modifier"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(assignment.id)}
                        className="rounded p-1 text-gray-400 transition hover:bg-red-100 hover:text-red-600"
                        aria-label="Supprimer"
                      >
                        🗑️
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
    <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto p-6">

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
              📋 Affectations
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Gérez les formations assignées à vos employés
            </p>
          </div>
          {!showForm && (
            <button
              onClick={handleCreate}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              <span className="text-lg">+</span> Nouvelle affectation
            </button>
          )}
        </div>

        {/* PANNEAU STATISTIQUES */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Total</p>
            <p className="mt-1 text-2xl font-bold text-gray-800">{stats.total}</p>
          </div>
          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-blue-600">En cours</p>
            <p className="mt-1 text-2xl font-bold text-blue-700">{stats.enCours}</p>
          </div>
          <div className="rounded-xl border border-red-100 bg-red-50/60 p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-red-600">En retard</p>
            <p className="mt-1 text-2xl font-bold text-red-700">{stats.enRetard}</p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-emerald-600">Terminées</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">{stats.terminees}</p>
          </div>
        </div>

        {/* FORMULAIRE */}
        {showForm && (
          <div className="mb-6 rounded-xl border border-gray-200/80 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-800">
              {editing ? "Modifier l'affectation" : "Nouvelle affectation"}
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const formData = new FormData(form);
                const userId = formData.get("userId");
                const formationId = formData.get("formationId");
                const dueDate = formData.get("dueDate");
                if (!userId || !formationId || !dueDate) return;
                const data = {
                  id: editing?.id,
                  userId,
                  formationId,
                  dueDate,
                };
                handleSubmit(data);
              }}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="userId" className="block text-sm font-medium text-gray-700">
                    Employé
                  </label>
                  <select
                    id="userId"
                    name="userId"
                    defaultValue={editing?.userId || ""}
                    required
                    className="mt-1 block w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  >
                    <option value="">Sélectionner un employé</option>
                    {MOCK_USERS.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="formationId" className="block text-sm font-medium text-gray-700">
                    Formation
                  </label>
                  <select
                    id="formationId"
                    name="formationId"
                    defaultValue={editing?.formationId || ""}
                    required
                    className="mt-1 block w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  >
                    <option value="">Sélectionner une formation</option>
                    {MOCK_FORMATIONS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700">
                    Date limite
                  </label>
                  <input
                    type="date"
                    id="dueDate"
                    name="dueDate"
                    defaultValue={editing?.dueDate || ""}
                    required
                    className="mt-1 block w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditing(null);
                  }}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  {editing ? "Mettre à jour" : "Créer"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* BARRE DE FILTRES */}
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-gray-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par employé ou formation..."
            className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none sm:max-w-xs"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none sm:w-auto"
          >
            <option value="all">Tous les statuts</option>
            <option value="en_cours">En cours</option>
            <option value="en_retard">En retard</option>
            <option value="terminee">Terminée</option>
          </select>
          <select
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none sm:w-auto"
          >
            <option value="all">Tous les employés</option>
            {MOCK_USERS.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
          {(searchQuery || statusFilter !== "all" || userFilter !== "all") && (
            <button
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
                setUserFilter("all");
              }}
              className="text-sm font-medium text-indigo-600 underline-offset-2 transition hover:text-indigo-800 hover:underline sm:ml-auto"
            >
              Réinitialiser
            </button>
          )}
        </div>

        {/* TABLEAU */}
        <div className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm">
          {renderTable()}

          {/* PAGINATION */}
          {filteredAssignments.length > 0 && (
            <div className="flex items-center justify-between border-t border-gray-200 px-6 py-3">
              <p className="text-sm text-gray-500">
                Affichage de <span className="font-medium text-gray-700">{(currentPage - 1) * itemsPerPage + 1}</span> à{" "}
                <span className="font-medium text-gray-700">
                  {Math.min(currentPage * itemsPerPage, filteredAssignments.length)}
                </span>{" "}
                sur <span className="font-medium text-gray-700">{filteredAssignments.length}</span> résultats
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
      </main>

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
                Êtes-vous sûr de vouloir supprimer cette affectation ? Cette action est irréversible.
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
    </div>
  );
}