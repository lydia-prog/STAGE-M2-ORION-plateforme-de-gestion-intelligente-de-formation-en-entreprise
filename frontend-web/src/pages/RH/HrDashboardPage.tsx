import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Users, TrendingUp, Clock, GraduationCap, Award } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { HrSidebar } from '../../components/RH/HrSidebar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';


const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

interface UserInfo {
  id: number;
  nom: string;
  role: string;
}

interface Resultat {
  reussite: boolean;
}

interface Inscription {
  id_inscription: number;
  user_id: number;
  id_formation: number;
  statut: string;
}

interface FormationInfo {
  id_formation: number;
  titre: string;
}

interface StatFormation {
  id_formation: number;
  titre: string;
  inscrits: number;
  en_attente: number;
  evaluations_passees: number;
  reussites: number;
  taux_reussite: number;
}

interface Statistiques {
  total_apprenants: number;
  total_formations: number;
  formations_actives: number;
  inscriptions: { en_attente: number; en_cours: number; refusees: number };
  evaluations: { total: number; passages: number; reussites: number; taux_reussite: number };
  certifications: number;
  par_formation: StatFormation[];
}

function StatCard({ label, value, icon, iconBg, iconColor }: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="rounded-2xl bg-white shadow-sm p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className={`w-9 h-9 rounded-full flex items-center justify-center ${iconBg} ${iconColor}`}>
          {icon}
        </span>
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
        <p className="text-xs text-slate-500 mt-0.5">{label}</p>
      </div>
    </div>
  );
}

