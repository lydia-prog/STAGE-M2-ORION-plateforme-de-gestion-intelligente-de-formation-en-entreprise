import { useState, useEffect } from "react";
import {
  Search, Clock, Users, GraduationCap, CheckCircle2, XCircle,
  Sparkles, BookOpen, Layers, Inbox, Send, CalendarDays, MessageSquareQuote,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import FormationImage from "@/components/formations/FormationImage";

interface Course {
  id_formation: number;
  titre: string;
  type: string;
  duree: string;
  statut: string;
  places_totales: number;
  places_prises: number;
  image?: string | null;
}

interface Inscription {
  id_inscription: number;
  id_formation: number;
  statut: string;
}

interface InscriptionFormData {
  disponibilite: string;
  date_debut_souhaitee: string;
  motivation: string;
}

const STATUT_LABELS: Record<string, { label: string; className: string; icon: any; dot: string; pulse?: boolean }> = {
  en_attente: { label: "En attente", className: "bg-amber-50 text-amber-700 border-amber-200", icon: Clock, dot: "bg-amber-500", pulse: true },
  en_cours: { label: "Inscrit", className: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2, dot: "bg-emerald-500" },
  refusee: { label: "Refusée", className: "bg-red-50 text-red-700 border-red-200", icon: XCircle, dot: "bg-red-500" },
};

const TYPE_COLORS: Record<string, string> = {
  Interne: "bg-blue-500/90 text-white",
  Externe: "bg-purple-500/90 text-white",
  "En ligne": "bg-teal-500/90 text-white",
};

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export default function CourseCatalog() {
  const [searchTerm, setSearchTerm] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [inscriptions, setInscriptions] = useState<Inscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState<InscriptionFormData>({
    disponibilite: "temps_plein",
    date_debut_souhaitee: "",
    motivation: "",
  });

  const storedUser = JSON.parse(localStorage.getItem("user") || "null");

  // MODIFIÉ : le catalogue affiche les formations du service de l'apprenant
  const loadCourses = () => {
    const url = storedUser
      ? `${API_BASE}/users/${storedUser.id}/catalogue`
      : `${API_BASE}/formations`;
    fetch(url)
      .then((res) => { if (!res.ok) throw new Error("Erreur"); return res.json(); })
      .then((data: Course[]) => { setCourses(data); setLoading(false); })
      .catch((err) => { console.error(err); setError("Impossible de charger les formations."); setLoading(false); });
  };

  const loadInscriptions = () => {
    if (!storedUser) return;
    fetch(`${API_BASE}/users/${storedUser.id}/inscriptions`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Inscription[]) => setInscriptions(data))
      .catch((err) => console.error(err));
  };

  useEffect(() => { loadCourses(); loadInscriptions(); }, []);

  const getStatutPourFormation = (id_formation: number): string | null => {
    const inscription = inscriptions.find((i) => i.id_formation === id_formation);
    return inscription ? inscription.statut : null;
  };

  const openEnrollModal = (course: Course) => {
    if (!storedUser) { alert("Veuillez vous connecter."); return; }
    setFormData({ disponibilite: "temps_plein", date_debut_souhaitee: "", motivation: "" });
    setSelectedCourse(course);
  };

  const closeEnrollModal = () => { if (!enrolling) setSelectedCourse(null); };

  const submitEnroll = async () => {
    if (!selectedCourse) return;
    setEnrolling(true);
    try {
      const res = await fetch(`${API_BASE}/formations/${selectedCourse.id_formation}/inscrire`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: storedUser.id,
          disponibilite: formData.disponibilite,
          date_debut_souhaitee: formData.date_debut_souhaitee || null,
          motivation: formData.motivation || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) { alert(data.detail || "Erreur lors de l'inscription."); return; }
      setSelectedCourse(null);
      loadInscriptions();
    } catch (err) {
      console.error(err);
      alert("Erreur réseau lors de l'inscription.");
    } finally {
      setEnrolling(false);
    }
  };

  const filteredCourses = courses.filter(
    (course) =>
      course.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const nbInscrites = inscriptions.length;
  const nbDisponibles = courses.filter((c) => c.places_totales - c.places_prises > 0).length;

  return (
    <div className="space-y-6 -m-6 p-6 min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">

      {/* ================= HERO ================= */}
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-2xl">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-purple-300/20 blur-3xl" />

        <div className="relative p-5 md:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center shadow-lg ring-2 ring-white/30">
              <BookOpen className="h-6 w-6 md:h-7 md:w-7 text-white" />
            </div>
            <div className="text-white">
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/70 font-semibold mb-0.5">Catalogue</p>
              <h1 className="text-xl md:text-2xl font-bold drop-shadow-sm">Formations disponibles</h1>
              <p className="text-xs text-white/80 mt-0.5">
                Explorez et inscrivez-vous aux modules disponibles.
              </p>
            </div>
          </div>

          <div className="relative max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/70" />
            <input
              placeholder="Rechercher une formation..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-11 pl-11 pr-4 rounded-xl bg-white/15 backdrop-blur text-white placeholder-white/60 border border-white/20 focus:outline-none focus:ring-2 focus:ring-white/40 transition text-sm"
            />
          </div>
        </div>
      </div>

      {/* ================= STATISTIQUES ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={<Layers className="h-5 w-5" />} label="Formations" value={courses.length} color="blue" />
        <StatCard icon={<Sparkles className="h-5 w-5" />} label="Disponibles" value={nbDisponibles} color="emerald" />
        <StatCard icon={<GraduationCap className="h-5 w-5" />} label="Mes inscriptions" value={nbInscrites} color="purple" />
      </div>

      {/* ================= LISTE VERTICALE ================= */}
      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm text-slate-500">Chargement...</p>
          </div>
        </div>
      ) : error ? (
        <div className="rounded-[2rem] bg-white border border-red-100 shadow-md p-10 text-center text-sm text-red-500">{error}</div>
      ) : filteredCourses.length === 0 ? (
        <div className="rounded-[2rem] bg-white border border-slate-100 shadow-md p-12 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-blue-50 flex items-center justify-center">
            <Inbox className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-800">Aucune formation trouvée</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Essayez un autre mot-clé.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2 px-1">
            <Sparkles className="h-3.5 w-3.5 text-slate-400" />
            <h2 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              {filteredCourses.length} formation{filteredCourses.length > 1 ? "s" : ""}
            </h2>
          </div>

          {/* LISTE — pas de grille */}
          <div className="space-y-3">
            {filteredCourses.map((course) => {
              const statut = getStatutPourFormation(course.id_formation);
              return (
                <CourseRow
                  key={course.id_formation}
                  course={course}
                  statut={statut}
                  enrolling={enrolling}
                  selectedCourse={selectedCourse}
                  onEnroll={() => openEnrollModal(course)}
                />
              );
            })}
          </div>
        </>
      )}

      {/* ================= MODAL ================= */}
      {selectedCourse && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[1.75rem] shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="relative bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-5 py-4 text-white">
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "16px 16px" }} />
              <div className="relative flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center shrink-0">
                  <Send className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-bold">Demande d'inscription</h2>
                  <p className="text-xs text-white/80 truncate">{selectedCourse.titre}</p>
                </div>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5 text-sm">
                    <Clock className="h-3.5 w-3.5 text-slate-400" /> Disponibilité
                  </Label>
                  <select
                    value={formData.disponibilite}
                    onChange={(e) => setFormData({ ...formData, disponibilite: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 outline-none transition"
                  >
                    <option value="temps_plein">Temps plein</option>
                    <option value="temps_partiel">Temps partiel</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5 text-sm">
                    <CalendarDays className="h-3.5 w-3.5 text-slate-400" /> Date souhaitée
                  </Label>
                  <Input
                    type="date"
                    value={formData.date_debut_souhaitee}
                    onChange={(e) => setFormData({ ...formData, date_debut_souhaitee: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5 text-sm">
                    <MessageSquareQuote className="h-3.5 w-3.5 text-slate-400" /> Motivation
                  </Label>
                  <textarea
                    value={formData.motivation}
                    onChange={(e) => setFormData({ ...formData, motivation: e.target.value })}
                    rows={3}
                    placeholder="Pourquoi cette formation ?"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 outline-none resize-none transition"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <Button variant="outline" className="flex-1 rounded-xl" onClick={closeEnrollModal} disabled={enrolling}>
                  Annuler
                </Button>
                <Button className="flex-1 rounded-xl" onClick={submitEnroll} disabled={enrolling}>
                  {enrolling ? "Envoi..." : "Envoyer"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Ligne de formation (liste verticale) ---------- */
function CourseRow({ course, statut, enrolling, selectedCourse, onEnroll }: any) {
  const placesRestantes = course.places_totales - course.places_prises;
  const complet = placesRestantes <= 0;
  const typeColor = TYPE_COLORS[course.type] || "bg-slate-500/90 text-white";
  const statutInfo = statut ? STATUT_LABELS[statut] : null;
  const StatutIcon = statutInfo?.icon;
  const ratio = course.places_totales > 0 ? (course.places_prises / course.places_totales) * 100 : 0;

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all overflow-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3 sm:p-4">
        {/* Image à gauche */}
        <div className="relative shrink-0 w-full sm:w-36 md:w-40 h-32 sm:h-24 md:h-28 rounded-xl overflow-hidden bg-slate-100">
          <FormationImage
            image={course.image}
            titre={course.titre}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-2 left-2">
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full backdrop-blur shadow-sm ${typeColor}`}>
              {course.type}
            </span>
          </div>
          {complet && (
            <div className="absolute top-2 right-2">
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-500 text-white shadow-sm">
                Complet
              </span>
            </div>
          )}
        </div>

        {/* Contenu */}
        <div className="flex-1 min-w-0 w-full">
          <h3 className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2" title={course.titre}>
            {course.titre}
          </h3>

          <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Clock size={12} className="text-slate-400" />
              {course.duree} h
            </span>
            <span className="flex items-center gap-1">
              <Users size={12} className="text-slate-400" />
              {complet ? (
                <span className="text-red-500 font-medium">Complet</span>
              ) : (
                <span>{placesRestantes} place{placesRestantes > 1 ? "s" : ""}</span>
              )}
            </span>
          </div>

          {/* Barre de remplissage compacte */}
          <div className="mt-2 max-w-xs">
            <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  complet ? "bg-gradient-to-r from-red-400 to-red-600"
                  : ratio > 75 ? "bg-gradient-to-r from-amber-400 to-amber-600"
                  : "bg-gradient-to-r from-emerald-400 to-emerald-600"
                }`}
                style={{ width: `${Math.min(ratio, 100)}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {course.places_prises} / {course.places_totales} inscrits
            </p>
          </div>
        </div>

        {/* Action à droite */}
        <div className="shrink-0 w-full sm:w-auto">
          {statutInfo ? (
            <span className={`inline-flex items-center gap-1.5 justify-center text-xs px-3 py-2 rounded-lg font-medium border w-full sm:w-auto ${statutInfo.className}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${statutInfo.dot} ${statutInfo.pulse ? "animate-pulse" : ""}`} />
              <StatutIcon size={12} />
              {statutInfo.label}
            </span>
          ) : (
            <Button
              size="sm"
              className="w-full sm:w-auto rounded-lg"
              disabled={complet || (enrolling && selectedCourse?.id_formation === course.id_formation)}
              onClick={onEnroll}
            >
              {complet ? "Complet" : "S'inscrire"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: any) {
  const colors: any = {
    blue:    { grad: "from-blue-500 to-indigo-600",     ring: "ring-blue-100" },
    emerald: { grad: "from-emerald-400 to-emerald-600", ring: "ring-emerald-100" },
    purple:  { grad: "from-purple-500 to-pink-600",     ring: "ring-purple-100" },
  }[color];

  return (
    <div className={`rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow p-4 flex items-center gap-3 ring-1 ${colors.ring}`}>
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors.grad} text-white flex items-center justify-center shadow-md shrink-0`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-slate-400 truncate">{label}</p>
        <p className="text-xl font-bold text-slate-800 leading-tight">{value}</p>
      </div>
    </div>
  );
}