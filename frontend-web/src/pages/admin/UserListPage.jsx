import { useState, useMemo, useEffect, useRef } from "react";
import {
  Search, Users, X, Mail, Phone, MapPin, Briefcase, GraduationCap,
  Camera, Trash2, Plus, AlertTriangle, SearchX, CheckCircle2,
  Eye, Copy, Check, ArrowUpDown, ChevronLeft, ChevronRight,
  ShieldCheck, UserPlus, RotateCcw, Sparkles, TrendingUp,
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";

// ==== Config API ====
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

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

const MAX_PHOTO_SIZE = 2 * 1024 * 1024;
const SERVICES = ["BTP", "Services numériques", "Achats et ventes"];

const NIVEAU_STYLE = {
  "Débutant": "bg-amber-50 text-amber-700 ring-amber-600/20",
  "Intermédiaire": "bg-blue-50 text-blue-700 ring-blue-600/20",
  "Avancé": "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
};

// ==== Rôles ====
const ROLES = {
  admin: {
    label: "Admin",
    badge: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
    dot: "bg-indigo-500",
    avatar: "bg-indigo-100 text-indigo-700",
    banner: "from-indigo-600 via-violet-600 to-purple-700",
    spark: "#6366f1",
  },
  rh: {
    label: "RH",
    badge: "bg-sky-50 text-sky-700 ring-sky-600/20",
    dot: "bg-sky-500",
    avatar: "bg-sky-100 text-sky-700",
    banner: "from-sky-500 via-blue-600 to-indigo-600",
    spark: "#0ea5e9",
  },
  apprenant: {
    label: "Apprenant",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    dot: "bg-emerald-500",
    avatar: "bg-emerald-100 text-emerald-700",
    banner: "from-emerald-500 via-teal-600 to-cyan-600",
    spark: "#10b981",
  },
};

const FALLBACK_ROLE = {
  label: "Inconnu",
  badge: "bg-gray-100 text-gray-700 ring-gray-500/20",
  dot: "bg-gray-400",
  avatar: "bg-gray-100 text-gray-600",
  banner: "from-gray-500 to-gray-600",
  spark: "#9ca3af",
};

function getRole(role) {
  return ROLES[role] || { ...FALLBACK_ROLE, label: role || FALLBACK_ROLE.label };
}

// ==== Styles partagés ====
const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:scale-[0.97] rounded-xl px-4 py-2.5 shadow-md hover:shadow-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
const BTN_GHOST =
  "inline-flex items-center justify-center gap-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 active:scale-[0.97] rounded-xl px-4 py-2.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300";
const BTN_SOFT =
  "inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/70 active:scale-[0.97] rounded-full px-3 py-1.5 transition-all duration-200";

const inputClass =
  "block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all";

// ==== Sous-composants ====

function RoleBadge({ role }) {
  const r = getRole(role);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${r.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${r.dot}`} />
      {r.label}
    </span>
  );
}

function ServiceBadge({ service }) {
  if (!service) return <span className="text-sm text-slate-300">—</span>;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700 ring-1 ring-inset ring-sky-600/20">
      <Briefcase className="h-3 w-3" />
      {service}
    </span>
  );
}

// Sparkline SVG minimaliste
function Sparkline({ data, color, height = 28 }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data, 1);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 100;
  const step = width / (data.length - 1);
  const points = data
    .map((v, i) => `${i * step},${height - ((v - min) / range) * (height - 4) - 2}`)
    .join(" ");
  const areaPoints = `0,${height} ${points} ${width},${height}`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-7" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`spark-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#spark-${color.replace("#", "")})`} />
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Carte stat avec sparkline + effet lift
function StatCard({ label, value, tone, active, onClick, spark, icon }) {
  const tones = {
    gray: { ring: "ring-slate-200", text: "text-slate-900", label: "text-slate-500", bg: "bg-white", border: "border-slate-200/70", iconBg: "bg-slate-100 text-slate-600" },
    indigo: { ring: "ring-indigo-200", text: "text-indigo-700", label: "text-indigo-500", bg: "bg-indigo-50/60", border: "border-indigo-200/70", iconBg: "bg-indigo-100 text-indigo-600" },
    sky: { ring: "ring-sky-200", text: "text-sky-700", label: "text-sky-500", bg: "bg-sky-50/60", border: "border-sky-200/70", iconBg: "bg-sky-100 text-sky-600" },
    emerald: { ring: "ring-emerald-200", text: "text-emerald-700", label: "text-emerald-500", bg: "bg-emerald-50/60", border: "border-emerald-200/70", iconBg: "bg-emerald-100 text-emerald-600" },
  };
  const t = tones[tone];
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl border ${t.border} ${t.bg} p-4 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 ${
        active ? `ring-2 ${t.ring} border-transparent` : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${t.iconBg}`}>
          {icon}
        </div>
        <TrendingUp className={`h-4 w-4 ${t.label} opacity-0 group-hover:opacity-100 transition-opacity`} />
      </div>
      <p className={`mt-3 text-[11px] font-semibold uppercase tracking-wider ${t.label}`}>{label}</p>
      <p className={`mt-1 text-3xl font-bold ${t.text} leading-none tabular-nums`}>{value}</p>
      <div className="mt-2 -mx-1">
        <Sparkline data={spark} color={getRole(tone === "gray" ? "" : tone).spark || "#94a3b8"} />
      </div>
    </button>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white hover:bg-slate-50/60 transition-colors p-2.5 text-left">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] leading-none text-slate-400">{label}</p>
        <p className={`mt-1 truncate text-sm font-medium ${value ? "text-slate-800" : "text-slate-300"}`} title={value || ""}>
          {value || "Non renseigné"}
        </p>
      </div>
    </div>
  );
}

// ==== Page principale ====

export default function UserListPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [showForm, setShowForm] = useState(false);
  const [notification, setNotification] = useState(null);

  const fileInputRef = useRef(null);
  const photoTargetRef = useRef(null);
  const [uploadingId, setUploadingId] = useState(null);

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

  useEffect(() => { loadUsers(); }, []);
  useEffect(() => { setCurrentPage(1); }, [search, roleFilter, serviceFilter]);

  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e) => { if (e.key === "Escape") setSelectedId(null); };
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
    if (!file.type.startsWith("image/")) { notify("Erreur : veuillez choisir une image."); return; }
    if (file.size > MAX_PHOTO_SIZE) { notify("Erreur : image trop lourde (2 Mo max)."); return; }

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

  // Sparklines factices (variation autour de la valeur réelle)
  const sparkData = useMemo(() => {
    const gen = (base) => {
      const arr = [];
      let v = Math.max(1, base - 2);
      for (let i = 0; i < 7; i++) {
        v = Math.max(1, v + (Math.random() > 0.5 ? 1 : -1));
        arr.push(v);
      }
      arr.push(base);
      return arr;
    };
    return {
      total: gen(stats.total),
      admin: gen(stats.admin),
      rh: gen(stats.rh),
      apprenant: gen(stats.apprenant),
    };
  }, [stats]);

  const processedUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = users.filter((u) => {
      const matchSearch =
        u.nom.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.service || "").toLowerCase().includes(q);
      const matchRole = roleFilter === "all" || u.role === roleFilter;
      const matchService = serviceFilter === "all" || u.service === serviceFilter;
      return matchSearch && matchRole && matchService;
    });
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const cmp = String(a[sortConfig.key] ?? "").localeCompare(String(b[sortConfig.key] ?? ""));
        return sortConfig.direction === "asc" ? cmp : -cmp;
      });
    }
    return filtered;
  }, [users, search, roleFilter, serviceFilter, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(processedUsers.length / itemsPerPage));
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return processedUsers.slice(start, start + itemsPerPage);
  }, [processedUsers, currentPage]);

  const hasFilters = search || roleFilter !== "all" || serviceFilter !== "all";

  const resetFilters = () => {
    setSearch("");
    setRoleFilter("all");
    setServiceFilter("all");
    setSortConfig({ key: null, direction: "asc" });
  };

  // ===== Loading =====
  if (loading) {
    return (
      <AdminLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-violet-50/20 p-4 sm:p-6">
          <div className="mb-6 h-28 animate-pulse rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80" />
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80" />
            ))}
          </div>
          <div className="space-y-3 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-12 w-12 animate-pulse rounded-xl bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </AdminLayout>
    );
  }

  // ===== Error =====
  if (error) {
    return (
      <AdminLayout>
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-50 via-indigo-50/20 to-violet-50/20 p-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <p className="text-sm font-medium text-red-600">Erreur : {error}</p>
          <button onClick={loadUsers} className={BTN_PRIMARY}>
            <RotateCcw className="h-4 w-4" /> Réessayer
          </button>
        </div>
      </AdminLayout>
    );
  }

  const columns = [
    { key: "nom", label: "Utilisateur" },
    { key: "role", label: "Rôle" },
    { key: "service", label: "Service" },
  ];

  const isError = notification?.startsWith("Erreur");

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-violet-50/20 p-4 sm:p-6">
        <style>{`
          @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
          .fade-up { opacity: 0; animation: fadeUp .5s ease-out forwards; }
          @keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
          .slide-in { animation: slideIn .3s cubic-bezier(.4,0,.2,1); }
          @keyframes cardIn { from { opacity: 0; transform: translateY(16px) scale(.94); } to { opacity: 1; transform: translateY(0) scale(1); } }
          .card-in { animation: cardIn .4s cubic-bezier(.34,1.56,.64,1); }
          @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
          .shimmer { background: linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent); background-size: 200% 100%; animation: shimmer 2s infinite; }
          .sticky-header th { position: sticky; top: 0; z-index: 10; }
        `}</style>

        <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoSelected} className="hidden" />

        {/* Notification avec barre de progression */}
        {notification && (
          <div className="fixed right-4 top-4 z-[60] sm:right-6 sm:top-6">
            <div
              role="status"
              aria-live="polite"
              className={`slide-in relative overflow-hidden flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-medium shadow-xl ring-1 ${
                isError ? "text-red-700 ring-red-200" : "text-slate-800 ring-slate-200"
              }`}
            >
              {isError ? <AlertTriangle className="h-4 w-4 text-red-500" /> : <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
              {notification}
              <div className={`absolute bottom-0 left-0 h-0.5 ${isError ? "bg-red-500" : "bg-emerald-500"}`} style={{ animation: "progressBar 3s linear forwards" }} />
            </div>
          </div>
        )}

        {/* HERO HEADER — glassmorphism compact */}
        <div className="fade-up relative mb-5 overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-5 sm:p-6 shadow-xl">
          <div
            className="absolute inset-0 opacity-[0.15]"
            style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "22px 22px" }}
          />
          <div className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-violet-300/20 blur-3xl" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4 text-white">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur border border-white/20 shadow-inner">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/70 font-semibold">Administration</p>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight drop-shadow-sm">Gestion des utilisateurs</h1>
                <p className="text-xs text-white/80 mt-0.5">
                  {stats.total} compte{stats.total > 1 ? "s" : ""} • {stats.admin} admin{stats.admin > 1 ? "s" : ""} • {stats.rh} RH • {stats.apprenant} apprenant{stats.apprenant > 1 ? "s" : ""}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowForm((v) => !v)}
                className={showForm
                  ? "inline-flex items-center gap-2 rounded-xl bg-white/15 backdrop-blur border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25 active:scale-[0.97] transition-all"
                  : "inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-white/90 active:scale-[0.97] shadow-md transition-all"}
              >
                {showForm ? <><X className="h-4 w-4" /> Fermer</> : <><UserPlus className="h-4 w-4" /> Nouvel utilisateur</>}
              </button>
            </div>
          </div>
        </div>

        {/* STATISTIQUES — cartes avec sparkline */}
        <div className="fade-up mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4" style={{ animationDelay: "60ms" }}>
          <StatCard label="Total" value={stats.total} tone="gray" active={roleFilter === "all"} onClick={() => setRoleFilter("all")} spark={sparkData.total} icon={<Users className="h-4 w-4" />} />
          <StatCard label="Admins" value={stats.admin} tone="indigo" active={roleFilter === "admin"} onClick={() => setRoleFilter(roleFilter === "admin" ? "all" : "admin")} spark={sparkData.admin} icon={<ShieldCheck className="h-4 w-4" />} />
          <StatCard label="RH" value={stats.rh} tone="sky" active={roleFilter === "rh"} onClick={() => setRoleFilter(roleFilter === "rh" ? "all" : "rh")} spark={sparkData.rh} icon={<Briefcase className="h-4 w-4" />} />
          <StatCard label="Apprenants" value={stats.apprenant} tone="emerald" active={roleFilter === "apprenant"} onClick={() => setRoleFilter(roleFilter === "apprenant" ? "all" : "apprenant")} spark={sparkData.apprenant} icon={<GraduationCap className="h-4 w-4" />} />
        </div>

        {/* FORMULAIRE */}
        {showForm && (
          <div className="card-in mb-5 rounded-2xl border border-slate-200/70 bg-white p-5 sm:p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
                <UserPlus className="h-4 w-4" />
              </div>
              <h2 className="text-base font-semibold text-slate-800">Nouvel utilisateur</h2>
            </div>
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
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="nom" className="block text-[11px] font-medium text-slate-600 mb-1">Nom</label>
                  <input type="text" id="nom" name="nom" required className={inputClass} />
                </div>
                <div>
                  <label htmlFor="email" className="block text-[11px] font-medium text-slate-600 mb-1">Email</label>
                  <input type="email" id="email" name="email" required className={inputClass} />
                </div>
                <div>
                  <label htmlFor="password" className="block text-[11px] font-medium text-slate-600 mb-1">Mot de passe</label>
                  <input type="password" id="password" name="password" required minLength={6} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="role" className="block text-[11px] font-medium text-slate-600 mb-1">Rôle</label>
                  <select id="role" name="role" defaultValue="apprenant" required className={inputClass}>
                    <option value="admin">Admin</option>
                    <option value="rh">RH</option>
                    <option value="apprenant">Apprenant</option>
                  </select>
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setShowForm(false)} className={BTN_GHOST}>Annuler</button>
                <button type="submit" className={BTN_PRIMARY}><Plus className="h-4 w-4" /> Créer</button>
              </div>
            </form>
          </div>
        )}

        {/* FILTRES */}
        <div
          className="fade-up mb-5 flex flex-col gap-2 rounded-2xl border border-slate-200/70 bg-white p-3 shadow-sm sm:flex-row sm:items-center"
          style={{ animationDelay: "120ms" }}
        >
          <div className="relative flex-1">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
              <Search className="h-4 w-4 text-slate-400" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un nom, un email ou un service..."
              aria-label="Rechercher un utilisateur"
              className="w-full rounded-xl border border-transparent bg-slate-50 py-2.5 pl-9 pr-9 text-sm text-slate-700 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Effacer la recherche"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-transparent bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all sm:w-auto"
          >
            <option value="all">Tous les rôles</option>
            <option value="admin">Admin</option>
            <option value="rh">RH</option>
            <option value="apprenant">Apprenant</option>
          </select>

          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="rounded-xl border border-transparent bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all sm:w-auto"
          >
            <option value="all">Tous les services</option>
            {SERVICES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {hasFilters && (
            <button
              onClick={resetFilters}
              className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 sm:ml-auto px-2 py-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Réinitialiser
            </button>
          )}
        </div>

        {/* TABLEAU premium */}
        <div
          className="fade-up overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm"
          style={{ animationDelay: "180ms" }}
        >
          {paginatedData.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-20 text-center">
              <div className="relative">
                <div className="absolute inset-0 animate-ping rounded-full bg-indigo-100 opacity-40" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-50 to-violet-50 text-indigo-500">
                  <SearchX className="h-8 w-8" />
                </div>
              </div>
              <p className="text-sm font-semibold text-slate-700">
                {hasFilters ? "Aucun utilisateur trouvé" : "Aucun utilisateur disponible"}
              </p>
              <p className="text-xs text-slate-500 max-w-xs">
                {hasFilters ? "Essayez de modifier vos critères de recherche." : "Créez un nouvel utilisateur pour commencer."}
              </p>
              {hasFilters && (
                <button onClick={resetFilters} className={BTN_SOFT}>
                  <RotateCcw className="h-3.5 w-3.5" /> Réinitialiser les filtres
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="sticky-header bg-slate-50/80 backdrop-blur">
                  <tr>
                    {columns.map((col) => (
                      <th
                        key={col.key}
                        scope="col"
                        onClick={() => handleSort(col.key)}
                        className="cursor-pointer select-none px-6 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 transition hover:text-indigo-700"
                      >
                        <span className="inline-flex items-center gap-1">
                          {col.label}
                          {sortConfig.key === col.key ? (
                            <span className="text-indigo-600">{sortConfig.direction === "asc" ? "↑" : "↓"}</span>
                          ) : (
                            <ArrowUpDown className="h-3 w-3 text-slate-300" />
                          )}
                        </span>
                      </th>
                    ))}
                    <th scope="col" className="px-6 py-3.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedData.map((user) => (
                    <tr key={user.id} className="group transition-colors hover:bg-indigo-50/30">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setSelectedId(user.id)}
                            title="Voir le profil"
                            className="group/avatar relative h-12 w-12 shrink-0 overflow-hidden rounded-xl ring-2 ring-white shadow-sm transition-transform group-hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                          >
                            {user.photo ? (
                              <img src={`${API_URL}${user.photo}`} alt={user.nom} className="h-full w-full object-cover" />
                            ) : (
                              <span className={`flex h-full w-full items-center justify-center text-sm font-bold ${getRole(user.role).avatar}`}>
                                {user.nom?.charAt(0)?.toUpperCase() || "?"}
                              </span>
                            )}
                            <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition-opacity group-hover/avatar:opacity-100">
                              <Eye className="h-4 w-4" />
                            </span>
                          </button>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">{user.nom}</p>
                            <p className="truncate text-xs text-slate-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap"><RoleBadge role={user.role} /></td>
                      <td className="px-6 py-4 whitespace-nowrap"><ServiceBadge service={user.service} /></td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedId(user.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
                        >
                          <Eye className="h-3.5 w-3.5" /> Voir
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
            <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/40 px-4 sm:px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs sm:text-sm text-slate-500">
                Affichage de{" "}
                <span className="font-semibold text-slate-700">{(currentPage - 1) * itemsPerPage + 1}</span> à{" "}
                <span className="font-semibold text-slate-700">{Math.min(currentPage * itemsPerPage, processedUsers.length)}</span>{" "}
                sur <span className="font-semibold text-slate-700">{processedUsers.length}</span>
              </p>
              <div className="flex flex-wrap gap-1">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  aria-label="Page précédente"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    onClick={() => setCurrentPage(num)}
                    className={`min-w-[36px] rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                      currentPage === num
                        ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md"
                        : "text-slate-600 hover:bg-white"
                    }`}
                  >
                    {num}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  aria-label="Page suivante"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* MODAL : PROFIL (carte de visite premium) */}
        {selectedUser && (
          <UserProfileModal
            user={selectedUser}
            onClose={() => setSelectedId(null)}
            onChangePhoto={() => openPhotoPicker(selectedUser)}
            onRemovePhoto={() => handleRemovePhoto(selectedUser)}
            uploading={uploadingId === selectedUser.id}
          />
        )}

        {/* Styles pour la barre de progression */}
        <style>{`
          @keyframes progressBar { from { width: 100%; } to { width: 0%; } }
        `}</style>
      </div>
    </AdminLayout>
  );
}

/* ============ MODAL PROFIL (carte de visite premium) ============ */
function UserProfileModal({ user, onClose, onChangePhoto, onRemovePhoto, uploading }) {
  const [copied, setCopied] = useState(false);
  const role = getRole(user.role);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(user.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* silencieux */ }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-profile-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card-in relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white shadow-2xl ring-1 ring-black/5"
      >
        {/* Bandeau gradient selon le rôle */}
        <div className={`relative h-36 overflow-hidden bg-gradient-to-br ${role.banner}`}>
          {user.photo && (
            <img
              src={`${API_URL}${user.photo}`}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-40 blur-lg scale-110"
            />
          )}
          <div
            className="absolute inset-0 opacity-20"
            style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "18px 18px" }}
          />
          <div className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-white/15 blur-2xl" />

          {/* Badge "Compte vérifié" en haut à gauche */}
          <div className="absolute top-4 left-4 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white/90 bg-white/15 backdrop-blur border border-white/20 rounded-full px-2.5 py-1">
            <ShieldCheck className="h-3 w-3" /> Compte vérifié
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Avatar carré arrondi */}
        <div className="px-6 -mt-16 relative z-10">
          <div className="flex items-end justify-between">
            <div className="relative">
              <div className="h-32 w-32 rounded-2xl p-[3px] bg-white shadow-xl">
                {user.photo ? (
                  <img src={`${API_URL}${user.photo}`} alt={user.nom} className="h-full w-full rounded-[14px] object-cover" />
                ) : (
                  <div className={`flex h-full w-full items-center justify-center rounded-[14px] text-5xl font-bold ${role.avatar}`}>
                    {user.nom?.charAt(0)?.toUpperCase() || "?"}
                  </div>
                )}
              </div>
              <span
                className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 ring-4 ring-white"
                title="Compte actif"
                aria-label="Compte actif"
              >
                <span className="h-2 w-2 rounded-full bg-white" />
              </span>
            </div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-white bg-white/15 backdrop-blur border border-white/20 rounded-full px-3 py-1.5">
              <Sparkles className="h-3 w-3" /> {role.label}
            </div>
          </div>
        </div>

        {/* Identité */}
        <div className="px-6 pt-4">
          <h3 id="user-profile-title" className="text-2xl font-bold tracking-tight text-slate-900 break-words leading-tight">
            {user.nom}
          </h3>
          <p className="text-sm text-slate-500 mt-0.5 truncate">{user.email}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <RoleBadge role={user.role} />
            {user.service && <ServiceBadge service={user.service} />}
            {user.niveau && (
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${NIVEAU_STYLE[user.niveau] || "bg-gray-100 text-gray-700 ring-gray-500/20"}`}>
                <GraduationCap className="h-3 w-3" /> {user.niveau}
              </span>
            )}
          </div>
        </div>

        {/* Coordonnées */}
        <div className="px-6 pt-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">Coordonnées</p>
          <div className="rounded-2xl border border-slate-200/70 divide-y divide-slate-100 overflow-hidden">
            <InfoRow
              icon={<Mail className="h-4 w-4" />}
              label="E-mail"
              value={user.email}
              action={user.email && (
                <button
                  onClick={copyEmail}
                  title="Copier l'e-mail"
                  aria-label="Copier l'e-mail"
                  className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-full px-2 py-1 transition-colors inline-flex items-center gap-1"
                >
                  {copied ? <><Check className="h-3 w-3" /> Copié</> : "Copier"}
                </button>
              )}
            />
            <InfoRow icon={<Phone className="h-4 w-4" />} label="Téléphone" value={user.telephone} />
            <InfoRow icon={<MapPin className="h-4 w-4" />} label="Ville" value={user.ville} />
          </div>
        </div>

        {/* Bio */}
        <div className="px-6 pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">À propos</p>
          <div className="rounded-2xl border border-slate-200/70 bg-gradient-to-br from-slate-50 to-indigo-50/40 p-3.5">
            {user.bio ? (
              <p className="text-sm text-slate-700 whitespace-pre-line break-words leading-relaxed">{user.bio}</p>
            ) : (
              <p className="text-sm italic text-slate-400">Aucune bio renseignée.</p>
            )}
          </div>
        </div>

        {/* Actions photo */}
        <div className="p-6 pt-5 space-y-2">
          <div className="flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={onChangePhoto} disabled={uploading} className={`${BTN_PRIMARY} flex-1`}>
              <Camera className="h-4 w-4" />
              {uploading ? "Envoi..." : user.photo ? "Changer la photo" : "Ajouter une photo"}
            </button>
            {user.photo && (
              <button
                type="button"
                onClick={onRemovePhoto}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 active:scale-[0.97]"
              >
                <Trash2 className="h-4 w-4" /> Retirer
              </button>
            )}
          </div>
          <p className="text-center text-[10px] text-slate-400 pt-1">
            ID : {String(user.id || "").slice(0, 8) || "—"}
          </p>
        </div>
      </div>
    </div>
  );
}