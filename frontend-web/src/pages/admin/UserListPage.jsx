import { useState, useMemo, useEffect, useRef } from "react";
import AdminLayout from "../../components/admin/AdminLayout";

// ==== Config API ====
const API_URL = "http://localhost:8000"; // adapte selon ton backend

function getToken() {
  return localStorage.getItem("token");
}

async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...options.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erreur serveur");
  }
  return res.status === 204 ? null : res.json();
}

const userService = {
  list: () => apiRequest("/admin/users/"),
  create: (data) => apiRequest("/admin/users/", { method: "POST", body: JSON.stringify(data) }),
  deletePhoto: (id) => apiRequest(`/users/${id}/photo`, { method: "DELETE" }),
  // Upload en multipart : pas de Content-Type JSON ici
  uploadPhoto: async (id, file) => {
    const body = new FormData();
    body.append("file", file);
    const res = await fetch(`${API_URL}/users/${id}/photo`, {
      method: "POST",
      headers: { Authorization: `Bearer ${getToken()}` },
      body,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "Échec de l'envoi de la photo");
    }
    return res.json();
  },
};

const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2 Mo

// ==== Rôles (affichage en lecture seule) ====
const ROLES = {
  admin: {
    label: "Admin",
    badge: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
    dot: "bg-indigo-500",
    avatar: "bg-indigo-100 text-indigo-700",
  },
  rh: {
    label: "RH",
    badge: "bg-sky-50 text-sky-700 ring-sky-600/20",
    dot: "bg-sky-500",
    avatar: "bg-sky-100 text-sky-700",
  },
  apprenant: {
    label: "Apprenant",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    dot: "bg-emerald-500",
    avatar: "bg-emerald-100 text-emerald-700",
  },
};

const FALLBACK_ROLE = {
  label: "Inconnu",
  badge: "bg-gray-100 text-gray-700 ring-gray-500/20",
  dot: "bg-gray-400",
  avatar: "bg-gray-100 text-gray-600",
};

function getRole(role) {
  return ROLES[role] || { ...FALLBACK_ROLE, label: role || FALLBACK_ROLE.label };
}