function classeTaux(taux: number, passages: number) {
  if (passages === 0) return "bg-slate-100 text-slate-500";
  if (taux >= 70) return "bg-emerald-100 text-emerald-700";
  if (taux >= 40) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

export const HrDashboardPage: React.FC = () => {
  

  const [users, setUsers] = useState<UserInfo[]>([]);
  const [resultats, setResultats] = useState<Resultat[]>([]);
  const [inscriptions, setInscriptions] = useState<Inscription[]>([]);
  const [formations, setFormations] = useState<FormationInfo[]>([]);
  const [stats, setStats] = useState<Statistiques | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/admin/users/`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/resultats`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/inscriptions`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/formations`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/statistiques`).then((res) => (res.ok ? res.json() : null)).catch(() => null),
    ]).then(([usersData, resultatsData, inscriptionsData, formationsData, statsData]) => {
      setUsers(usersData);
      setResultats(resultatsData);
      setInscriptions(inscriptionsData);
      setFormations(formationsData);
      setStats(statsData);
      setLoading(false);
    }).catch((err) => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const getNomUtilisateur = (user_id: number) => users.find((u) => u.id === user_id)?.nom || `Utilisateur #${user_id}`;
  const getTitreFormation = (id_formation: number) => formations.find((f) => f.id_formation === id_formation)?.titre || `Formation #${id_formation}`;

  const salariesActifs = users.filter((u) => u.role === 'employé' || u.role === 'apprenant').length;
  const enAttente = inscriptions.filter((i) => i.statut === 'en_attente');
  const enCours = inscriptions.filter((i) => i.statut === 'en_cours').length;
  const tauxReussite = resultats.length > 0
    ? Math.round((resultats.filter((r) => r.reussite).length / resultats.length) * 100)
    : null;

  const chartData = formations
    .map((f) => {
      const insc = inscriptions.filter((i) => i.id_formation === f.id_formation);
      return {
        name: f.titre.length > 14 ? f.titre.slice(0, 14) + "…" : f.titre,
        "En attente": insc.filter((i) => i.statut === 'en_attente').length,
        "En cours": insc.filter((i) => i.statut === 'en_cours').length,
      };
    })
    .filter((d) => d["En attente"] > 0 || d["En cours"] > 0);

  // Taux de réussite par formation (uniquement celles dont l'évaluation a été passée)
  const tauxData = (stats?.par_formation ?? [])
    .filter((f) => f.evaluations_passees > 0)
    .map((f) => ({
      name: f.titre.length > 14 ? f.titre.slice(0, 14) + "…" : f.titre,
      "Taux de réussite (%)": f.taux_reussite,
    }));

  return (
    <div className="flex h-screen">
    <HrSidebar />

      <main className="flex-1 overflow-y-auto bg-gradient-to-br from-rose-100 via-fuchsia-100 to-indigo-200 p-6">
        {loading ? (
          <p className="text-sm text-slate-600">Chargement...</p>
        ) : (
          <>
            {/* En-tête */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-800">Tableau de bord RH</h1>
                <p className="text-sm text-slate-600 mt-1">Suivi des inscriptions, des évaluations et des certifications.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <StatCard
                label="Salariés actifs"
                value={salariesActifs}
                icon={<Users className="h-4 w-4" />}
                iconBg="bg-indigo-100"
                iconColor="text-indigo-600"
              />
              <StatCard
                label="Taux de réussite"
                value={tauxReussite !== null ? `${tauxReussite}%` : "—"}
                icon={<TrendingUp className="h-4 w-4" />}
                iconBg="bg-emerald-100"
                iconColor="text-emerald-600"
              />
              <StatCard
                label="Demandes en attente"
                value={enAttente.length}
                icon={<Clock className="h-4 w-4" />}
                iconBg="bg-amber-100"
                iconColor="text-amber-600"
              />
              <StatCard
                label="Inscriptions en cours"
                value={enCours}
                icon={<GraduationCap className="h-4 w-4" />}
                iconBg="bg-sky-100"
                iconColor="text-sky-600"
              />
              <StatCard
                label="Certifications délivrées"
                value={stats ? stats.certifications : "—"}
                icon={<Award className="h-4 w-4" />}
                iconBg="bg-rose-100"
                iconColor="text-rose-600"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Card className="rounded-2xl shadow-sm border-none">
                <CardHeader>
                  <CardTitle className="text-base">Demandes par formation</CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Aucune donnée pour le moment.</p>
                  ) : (
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="En attente" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="En cours" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              <Card className="rounded-2xl shadow-sm border-none">
                <CardHeader>
                  <CardTitle className="text-base">Taux de réussite par formation</CardTitle>
                </CardHeader>
                <CardContent>
                  {tauxData.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Aucune évaluation passée pour le moment.</p>
                  ) : (
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={tauxData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar dataKey="Taux de réussite (%)" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Tableau récapitulatif par formation */}
            {stats && (
              <Card className="rounded-2xl shadow-sm border-none mb-6">
                <CardHeader>
                  <CardTitle className="text-base">Récapitulatif par formation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-xs uppercase tracking-wider text-slate-500 border-b">
                          <th className="py-2 pr-4 font-semibold">Formation</th>
                          <th className="py-2 px-4 font-semibold text-center">Inscrits</th>
                          <th className="py-2 px-4 font-semibold text-center">En attente</th>
                          <th className="py-2 px-4 font-semibold text-center">Évaluations passées</th>
                          <th className="py-2 px-4 font-semibold text-center">Réussites</th>
                          <th className="py-2 pl-4 font-semibold text-center">Taux</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {stats.par_formation.map((f) => (
                          <tr key={f.id_formation} className="hover:bg-slate-50">
                            <td className="py-3 pr-4 font-medium text-slate-800">{f.titre}</td>
                            <td className="py-3 px-4 text-center">{f.inscrits}</td>
                            <td className="py-3 px-4 text-center">{f.en_attente}</td>
                            <td className="py-3 px-4 text-center">{f.evaluations_passees}</td>
                            <td className="py-3 px-4 text-center">{f.reussites}</td>
                            <td className="py-3 pl-4 text-center">
                              <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${classeTaux(f.taux_reussite, f.evaluations_passees)}`}>
                                {f.evaluations_passees > 0 ? `${f.taux_reussite}%` : "—"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="rounded-2xl shadow-sm border-none">
              <CardHeader>
                <CardTitle className="text-base">Demandes à traiter en priorité</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {enAttente.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Aucune demande en attente pour le moment.</p>
                ) : (
                  <>
                    {enAttente.slice(0, 3).map((insc) => (
                      <div key={insc.id_inscription} className="flex items-center gap-3 p-3 rounded-lg border border-amber-200 bg-amber-50">
                        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                        <p className="text-sm text-amber-900">
                          <span className="font-medium">{getNomUtilisateur(insc.user_id)}</span> attend une réponse pour "{getTitreFormation(insc.id_formation)}"
                        </p>
                      </div>
                    ))}
                    {enAttente.length > 3 && (
                      <Link
                       to="/hr/assignments"
                       className="text-sm text-indigo-600 underline-offset-4 hover:underline"
                        >
                         Voir les {enAttente.length - 3} autres demandes →
                        </Link>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
};