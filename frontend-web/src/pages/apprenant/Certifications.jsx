import React, { useState, useEffect, useMemo } from "react";
import { Award, Download, Calendar, Clock, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { genererCertificat } from "../../utils/genererCertificat";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function formatDateFr(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("fr-FR");
}

export default function Certifications() {
  const [certifications, setCertifications] = useState([]);
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const storedUser = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    if (!storedUser) {
      setError("Utilisateur non connecté.");
      setLoading(false);
      return;
    }

    Promise.all([
      fetch(`${API_URL}/users/${storedUser.id}/certifications`).then((res) => {
        if (!res.ok) throw new Error("Erreur lors du chargement des certifications");
        return res.json();
      }),
      fetch(`${API_URL}/formations`).then((res) => (res.ok ? res.json() : [])).catch(() => []),
    ])
      .then(([certData, formData]) => {
        setCertifications(certData);
        setFormations(formData);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Impossible de charger les certifications.");
        setLoading(false);
      });
  }, []);

  // Certifications enrichies (durée, numéro) et filtrées par la recherche
  const certsAffichees = useMemo(() => {
    const query = search.trim().toLowerCase();
    return certifications
      .map((c) => {
        const formation = formations.find((f) => f.titre === c.intitule);
        return {
          ...c,
          numero: `CERT-${String(c.id).padStart(3, "0")}`,
          duree: formation ? formation.duree : null,
        };
      })
      .filter((c) => !query || c.intitule.toLowerCase().includes(query));
  }, [certifications, formations, search]);

  // Télécharge le certificat PDF (même modèle que la page admin)
  function handleDownload(cert) {
    genererCertificat({
      nom: storedUser.nom,
      formation: cert.intitule,
      duree: cert.duree ?? "—",
      date: formatDateFr(cert.date_obtention),
      numero: cert.numero,
      responsable: "Responsable Formation",
    });
  }

  return (
    <div className="space-y-8">

      {/* En-tête */}
      <Card>
        <CardContent className="pt-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Mes certifications</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Retrouvez et téléchargez les certificats obtenus à l'issue de vos formations.
              </p>
            </div>
          </div>

          <div className="text-center md:text-right">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Certificats obtenus</p>
            <p className="text-3xl font-bold text-slate-800">{certifications.length}</p>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-sm text-muted-foreground">Chargement...</p>
      ) : error ? (
        <p className="text-sm text-red-500">{error}</p>
      ) : certifications.length === 0 ? (
        <Card>
          <CardContent className="py-12 flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
              <Award className="h-7 w-7" />
            </div>
            <p className="font-medium text-slate-700">Aucune certification pour le moment</p>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
              Réussissez l'évaluation d'une formation pour obtenir votre premier certificat.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">

          {/* Recherche */}
          <div className="relative max-w-sm">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher une certification..."
              className="w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {certsAffichees.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun résultat pour « {search} ».</p>
          ) : (
            <Card>
              <CardContent className="p-0 divide-y divide-slate-100">
                {certsAffichees.map((cert) => (
                  <div
                    key={cert.id}
                    className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition"
                  >
                    <div className="w-10 h-10 shrink-0 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Award className="h-5 w-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-800 truncate">{cert.intitule}</h3>
                      <p className="text-xs text-muted-foreground">{cert.numero}</p>
                    </div>

                    <span className="hidden sm:flex items-center gap-1.5 text-sm text-slate-600">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      {formatDateFr(cert.date_obtention)}
                    </span>

                    {cert.duree !== null && (
                      <span className="hidden md:flex items-center gap-1.5 text-sm text-slate-600">
                        <Clock className="h-4 w-4 text-slate-400" />
                        {cert.duree} h
                      </span>
                    )}

                    <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Validé</Badge>

                    <Button
                      variant="outline"
                      size="icon"
                      title="Télécharger le certificat"
                      aria-label="Télécharger le certificat"
                      onClick={() => handleDownload(cert)}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}