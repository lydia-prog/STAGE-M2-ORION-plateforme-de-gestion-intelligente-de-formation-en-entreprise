import { useEffect, useState } from "react";
import {
  Clock, CheckCircle2, XCircle, CalendarDays, Timer,
  MessageSquareQuote, Inbox, GraduationCap, Filter,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const STATUT_CONFIG = {
  en_attente: {
    label: "En attente",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    bar: "from-amber-400 to-amber-500",
    icon: Clock,
    pulse: true,
  },
  en_cours: {
    label: "Validée",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    bar: "from-emerald-400 to-emerald-600",
    icon: CheckCircle2,
    pulse: false,
  },
  refusee: {
    label: "Refusée",
    color: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
    bar: "from-red-400 to-red-600",
    icon: XCircle,
    pulse: false,
  },
};

export default function DemandesInscription() {
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);

  const storedUser = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    if (!storedUser) {
      setLoading(false);
      return;
    }

    Promise.all([
      fetch(`${API_BASE}/users/${storedUser.id}/inscriptions`).then((r) => r.json()),
      fetch(`${API_BASE}/formations`).then((r) => r.json()),
    ])
      .then(([inscriptions, formations]) => {
        const enrichies = inscriptions.map((insc) => {
          const formation = formations.find(
            (f) => f.id_formation === insc.id_formation
          );
          return {
            ...insc,
            formation_titre: formation ? formation.titre : "Formation introuvable",
          };
        });
        setDemandes(enrichies);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-500">Chargement de vos demandes...</p>
        </div>
      </div>
    );
  }

  const nbAttente = demandes.filter((d) => d.statut === "en_attente").length;
  const nbValidees = demandes.filter((d) => d.statut === "en_cours").length;
  const nbRefusees = demandes.filter((d) => d.statut === "refusee").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-6 px-4 lg:py-10">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* ================= HERO ================= */}
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-2xl">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-purple-300/20 blur-3xl" />

          <div className="relative p-6 md:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center shadow-lg ring-2 ring-white/30">
                <GraduationCap className="h-8 w-8 md:h-10 md:w-10 text-white" />
              </div>
              <div className="text-white">
                <p className="text-xs uppercase tracking-[0.2em] text-white/70 font-semibold mb-1">
                  Suivi
                </p>
                <h1 className="text-2xl md:text-3xl font-bold drop-shadow-sm">
                  Mes demandes d'inscription
                </h1>
                <p className="text-sm text-white/80 mt-1">
                  Suivez l'état de vos demandes aux formations.
                </p>
              </div>
            </div>

            <div className="bg-white/15 backdrop-blur rounded-2xl px-5 py-3 text-white ring-1 ring-white/20">
              <p className="text-3xl font-bold leading-none">{demandes.length}</p>
              <p className="text-xs text-white/80 mt-1">demande(s) au total</p>
            </div>
          </div>
        </div>

        {/* ================= STATISTIQUES ================= */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            icon={<Clock className="h-5 w-5" />}
            label="En attente"
            value={nbAttente}
            color="amber"
          />
          <StatCard
            icon={<CheckCircle2 className="h-5 w-5" />}
            label="Validées"
            value={nbValidees}
            color="emerald"
          />
          <StatCard
            icon={<XCircle className="h-5 w-5" />}
            label="Refusées"
            value={nbRefusees}
            color="red"
          />
        </div>

        {/* ================= GRILLE ================= */}
        {demandes.length === 0 ? (
          <div className="rounded-[2rem] bg-white border border-slate-100 shadow-md p-14 text-center space-y-4">
            <div className="w-20 h-20 mx-auto rounded-full bg-blue-50 flex items-center justify-center">
              <Inbox className="h-10 w-10 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-800">
                Aucune demande pour le moment
              </h3>
              <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                Vos futures demandes d'inscription apparaîtront ici. Parcourez le catalogue pour commencer.
              </p>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 mb-4 px-1">
              <Filter className="h-4 w-4 text-slate-400" />
              <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                Toutes vos demandes
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {demandes.map((d) => (
                <DemandeCard key={d.id_inscription} demande={d} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Carte d'une demande ---------- */
function DemandeCard({ demande }) {
  const config = STATUT_CONFIG[demande.statut] || STATUT_CONFIG.en_attente;
  const Icon = config.icon;

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg hover:border-slate-200 transition-all overflow-hidden flex flex-col">
      {/* Bande latérale colorée selon statut */}
      <div className={`absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b ${config.bar}`} />

      <div className="p-5 pl-6 space-y-4 flex-1 flex flex-col">
        {/* En-tête : icône + titre + badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700 flex items-center justify-center">
              <GraduationCap className="h-5 w-5" />
            </div>
            <h3
              className="font-semibold text-slate-900 leading-snug line-clamp-2 pt-1"
              title={demande.formation_titre}
            >
              {demande.formation_titre}
            </h3>
          </div>
        </div>

        {/* Badge statut */}
        <span
          className={`inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full text-xs font-medium border ${config.color}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${config.dot} ${config.pulse ? "animate-pulse" : ""}`} />
          <Icon size={12} />
          {config.label}
        </span>

        {/* Détails */}
        <div className="space-y-2 text-sm">
          <InfoRow icon={<Timer className="h-3.5 w-3.5" />} label="Disponibilité">
            {demande.disponibilite}
          </InfoRow>
          <InfoRow icon={<CalendarDays className="h-3.5 w-3.5" />} label="Début souhaité">
            {new Date(demande.date_debut_souhaitee).toLocaleDateString("fr-FR", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </InfoRow>
        </div>

        {/* Motivation */}
        {demande.motivation && (
          <div className="mt-auto pt-2">
            <div className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-100 px-3 py-2.5">
              <MessageSquareQuote className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-600 italic leading-relaxed line-clamp-3">
                {demande.motivation}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoRow({ icon, label, children }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-1.5 text-slate-500 text-xs shrink-0">
        {icon}
        {label}
      </span>
      <span className="text-slate-800 text-sm font-medium text-right truncate">
        {children}
      </span>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  const colors = {
    amber:   { grad: "from-amber-400 to-amber-500",     ring: "ring-amber-100",   text: "text-amber-600" },
    emerald: { grad: "from-emerald-400 to-emerald-600", ring: "ring-emerald-100", text: "text-emerald-600" },
    red:     { grad: "from-red-400 to-red-600",         ring: "ring-red-100",     text: "text-red-600" },
  }[color];

  return (
    <div className={`rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow p-5 flex items-center gap-4 ring-1 ${colors.ring}`}>
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors.grad} text-white flex items-center justify-center shadow-md shrink-0`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-400 truncate">{label}</p>
        <p className="text-2xl font-bold text-slate-800 leading-tight">{value}</p>
      </div>
    </div>
  );
}