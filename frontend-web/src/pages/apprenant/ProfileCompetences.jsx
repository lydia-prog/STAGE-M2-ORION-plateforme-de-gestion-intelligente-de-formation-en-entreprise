import React, { useState, useEffect, useRef } from 'react';
import {
  Award, Camera, Trash2, X, TrendingUp, BookOpen, Sparkles,
  Target, Eye, CheckCircle2,
} from 'lucide-react';
import SkillCard from '../../components/courses/SkillCard';

export default function ProfileCompetences() {
  const [competences, setCompetences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [showPhoto, setShowPhoto] = useState(false);
  const fileInputRef = useRef(null);

  const storedUser = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    if (!storedUser) {
      setError("Utilisateur non connecté.");
      setLoading(false);
      return;
    }
    setPhoto(localStorage.getItem(`photo_${storedUser.id}`));

    fetch(`http://127.0.0.1:8000/users/${storedUser.id}/certifications`)
      .then((res) => {
        if (!res.ok) throw new Error("Erreur lors du chargement des compétences");
        return res.json();
      })
      .then((data) => {
        const skills = data.map((cert) => ({
          id: cert.id,
          nom: cert.intitule,
          niveau: "Validé",
          progression: 100,
        }));
        setCompetences(skills);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Impossible de charger les compétences.");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!showPhoto) return;
    const onKey = (e) => { if (e.key === "Escape") setShowPhoto(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showPhoto]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { alert("Veuillez choisir une image."); return; }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 512;
        const min = Math.min(img.width, img.height);
        const sx = (img.width - min) / 2;
        const sy = (img.height - min) / 2;
        const canvas = document.createElement("canvas");
        canvas.width = size; canvas.height = size;
        canvas.getContext("2d").drawImage(img, sx, sy, min, min, 0, 0, size, size);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        try {
          localStorage.setItem(`photo_${storedUser.id}`, dataUrl);
          setPhoto(dataUrl);
        } catch (err) {
          console.error(err); alert("Impossible d'enregistrer la photo.");
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    localStorage.removeItem(`photo_${storedUser.id}`);
    setPhoto(null); setShowPhoto(false);
  };

  if (!storedUser) {
    return <div className="p-6 text-center text-muted-foreground">Utilisateur non connecté.</div>;
  }

  const initiale = storedUser.nom?.charAt(0)?.toUpperCase() || "?";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-6 px-4 lg:py-10">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* ================= HERO ================= */}
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-2xl">
          {/* motif points */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
          {/* vagues décoratives */}
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-purple-300/20 blur-3xl" />

          <div className="relative p-6 md:p-10 flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* ---- Avatar avec actions intégrées ---- */}
            <div className="group/avatar relative shrink-0">
              <div
                className="relative w-28 h-28 md:w-32 md:h-32 rounded-full p-[3px] bg-gradient-to-br from-white/80 via-white/40 to-white/80 shadow-2xl"
              >
                <div
                  onClick={() => photo && setShowPhoto(true)}
                  className={`relative w-full h-full rounded-full overflow-hidden bg-white/20 backdrop-blur ${photo ? "cursor-pointer" : ""}`}
                >
                  {photo ? (
                    <img src={photo} alt="Photo de profil" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full text-white flex items-center justify-center font-bold text-5xl">
                      {initiale}
                    </div>
                  )}

                  {/* Overlay actions directement sur la photo */}
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center gap-2 opacity-0 group-hover/avatar:opacity-100 transition-opacity duration-200">
                    {photo && (
                      <ActionBtn
                        title="Voir en grand"
                        onClick={(e) => { e.stopPropagation(); setShowPhoto(true); }}
                        color="bg-white/20 hover:bg-white/30"
                      >
                        <Eye className="h-4 w-4" />
                      </ActionBtn>
                    )}
                    <ActionBtn
                      title={photo ? "Changer" : "Ajouter"}
                      onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                      color="bg-white/20 hover:bg-white/30"
                    >
                      <Camera className="h-4 w-4" />
                    </ActionBtn>
                    {photo && (
                      <ActionBtn
                        title="Supprimer"
                        onClick={(e) => { e.stopPropagation(); removePhoto(); }}
                        color="bg-red-500/80 hover:bg-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </ActionBtn>
                    )}
                  </div>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </div>

            {/* Infos */}
            <div className="text-white">
              <p className="text-xs uppercase tracking-[0.2em] text-white/70 font-semibold mb-1">
                Mon profil
              </p>
              <h1 className="text-2xl md:text-4xl font-bold drop-shadow-sm">
                {storedUser.nom}
              </h1>
              <p className="text-sm text-white/80 mt-1">{storedUser.email}</p>
            </div>
          </div>
        </div>

        {/* ================= STATISTIQUES ================= */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            icon={<Award className="h-5 w-5" />}
            label="Compétences validées"
            value={competences.length}
            color="emerald"
          />
          <StatCard
            icon={<BookOpen className="h-5 w-5" />}
            label="Formations suivies"
            value={competences.length}
            color="blue"
          />
          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            label="Niveau moyen"
            value={competences.length > 0 ? "100%" : "—"}
            color="purple"
          />
        </div>

        {/* ================= RÉPARTITION (remplace le graphe) ================= */}
        {!loading && competences.length > 0 && (
          <div className="rounded-[2rem] bg-white shadow-md border border-slate-100 p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800">Répartition des compétences</h2>
                <p className="text-xs text-slate-400">Vue d'ensemble de vos acquis</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {competences.map((c, i) => (
                <ProgressionCard key={c.id} nom={c.nom} progression={c.progression} delay={i * 60} />
              ))}
            </div>
          </div>
        )}

        {/* ================= LISTE COMPÉTENCES ================= */}
        <div className="rounded-[2rem] bg-white shadow-md border border-slate-100 p-6 md:p-8">
          <div className="flex items-start justify-between mb-6 gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800">Mes compétences validées</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Une compétence est validée dès l'obtention d'une certification.
                </p>
              </div>
            </div>
            {competences.length > 0 && (
              <span className="shrink-0 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
                {competences.length} validée{competences.length > 1 ? "s" : ""}
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex items-center gap-3 text-sm text-slate-500">
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              Chargement...
            </div>
          ) : error ? (
            <p className="text-sm text-red-500">{error}</p>
          ) : competences.length === 0 ? (
            <div className="text-center py-14 space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-blue-50 flex items-center justify-center">
                <Award className="h-8 w-8 text-blue-600" />
              </div>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                Aucune compétence validée pour le moment. Réussissez une évaluation pour en débloquer une.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {competences.map((skill) => (
                <SkillCard key={skill.id} skill={skill} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ================= APERÇU PHOTO ================= */}
      {showPhoto && photo && (
        <div
          onClick={() => setShowPhoto(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <button
            onClick={() => setShowPhoto(false)}
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={photo}
            alt="Photo agrandie"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] rounded-3xl shadow-2xl object-contain ring-4 ring-white/20"
          />
        </div>
      )}
    </div>
  );
}

/* ---------- Sous-composants ---------- */

function ActionBtn({ children, onClick, title, color }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`w-9 h-9 rounded-full ${color} text-white flex items-center justify-center backdrop-blur transition-transform hover:scale-110`}
    >
      {children}
    </button>
  );
}

function StatCard({ icon, label, value, color }) {
  const colors = {
    emerald: { bg: "bg-emerald-50", ring: "ring-emerald-100", text: "text-emerald-600", grad: "from-emerald-500 to-teal-600" },
    blue:    { bg: "bg-blue-50",    ring: "ring-blue-100",    text: "text-blue-600",    grad: "from-blue-500 to-indigo-600" },
    purple:  { bg: "bg-purple-50",  ring: "ring-purple-100",  text: "text-purple-600",  grad: "from-purple-500 to-pink-600" },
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

/** Remplace le graphe : anneau circulaire + nom + % */
function ProgressionCard({ nom, progression, delay = 0 }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const offset = c - (progression / 100) * c;

  return (
    <div className="flex items-center gap-4 p-3 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-md hover:border-blue-200 transition-all">
      <div className="relative w-16 h-16 shrink-0">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r={r} fill="none" stroke="#e2e8f0" strokeWidth="6" />
          <circle
            cx="32" cy="32" r={r} fill="none"
            stroke="url(#gradProg)" strokeWidth="6" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={offset}
            style={{
              transition: "stroke-dashoffset 1s ease-out",
              animationDelay: `${delay}ms`,
            }}
          />
          <defs>
            <linearGradient id="gradProg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold text-slate-700">{progression}%</span>
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-800 truncate" title={nom}>{nom}</p>
        <div className="flex items-center gap-1 mt-1">
          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
          <span className="text-xs text-emerald-600 font-medium">Validée</span>
        </div>
      </div>
    </div>
  );
}