function RoleBadge({ role }) {
  const r = getRole(role);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${r.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${r.dot}`} />
      {r.label}
    </span>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-gray-400">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function StatCard({ label, value, tone }) {
  const tones = {
    gray: "border-gray-200 bg-white text-gray-900 [&_p:first-child]:text-gray-400",
    indigo: "border-indigo-100 bg-indigo-50/70 text-indigo-700 [&_p:first-child]:text-indigo-500",
    sky: "border-sky-100 bg-sky-50/70 text-sky-700 [&_p:first-child]:text-sky-500",
    emerald: "border-emerald-100 bg-emerald-50/70 text-emerald-700 [&_p:first-child]:text-emerald-500",
  };
  return (
    <div className={`rounded-2xl border p-5 shadow-sm ${tones[tone]}`}>
      <p className="text-xs font-semibold uppercase tracking-wider">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  );
}

const inputClass =
  "mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none";

export default function UserListPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [showForm, setShowForm] = useState(false);
  const [notification, setNotification] = useState(null);

  // Photo de profil
  const fileInputRef = useRef(null);
  const photoTargetRef = useRef(null); // utilisateur dont on change la photo
  const [uploadingId, setUploadingId] = useState(null);

  // Voir profil
  const [selectedId, setSelectedId] = useState(null);
  const selectedUser = users.find((u) => u.id === selectedId) || null;

  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await userService.list();
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Retour à la page 1 quand les filtres changent
  useEffect(() => {
    setCurrentPage(1);
  }, [search, roleFilter]);

  // Fermer le profil avec la touche Échap
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e) => {
      if (e.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  const notify = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleCreate = async (data) => {
    try {
      const newUser = await userService.create(data);
      setUsers((prev) => [...prev, newUser]);
      notify("Utilisateur créé avec succès ✅");
      setShowForm(false);
    } catch (err) {
      notify(`Erreur : ${err.message}`);
    }
  };

  const openPhotoPicker = (user) => {
    photoTargetRef.current = user;
    fileInputRef.current?.click();
  };

  const handlePhotoSelected = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    const user = photoTargetRef.current;
    if (!file || !user) return;

    if (!file.type.startsWith("image/")) {
      notify("Erreur : veuillez choisir une image.");
      return;
    }
    if (file.size > MAX_PHOTO_SIZE) {
      notify("Erreur : image trop lourde (2 Mo maximum).");
      return;
    }

    setUploadingId(user.id);
    try {
      const updated = await userService.uploadPhoto(user.id, file);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, photo: updated.photo } : u)));
      notify("Photo enregistrée ✅");
    } catch (err) {
      notify(`Erreur : ${err.message}`);
    } finally {
      setUploadingId(null);
    }
  };

  const handleRemovePhoto = async (user) => {
    try {
      await userService.deletePhoto(user.id);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, photo: null } : u)));
      notify("Photo supprimée ✅");
    } catch (err) {
      notify(`Erreur : ${err.message}`);
    }
  };

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const stats = useMemo(
    () => ({
      total: users.length,
      admin: users.filter((u) => u.role === "admin").length,
      rh: users.filter((u) => u.role === "rh").length,
      apprenant: users.filter((u) => u.role === "apprenant").length,
    }),
    [users]
  );

  const processedUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = users.filter((u) => {
      const matchSearch = u.nom.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchRole = roleFilter === "all" || u.role === roleFilter;
      return matchSearch && matchRole;
    });

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const cmp = String(a[sortConfig.key]).localeCompare(String(b[sortConfig.key]));
        return sortConfig.direction === "asc" ? cmp : -cmp;
      });
    }
    return filtered;
  }, [users, search, roleFilter, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(processedUsers.length / itemsPerPage));
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return processedUsers.slice(start, start + itemsPerPage);
  }, [processedUsers, currentPage]);

  const hasFilters = search || roleFilter !== "all";

  // ===== États de chargement / erreur =====
  if (loading) {
    return (
      <AdminLayout>
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
          <p className="text-sm text-gray-500">Chargement des utilisateurs...</p>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-gray-50">
          <p className="text-sm text-red-600">Erreur : {error}</p>
          <button
            onClick={loadUsers}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            Réessayer
          </button>
        </div>
      </AdminLayout>
    );
  }

  const columns = [
    { key: "nom", label: "Utilisateur" },
    { key: "role", label: "Rôle" },
  ];

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gray-50 p-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoSelected}
          className="hidden"
        />

        {/* Notification */}
        {notification && (
          <div className="fixed right-6 top-6 z-50">
            <div className="rounded-xl bg-white px-5 py-3 text-sm font-medium text-gray-800 shadow-lg ring-1 ring-gray-200">
              {notification}
            </div>
          </div>
        )}

        {/* EN-TÊTE */}
        <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200/80 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">👥 Utilisateurs</h1>
            <p className="mt-1 text-sm text-gray-500">
              Consultez les comptes de la plateforme. Le rôle est défini à la création et n'est plus modifiable.
            </p>
          </div>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            {showForm ? "Fermer" : "+ Nouvel utilisateur"}
          </button>
        </div>

        {/* STATISTIQUES */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Total" value={stats.total} tone="gray" />
          <StatCard label="Admin" value={stats.admin} tone="indigo" />
          <StatCard label="RH" value={stats.rh} tone="sky" />
          <StatCard label="Apprenant" value={stats.apprenant} tone="emerald" />
        </div>

        {/* FORMULAIRE D'AJOUT */}
        {showForm && (
          <div className="mb-6 rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-800">Nouvel utilisateur</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const fd = new FormData(form);
                const nom = fd.get("nom").trim();
                const email = fd.get("email").trim();
                const password = fd.get("password");
                const role = fd.get("role");
                if (!nom || !email || !password || !role) return;
                handleCreate({ nom, email, password, role });
                form.reset();
              }}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="nom" className="block text-sm font-medium text-gray-700">Nom</label>
                  <input type="text" id="nom" name="nom" required className={inputClass} />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                  <input type="email" id="email" name="email" required className={inputClass} />
                </div>
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">Mot de passe</label>
                  <input type="password" id="password" name="password" required minLength={6} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700">Rôle</label>
                  <select id="role" name="role" defaultValue="apprenant" required className={inputClass}>
                    <option value="admin">Admin</option>
                    <option value="rh">RH</option>
                    <option value="apprenant">Apprenant</option>
                  </select>
                </div>
              </div>
              <div className="mt-5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Créer
                </button>
              </div>
            </form>
          </div>
        )}

        {/* FILTRES */}
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
              <SearchIcon />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un nom ou un email..."
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none sm:w-auto"
          >
            <option value="all">Tous les rôles</option>
            <option value="admin">Admin</option>
            <option value="rh">RH</option>
            <option value="apprenant">Apprenant</option>
          </select>

          {hasFilters && (
            <button
              onClick={() => {
                setSearch("");
                setRoleFilter("all");
                setSortConfig({ key: null, direction: "asc" });
              }}
              className="text-sm font-medium text-indigo-600 transition hover:text-indigo-800 hover:underline sm:ml-auto"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>

        {/* TABLEAU */}
        <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">
          {paginatedData.length === 0 ? (
            <div className="py-16 text-center text-sm text-gray-500">
              {hasFilters ? "Aucun utilisateur ne correspond à ces critères." : "Aucun utilisateur disponible."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {columns.map((col) => (
                      <th
                        key={col.key}
                        scope="col"
                        onClick={() => handleSort(col.key)}
                        className="cursor-pointer select-none px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 transition hover:text-indigo-700"
                      >
                        {col.label}
                        {sortConfig.key === col.key && (
                          <span className="ml-1 text-indigo-600">{sortConfig.direction === "asc" ? "↑" : "↓"}</span>
                        )}
                      </th>
                    ))}
                    <th
                      scope="col"
                      className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedData.map((user) => (
                    <tr key={user.id} className="transition hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setSelectedId(user.id)}
                            title="Voir le profil"
                            className="group relative h-11 w-11 shrink-0 overflow-hidden rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          >
                            {user.photo ? (
                              <img
                                src={`${API_URL}${user.photo}`}
                                alt={user.nom}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span
                                className={`flex h-full w-full items-center justify-center text-sm font-semibold ${getRole(user.role).avatar}`}
                              >
                                {user.nom?.charAt(0)?.toUpperCase() || "?"}
                              </span>
                            )}
                            <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-[10px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                              Voir
                            </span>
                          </button>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-gray-900">{user.nom}</p>
                            <p className="truncate text-xs text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedId(user.id)}
                          className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                        >
                          Voir profil
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* PAGINATION */}
          {processedUsers.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-gray-200 px-6 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-500">
                Affichage de{" "}
                <span className="font-medium text-gray-700">{(currentPage - 1) * itemsPerPage + 1}</span> à{" "}
                <span className="font-medium text-gray-700">
                  {Math.min(currentPage * itemsPerPage, processedUsers.length)}
                </span>{" "}
                sur <span className="font-medium text-gray-700">{processedUsers.length}</span> résultats
              </p>
              <div className="flex gap-1">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="rounded-lg border border-gray-300 px-3 py-1 text-sm text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Précédent
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    onClick={() => setCurrentPage(num)}
                    className={`rounded-lg px-3 py-1 text-sm transition ${
                      currentPage === num ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {num}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-gray-300 px-3 py-1 text-sm text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </div>

        {/* MODAL : VOIR PROFIL */}
        {selectedUser && (
          <div
            onClick={() => setSelectedId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Fermer"
                className="absolute right-4 top-3 text-2xl leading-none text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>

              {selectedUser.photo ? (
                <img
                  src={`${API_URL}${selectedUser.photo}`}
                  alt={selectedUser.nom}
                  className="mx-auto h-40 w-40 rounded-full object-cover shadow-md ring-4 ring-white"
                />
              ) : (
                <div
                  className={`mx-auto flex h-40 w-40 items-center justify-center rounded-full text-6xl font-bold ${getRole(selectedUser.role).avatar}`}
                >
                  {selectedUser.nom?.charAt(0)?.toUpperCase() || "?"}
                </div>
              )}

              <h2 className="mt-4 text-xl font-bold text-gray-900">{selectedUser.nom}</h2>
              <p className="text-sm text-gray-500">{selectedUser.email}</p>
              <div className="mt-3">
                <RoleBadge role={selectedUser.role} />
              </div>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => openPhotoPicker(selectedUser)}
                  disabled={uploadingId === selectedUser.id}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  {uploadingId === selectedUser.id
                    ? "Envoi..."
                    : selectedUser.photo
                    ? "Changer la photo"
                    : "Ajouter une photo"}
                </button>
                {selectedUser.photo && (
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(selectedUser)}
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    Retirer la photo
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}