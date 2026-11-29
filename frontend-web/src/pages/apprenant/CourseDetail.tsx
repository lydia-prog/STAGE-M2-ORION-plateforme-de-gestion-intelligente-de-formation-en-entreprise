import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import FormationImage from "@/components/formations/FormationImage";

interface Formation {
  id_formation: number;
  titre: string;
  description: string | null;
  type: string;
  duree: number;
  statut: string;
  places_totales: number;
  places_prises: number;
  image: string | null;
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

const STATUT_LABELS: Record<string, { label: string; className: string }> = {
  en_attente: { label: "En attente de validation RH", className: "bg-amber-50 text-amber-600 border border-amber-200" },
  en_cours: { label: "Inscrit", className: "bg-green-50 text-green-600 border border-green-200" },
  refusee: { label: "Demande refusée", className: "bg-red-50 text-red-600 border border-red-200" },
};

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formation, setFormation] = useState<Formation | null>(null);
  const [inscription, setInscription] = useState<Inscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [formData, setFormData] = useState<InscriptionFormData>({
    disponibilite: "temps_plein",
    date_debut_souhaitee: "",
    motivation: "",
  });

  const storedUser = JSON.parse(localStorage.getItem("user") || "null");

  const loadFormation = () => {
    fetch(`${API_BASE}/formations/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Formation introuvable");
        return res.json();
      })
      .then((data: Formation) => {
        setFormation(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Impossible de charger cette formation.");
        setLoading(false);
      });
  };

  const loadInscription = () => {
    if (!storedUser) return;
    fetch(`${API_BASE}/users/${storedUser.id}/inscriptions`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Inscription[]) => {
        const found = data.find((i) => i.id_formation === Number(id));
        setInscription(found || null);
      })
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    loadFormation();
    loadInscription();
  }, [id]);

  const openModal = () => {
    if (!storedUser) {
      alert("Veuillez vous connecter pour vous inscrire à une formation.");
      return;
    }
    setFormData({ disponibilite: "temps_plein", date_debut_souhaitee: "", motivation: "" });
    setShowModal(true);
  };

  const submitEnroll = async () => {
    if (!formation) return;

    setEnrolling(true);
    try {
      const res = await fetch(`${API_BASE}/formations/${formation.id_formation}/inscrire`, {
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

      if (!res.ok) {
        alert(data.detail || "Erreur lors de l'inscription.");
        return;
      }

      setShowModal(false);
      loadInscription();
      loadFormation(); // places_prises n'est mis à jour qu'à la validation RH, mais on rafraîchit par cohérence
    } catch (err) {
      console.error(err);
      alert("Erreur réseau lors de l'inscription.");
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto p-6">Chargement...</div>;
  if (error || !formation) return <div className="max-w-4xl mx-auto p-6 text-red-500">{error || "Formation introuvable."}</div>;

  const placesRestantes = formation.places_totales - formation.places_prises;
  const complet = placesRestantes <= 0;
  const statutInfo = inscription ? STATUT_LABELS[inscription.statut] : null;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-gray-500 hover:text-slate-700"
      >
        ← Retour au catalogue
      </button>

      <div className="bg-white p-6 rounded-2xl shadow-sm space-y-4">
        {/* Photo de la formation */}
        <FormationImage
          image={formation.image}
          titre={formation.titre}
          className="h-56 w-full rounded-xl"
        />

        <div>
          <span className="text-xs font-semibold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full">
            {formation.type}
          </span>
          <h1 className="text-2xl font-bold text-slate-800 mt-3">{formation.titre}</h1>
          {formation.description && (
            <p className="text-gray-600 mt-3">{formation.description}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-6 text-sm text-gray-500 border-t pt-4">
          <span>Durée : {formation.duree} h</span>
          <span>
            {complet ? (
              <span className="text-red-500 font-medium">Complet</span>
            ) : (
              `${placesRestantes} place${placesRestantes > 1 ? "s" : ""} restante${placesRestantes > 1 ? "s" : ""}`
            )}
          </span>
        </div>

        <div className="pt-2">
          {statutInfo ? (
            <div className={`inline-block text-sm px-4 py-2 rounded-lg font-medium ${statutInfo.className}`}>
              {statutInfo.label}
            </div>
          ) : (
            <button
              onClick={openModal}
              disabled={complet}
              className="bg-blue-600 text-white text-sm px-5 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {complet ? "Complet" : "S'inscrire"}
            </button>
          )}
        </div>
      </div>

      {/* --- MODAL DE DEMANDE D'INSCRIPTION --- */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Demande d'inscription</h2>
              <p className="text-sm text-gray-500 mt-1">{formation.titre}</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Disponibilité</label>
                <select
                  value={formData.disponibilite}
                  onChange={(e) => setFormData({ ...formData, disponibilite: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                >
                  <option value="temps_plein">Temps plein</option>
                  <option value="temps_partiel">Temps partiel</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date de début souhaitée</label>
                <input
                  type="date"
                  value={formData.date_debut_souhaitee}
                  onChange={(e) => setFormData({ ...formData, date_debut_souhaitee: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Motivation / commentaire</label>
                <textarea
                  value={formData.motivation}
                  onChange={(e) => setFormData({ ...formData, motivation: e.target.value })}
                  rows={3}
                  placeholder="Pourquoi souhaitez-vous suivre cette formation ?"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => !enrolling && setShowModal(false)}
                disabled={enrolling}
                className="flex-1 border border-gray-300 text-gray-700 text-sm py-2 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 transition"
              >
                Annuler
              </button>
              <button
                onClick={submitEnroll}
                disabled={enrolling}
                className="flex-1 bg-blue-600 text-white text-sm py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {enrolling ? "Envoi..." : "Envoyer la demande"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}