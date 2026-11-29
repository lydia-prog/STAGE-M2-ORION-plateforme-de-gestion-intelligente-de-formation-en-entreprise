import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import FormationForm from "../../components/formations/FormationForm";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function FormationFormPage() {
  const navigate = useNavigate();
  const { id } = useParams(); // pas d'id = création, id = modification
  const isEditing = Boolean(id);

  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState(null);

  // Mode modification : on charge la formation à modifier
  useEffect(() => {
    if (!isEditing) return;

    async function loadFormation() {
      setLoading(true);
      setLoadError(null);
      try {
        const res = await fetch(`${API_BASE}/formations/${id}`);
        if (res.status === 404) throw new Error("Formation introuvable.");
        if (!res.ok) throw new Error("Impossible de charger la formation.");
        const found = await res.json();

        setInitialData({
          ...found,
          id: found.id_formation,
          // la durée est stockée en heures, comme dans le formulaire
          duree: found.duree ?? "",
        });
      } catch (err) {
        setLoadError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadFormation();
  }, [id, isEditing]);

  // Envoi de la photo
  async function uploadImage(idFormation, file) {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${API_BASE}/formations/${idFormation}/image`, {
      method: "POST",
      body: formData, // pas de Content-Type : le navigateur le gère
    });

    if (!res.ok) {
      let message = "Échec de l'envoi de l'image.";
      try {
        const err = await res.json();
        if (typeof err.detail === "string") message = err.detail;
      } catch {
        // message par défaut
      }
      throw new Error(message);
    }
  }

  // Suppression de la photo actuelle
  async function deleteImage(idFormation) {
    const res = await fetch(`${API_BASE}/formations/${idFormation}/image`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Échec de la suppression de l'image.");
  }

  // Enregistrement : formation d'abord, puis photo
  async function handleSubmit(values, imageFile, removeImage) {
    const payload = {
      ...values,
      // la durée est envoyée telle quelle, en heures
      // on garde le manager actuel (sinon le PUT le remettrait à vide)
      manager_id: initialData?.manager_id ?? null,
    };

    const url = isEditing
      ? `${API_BASE}/formations/${id}`
      : `${API_BASE}/formations`;

    const res = await fetch(url, {
      method: isEditing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      let message = "Erreur lors de l'enregistrement de la formation.";
      try {
        const err = await res.json();
        if (typeof err.detail === "string") message = err.detail;
      } catch {
        // on garde le message par défaut
      }
      throw new Error(message);
    }

    const saved = await res.json();
    const idFormation = isEditing ? id : saved.id_formation;

    try {
      if (imageFile) {
        await uploadImage(idFormation, imageFile);
      } else if (isEditing && removeImage) {
        await deleteImage(idFormation);
      }
    } catch (err) {
      setTimeout(() => navigate("/admin/formations"), 2500);
      throw new Error(
        `Formation enregistrée, mais la photo n'a pas pu être traitée : ${err.message}`
      );
    }

    // Retour à la liste après le message de succès
    setTimeout(() => navigate("/admin/formations"), 1200);
  }

  function handleCancel() {
    navigate("/admin/formations");
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="mb-6">
          <button
            onClick={handleCancel}
            className="text-sm font-medium text-indigo-600 hover:underline"
          >
            ← Retour aux formations
          </button>
        </div>

        {loading && (
          <p className="text-sm text-gray-500">Chargement de la formation...</p>
        )}

        {loadError && (
          <div className="max-w-lg rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {loadError}
          </div>
        )}

        {!loading && !loadError && (
          <FormationForm
            key={id || "nouvelle"}
            initialData={initialData}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        )}
      </div>
    </AdminLayout>
  );
}