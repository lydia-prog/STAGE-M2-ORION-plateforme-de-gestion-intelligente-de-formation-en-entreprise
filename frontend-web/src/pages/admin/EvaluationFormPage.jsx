import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import EvaluationForm from "../../components/evaluations/EvaluationForm";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function EvaluationFormPage() {
  const navigate = useNavigate();

  const [formations, setFormations] = useState([]);
  const [loadingFormations, setLoadingFormations] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Chargement des formations réelles
  useEffect(() => {
    async function fetchFormations() {
      try {
        const res = await fetch(`${API_URL}/formations`);
        if (!res.ok) throw new Error("Impossible de charger les formations");
        const data = await res.json();
        setFormations(data);
      } catch (err) {
        setError(err.message || "Erreur lors du chargement des formations");
      } finally {
        setLoadingFormations(false);
      }
    }
    fetchFormations();
  }, []);

  // Soumission vers le backend
  async function handleSubmit(data) {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/evaluations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const detail = await res.json().catch(() => null);
        throw new Error(detail?.detail || "Échec de la création de l'évaluation");
      }

      navigate("/admin/evaluations");
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-slate-50 p-6">

        {/* ==============================
            EN-TÊTE
        ============================== */}
        <div className="mb-6">

          <h1 className="text-2xl font-bold text-slate-800">
            Nouvelle évaluation
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Rattachée à une formation existante,
            avec son seuil de réussite.
          </p>

        </div>

        {/* ==============================
            MESSAGE D'ERREUR
        ============================== */}
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* ==============================
            FORMULAIRE
        ============================== */}
        <div className="rounded-xl bg-white p-6 shadow-sm">

          {loadingFormations ? (
            <p className="text-sm text-slate-500">Chargement des formations...</p>
          ) : (
            <EvaluationForm
              formations={formations}
              onSubmit={handleSubmit}
              submitting={submitting}
            />
          )}

        </div>

      </div>
    </AdminLayout>
  );
}