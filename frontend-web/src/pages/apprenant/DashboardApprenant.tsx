import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen, Award, TrendingUp, ArrowRight, GraduationCap, Calendar, Sparkles, Clock,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export default function DashboardApprenant() {
  const navigate = useNavigate();
  const [inscriptions, setInscriptions] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [formations, setFormations] = useState([]);
  const [recommandations, setRecommandations] = useState([]);
  const [loading, setLoading] = useState(true);

  const storedUser = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    if (!storedUser) { setLoading(false); return; }

    Promise.all([
      fetch(`${API_BASE}/users/${storedUser.id}/inscriptions`).then((r) => (r.ok ? r.json() : [])).catch(() => []),
      fetch(`${API_BASE}/users/${storedUser.id}/certifications`).then((r) => (r.ok ? r.json() : [])).catch(() => []),
      fetch(`${API_BASE}/formations`).then((r) => (r.ok ? r.json() : [])).catch(() => []),
      fetch(`${API_BASE}/users/${storedUser.id}/recommandations`).then((r) => (r.ok ? r.json() : [])).catch(() => []),
    ])
      .then(([inscriptionsData, certificationsData, formationsData, recommandationsData]) => {
        setInscriptions(inscriptionsData);
        setCertifications(certificationsData);
        setFormations(formationsData);
        setRecommandations(Array.isArray(recommandationsData) ? recommandationsData.slice(0, 3) : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (!storedUser) {
    return <div className="p-6 text-sm text-slate-500">Utilisateur non connecté.</div>;
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-500">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  const inscriptionsEnCours = inscriptions.filter((i: any) => i.statut === "en_cours");
  const formationsEnCours = inscriptionsEnCours
    .map((i: any) => formations.find((f: any) => f.id_formation === i.id_formation))
    .filter(Boolean);

  const nombreTerminees = certifications.length;
  const totalFormations = formationsEnCours.length + nombreTerminees;
  const pourcentageTerminees = totalFormations > 0 ? Math.round((nombreTerminees / totalFormations) * 100) : 0;

  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long",
  });

  return (
    <div className="space-y-6">

      {/* ==================== HERO ==================== */}
      <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 shadow-xl">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-purple-300/20 blur-3xl" />

        <div className="relative p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="text-white">
            <div className="flex items-center gap-2 text-xs text-white/80 mb-2">
              <Calendar className="h-3.5 w-3.5" />
              <span className="capitalize">{today}</span>
            </div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/70 font-semibold mb-1">
              Espace apprenant
            </p>
            <h1 className="text-2xl md:text-3xl font-bold drop-shadow-sm">
              Bonjour, {storedUser.nom} 👋
            </h1>
            <p className="text-sm text-white/85 mt-2 max-w-lg leading-relaxed">
              Heureux de vous revoir. Voici un récapitulatif de votre progression.
            </p>
          </div>

          <button
            onClick={() => navigate("/evaluations")}
            className="self-start md:self-auto inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur text-white text-sm font-semibold ring-1 ring-white/30 transition"
          >
            <GraduationCap className="h-4 w-4" />
            Mes évaluations
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* ==================== STATS ==================== */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={<BookOpen className="h-5 w-5" />}
          label="Formations en cours"
          value={formationsEnCours.length}
          gradient="from-blue-500 to-indigo-600"
          ring="ring-blue-100"
        />
        <StatCard
          icon={<Award className="h-5 w-5" />}
          label="Certifications obtenues"
          value={nombreTerminees}
          gradient="from-emerald-400 to-emerald-600"
          ring="ring-emerald-100"
        />
        <StatCard
          icon={<TrendingUp className="h-5 w-5" />}
          label="Taux de réussite"
          value={`${pourcentageTerminees}%`}
          gradient="from-purple-500 to-pink-600"
          ring="ring-purple-100"
        />
      </div>

      {/* ==================== FORMATIONS RECOMMANDÉES ==================== */}
      <div className="rounded-[1.75rem] bg-white shadow-md border border-slate-100 p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-md">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Formations recommandées pour vous</h2>
            <p className="text-xs text-slate-400">Suggestions basées sur votre historique d'inscription</p>
          </div>
        </div>

        {recommandations.length === 0 ? (
          <p className="text-sm text-slate-500">
            Aucune recommandation pour le moment. Inscrivez-vous à une formation pour recevoir des suggestions.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommandations.map((f: any) => (
              <div
                key={f.id_formation}
                className="rounded-2xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-md transition p-5 flex flex-col"
              >
                <h3 className="text-sm font-bold text-slate-800 leading-snug">{f.titre}</h3>
                {f.description && (
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed line-clamp-3">
                    {f.description}
                  </p>
                )}
                <div className="mt-auto pt-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    {f.duree} h
                  </span>
                  <button
                    onClick={() => navigate("/formations")}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Voir
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ==================== RÉPARTITION ==================== */}
      {totalFormations > 0 && (
        <div className="rounded-[1.75rem] bg-white shadow-md border border-slate-100 p-6 md:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Répartition de vos formations</h2>
              <p className="text-xs text-slate-400">Vue d'ensemble de votre parcours</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Donut animé */}
            <div className="relative w-48 h-48 shrink-0">
              <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                <circle cx="80" cy="80" r="64" fill="none" stroke="#e2e8f0" strokeWidth="16" />
                <circle
                  cx="80" cy="80" r="64" fill="none"
                  stroke="url(#gradRepartition)" strokeWidth="16" strokeLinecap="round"
                  strokeDasharray={`${(pourcentageTerminees / 100) * 402} 402`}
                  className="transition-all duration-1000"
                />
                <defs>
                  <linearGradient id="gradRepartition" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-slate-800">{pourcentageTerminees}%</span>
                <span className="text-[11px] text-slate-400 uppercase tracking-wide">Terminé</span>
              </div>
            </div>

            {/* Légende détaillée */}
            <div className="flex-1 w-full space-y-3">
              <LegendRow
                dot="bg-blue-600"
                label="En cours"
                count={formationsEnCours.length}
                detail={formationsEnCours.map((f: any) => f.titre).slice(0, 2).join(", ")}
              />
              <LegendRow
                dot="bg-emerald-500"
                label="Terminées (certifiées)"
                count={nombreTerminees}
              />
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Total</span>
                <span className="text-sm font-bold text-slate-800">{totalFormations} formation(s)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Sous-composants ---------- */

function StatCard({ icon, label, value, gradient, ring }: any) {
  return (
    <div className={`rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow p-5 flex items-center gap-4 ring-1 ${ring}`}>
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center shadow-md shrink-0`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-400 truncate">{label}</p>
        <p className="text-3xl font-bold text-slate-800 leading-tight">{value}</p>
      </div>
    </div>
  );
}

function LegendRow({ dot, label, count, detail }: any) {
  return (
    <div className="flex items-start justify-between gap-3 py-1">
      <div className="flex items-start gap-2 min-w-0">
        <span className={`w-2.5 h-2.5 rounded-full ${dot} mt-1 shrink-0`} />
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-800">{label}</p>
          {detail && (
            <p className="text-xs text-slate-400 truncate" title={detail}>
              {detail}
            </p>
          )}
        </div>
      </div>
      <span className="text-sm font-bold text-slate-800 shrink-0">{count}</span>
    </div>
  );
}