import { useMemo, useState, useEffect } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import AdminLayout from "../../components/admin/AdminLayout";
import CertificationTable from "../../components/certifications/CertificationTable";
import { genererCertificat } from "../../utils/genererCertificat";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function daysUntil(date) {
  if (!date) return Infinity;
  return Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24));
}

function formatDateFr(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("fr-FR");
}

export default function CertificationListPage() {
  const [certifications, setCertifications] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [formationsMap, setFormationsMap] = useState({});
  const [dureesMap, setDureesMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [certRes, usersRes, formRes] = await Promise.all([
        fetch(`${API_URL}/certifications`),
        fetch(`${API_URL}/admin/users/`),
        fetch(`${API_URL}/formations`),
      ]);
      if (!certRes.ok) throw new Error("Erreur lors du chargement des certifications");

      const certData = await certRes.json();
      const usersData = usersRes.ok ? await usersRes.json() : [];
      const formData = formRes.ok ? await formRes.json() : [];

      const uMap = {};
      usersData.forEach((u) => { uMap[u.id] = u.nom; });
      const fMap = {};
      formData.forEach((f) => { fMap[f.id_formation] = f.titre; });
      const dMap = {};
      formData.forEach((f) => { dMap[f.id_formation] = f.duree; });

      setUsersMap(uMap);
      setFormationsMap(fMap);
      setDureesMap(dMap);
      setCertifications(certData);
    } catch (err) {
      setError(err.message || "Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Enrichit les données brutes avec les noms résolus
  const enrichedCertifications = useMemo(() => {
    return certifications.map((c) => ({
      id: c.id,
      code: c.code || `CERT-${String(c.id).padStart(3, "0")}`,
      nom: c.intitule,
      nom_apprenant: usersMap[c.user_id] || `Utilisateur #${c.user_id}`,
      formation_nom: c.id_formation ? (formationsMap[c.id_formation] || `Formation #${c.id_formation}`) : "—",
      formation_duree: dureesMap[c.id_formation] ?? "—",
      date_delivrance: c.date_obtention,
      date_expiration: c.date_expiration,
    }));
  }, [certifications, usersMap, formationsMap, dureesMap]);

  async function handleDelete(id) {
    const confirmation = window.confirm("Supprimer cette certification ?");
    if (!confirmation) return;

    try {
      const res = await fetch(`${API_URL}/certifications/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Échec de la suppression");
      setCertifications((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      alert(err.message || "Erreur lors de la suppression");
    }
  }

  // Télécharge le certificat PDF d'une certification
  function handleDownloadCertificate(c) {
    genererCertificat({
      nom: c.nom_apprenant,
      formation: c.formation_nom !== "—" ? c.formation_nom : c.nom,
      duree: c.formation_duree,
      date: formatDateFr(c.date_delivrance),
      numero: c.code,
      responsable: "Responsable Formation",
    });
  }

  const stats = useMemo(() => {
    const expirantBientot = enrichedCertifications.filter((c) => {
      const days = daysUntil(c.date_expiration);
      return days >= 0 && days <= 30;
    }).length;

    const expirees = enrichedCertifications.filter(
      (c) => c.date_expiration && daysUntil(c.date_expiration) < 0
    ).length;

    return {
      total: enrichedCertifications.length,
      expirantBientot,
      expirees,
    };
  }, [enrichedCertifications]);

  const filteredCertifications = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return enrichedCertifications;

    return enrichedCertifications.filter((c) =>
      [c.code, c.nom, c.nom_apprenant, c.formation_nom]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(query))
    );
  }, [enrichedCertifications, search]);

  function handleExportPDF() {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("SmartTrain — Certifications délivrées", 14, 18);

    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(
      `Exporté le ${new Date().toLocaleDateString("fr-FR")} — ${filteredCertifications.length} certification(s)`,
      14,
      25
    );

    autoTable(doc, {
      startY: 32,
      head: [["Code", "Certification", "Apprenant", "Formation", "Délivrée le", "Expire le"]],
      body: filteredCertifications.map((c) => [
        c.code,
        c.nom,
        c.nom_apprenant,
        c.formation_nom,
        formatDateFr(c.date_delivrance),
        formatDateFr(c.date_expiration),
      ]),
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [79, 70, 229] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });

    doc.save(`certifications_${new Date().toISOString().slice(0, 10)}.pdf`);
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-slate-50 p-6">

        {/* ==============================
            EN-TÊTE
        ============================== */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Certifications
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Vue d'ensemble des certifications délivrées, avec alerte avant expiration.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportPDF}
            disabled={filteredCertifications.length === 0}
            className="flex items-center gap-2 self-start rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Exporter en PDF
          </button>
        </div>

        {/* ==============================
            STATISTIQUES
        ============================== */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Total délivrées</p>
            <p className="mt-1 text-2xl font-bold text-slate-800">{stats.total}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Expirent bientôt (30 j)</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">{stats.expirantBientot}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Expirées</p>
            <p className="mt-1 text-2xl font-bold text-red-600">{stats.expirees}</p>
          </div>
        </div>

        {/* ==============================
            RECHERCHE
        ============================== */}
        <div className="mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par apprenant, code ou formation..."
            className="w-full max-w-sm rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:w-80"
          />
        </div>

        {/* ==============================
            TABLEAU
        ============================== */}
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          {loading ? (
            <div className="p-10 text-center">
              <p className="text-sm text-slate-500">Chargement des certifications...</p>
            </div>
          ) : error ? (
            <div className="p-10 text-center">
              <p className="text-sm text-red-600">{error}</p>
              <button
                onClick={fetchData}
                className="mt-4 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
              >
                Réessayer
              </button>
            </div>
          ) : certifications.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-600">
                Aucune certification délivrée pour le moment.
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Les certifications apparaîtront ici une fois délivrées aux apprenants.
              </p>
            </div>
          ) : filteredCertifications.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm text-slate-500">
                Aucun résultat pour « {search} ».
              </p>
            </div>
          ) : (
            <CertificationTable
              certifications={filteredCertifications}
              onDelete={handleDelete}
              onDownload={handleDownloadCertificate}
            />
          )}
        </div>

      </div>
    </AdminLayout>
  );
}