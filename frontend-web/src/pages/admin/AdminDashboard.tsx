import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

// ==============================
// ICÔNES (même style que la sidebar)
// ==============================

const icons = {
  formations: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
    </svg>
  ),
  evaluations: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <path d="m9 11 3 3L22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  ),
  users: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  certifications: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <circle cx="12" cy="8" r="6" />
      <path d="M15.5 13.5 17 22l-5-3-5 3 1.5-8.5" />
    </svg>
  ),
  alert: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
};

// Palette cohérente avec les badges de statut utilisés ailleurs (Affectations, etc.)
const COLORS = {
  indigo: "#4f46e5",
  emerald: "#10b981",
  rose: "#f43f5e",
  amber: "#f59e0b",
  sky: "#0ea5e9",
  slate: "#94a3b8",
};

function StatCard({ label, value, to, icon, accent }) {
  return (
    <Link
      to={to}
      className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span
          className="flex h-9 w-9 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${accent}1A`, color: accent }}
        >
          {icon}
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold text-slate-800">{value}</p>
      <p className="mt-1 text-xs font-medium text-indigo-500 opacity-0 transition group-hover:opacity-100">
        Voir le détail →
      </p>
    </Link>
  );
}

function ChartCard({ title, children }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-sm font-semibold text-slate-700">{title}</h2>
      {children}
    </div>
  );
}

export default function AdminDashboard() {
  // ==============================
  // DONNÉES RÉELLES DEPUIS LE BACKEND
  // ==============================

  const [formations, setFormations] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [users, setUsers] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [inscriptionsEnAttente, setInscriptionsEnAttente] = useState([]);
  const [resultats, setResultats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/formations`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/evaluations`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/admin/users/`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/certifications`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/inscriptions/en-attente`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/resultats`).then((res) => (res.ok ? res.json() : [])),
    ])
      .then(([formationsData, evaluationsData, usersData, certificationsData, enAttenteData, resultatsData]) => {
        setFormations(formationsData);
        setEvaluations(evaluationsData);
        setUsers(usersData);
        setCertifications(certificationsData);
        setInscriptionsEnAttente(enAttenteData);
        setResultats(resultatsData);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // ==============================
  // CERTIFICATIONS EXPIRANT BIENTÔT
  // ==============================

  const certifsExpirantBientot = certifications.filter((certification) => {
    if (!certification.date_expiration) return false;
    const aujourdHui = new Date();
    const dateExpiration = new Date(certification.date_expiration);
  const days = Math.ceil(
  (dateExpiration.getTime() - aujourdHui.getTime()) / (1000 * 60 * 60 * 24)
); 

    return days >= 0 && days <= 30;
  });

  // ==============================
  // DONNÉES POUR LES GRAPHIQUES
  // ==============================

  const formationsParStatut = useMemo(() => {
    const actives = formations.filter((f) => f.statut === "Active").length;
    const inactives = formations.length - actives;
    return [
      { name: "Actives", value: actives, color: COLORS.emerald },
      { name: "Inactives", value: inactives, color: COLORS.rose },
    ].filter((d) => d.value > 0);
  }, [formations]);

  const usersParRole = useMemo(() => {
    const counts = users.reduce((acc, u) => {
      acc[u.role] = (acc[u.role] || 0) + 1;
      return acc;
    }, {});
    const palette = [COLORS.indigo, COLORS.sky, COLORS.amber, COLORS.slate];
    return Object.entries(counts).map(([name, value], i) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
      color: palette[i % palette.length],
    }));
  }, [users]);

  const evaluationsParType = useMemo(() => {
    const counts = evaluations.reduce((acc, e) => {
      acc[e.type] = (acc[e.type] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, total]) => ({ name, total }));
  }, [evaluations]);

  const formationsActives = formations.filter((f) => f.statut === "Active").length;
  const salariesActifs = users.filter((u) => u.role === "employé" || u.role === "apprenant").length;
  const tauxReussite = resultats.length > 0
    ? Math.round((resultats.filter((r) => r.reussite).length / resultats.length) * 100)
    : null;

  // ==============================
  // AFFICHAGE
  // ==============================

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-6 text-sm text-slate-500">Chargement...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6">
        {/* EN-TÊTE */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800">Tableau de bord</h1>
          <p className="mt-1 text-sm text-slate-500">Vue d'ensemble de la plateforme SmartTrain.</p>
        </div>

        {/* STATISTIQUES */}
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Formations" value={formations.length} to="/admin/formations" icon={icons.formations} accent={COLORS.indigo} />
          <StatCard label="Évaluations" value={evaluations.length} to="/admin/evaluations" icon={icons.evaluations} accent={COLORS.sky} />
          <StatCard label="Utilisateurs" value={users.length} to="/admin/users" icon={icons.users} accent={COLORS.amber} />
          <StatCard label="Certifications" value={certifications.length} to="/admin/certifications" icon={icons.certifications} accent={COLORS.emerald} />
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Formations actives" value={formationsActives} to="/admin/formations" icon={icons.formations} accent={COLORS.emerald} />
          <StatCard label="Salariés actifs" value={salariesActifs} to="/admin/users" icon={icons.users} accent={COLORS.sky} />
          <StatCard label="Demandes en attente" value={inscriptionsEnAttente.length} to="/admin/affectations" icon={icons.alert} accent={COLORS.amber} />
          <StatCard label="Taux de réussite global" value={tauxReussite !== null ? `${tauxReussite}%` : "—"} to="/admin/evaluations" icon={icons.evaluations} accent={COLORS.indigo} />
        </div>

        {/* GRAPHIQUES */}
        <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <ChartCard title="Formations par statut">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={formationsParStatut} dataKey="value" nameKey="name" innerRadius={50} outerRadius={75} paddingAngle={3}>
                  {formationsParStatut.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={24} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Utilisateurs par rôle">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={usersParRole} dataKey="value" nameKey="name" innerRadius={50} outerRadius={75} paddingAngle={3}>
                  {usersParRole.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={24} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Évaluations par type">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={evaluationsParType} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "#f1f5f9" }} />
                <Bar dataKey="total" fill={COLORS.indigo} radius={[6, 6, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* CERTIFICATIONS À RENOUVELER */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              {icons.alert}
            </span>
            <h2 className="text-lg font-semibold text-slate-800">Certifications à renouveler bientôt</h2>
          </div>

          {certifsExpirantBientot.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune certification n'expire dans les 30 prochains jours.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {certifsExpirantBientot.map((certification) => (
                <li key={certification.id} className="flex items-center justify-between py-3 text-sm">
                  <span className="text-slate-700">{certification.intitule}</span>
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                    expire le {new Date(certification.date_expiration).toLocaleDateString("fr-FR")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
