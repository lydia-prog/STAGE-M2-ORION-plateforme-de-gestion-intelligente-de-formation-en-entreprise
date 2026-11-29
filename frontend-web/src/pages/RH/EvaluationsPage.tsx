import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ClipboardList,
  TrendingUp,
  Award,
  Search,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Inbox,
} from 'lucide-react';
import { HrSidebar } from '../../components/RH/HrSidebar';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const NOTE_MAX = 20;
const NOTE_MIN = 10; // seuil de réussite (note sur 20)
const PAR_PAGE = 8;

interface Resultat {
  id_resultat: number;
  user_id: number;
  nom: string;
  id_evaluation: number;
  titre: string;
  note: number;
  reussite: number | boolean | string;
  date_passage: string | null;
}

type Filtre = 'toutes' | 'reussies' | 'echouees';
type Tri = 'recents' | 'meilleures' | 'basses';

// Accepte 1, true ou "1" selon la façon dont le backend renvoie la valeur
const estReussi = (valeur: number | boolean | string): boolean =>
  valeur === true || Number(valeur) === 1;

const initiales = (nom: string) =>
  nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || '?';

const COULEURS_AVATAR = [
  'bg-indigo-100 text-indigo-700',
  'bg-teal-100 text-teal-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-sky-100 text-sky-700',
];

const formatDate = (d: string | null) =>
  d
    ? new Date(d).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

const GRILLE =
  'md:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,1.6fr)_120px_110px]';

export const EvaluationsPage: React.FC = () => {
 
  const [resultats, setResultats] = useState<Resultat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filtre, setFiltre] = useState<Filtre>('toutes');
  const [tri, setTri] = useState<Tri>('recents');
  const [page, setPage] = useState(1);

  const charger = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/resultats`);
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const data = await res.json();
      setResultats(data);
    } catch (e) {
      setError(
        "Le serveur ne répond pas. Vérifiez que le backend est lancé, puis réessayez."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  // Retour à la page 1 quand on change la recherche, le filtre ou le tri
  useEffect(() => {
    setPage(1);
  }, [search, filtre, tri]);

  /* ---------- Statistiques ---------- */
  const total = resultats.length;
  const nbReussies = resultats.filter((r) => estReussi(r.reussite)).length;
  const nbEchouees = total - nbReussies;
  const nbSalaries = new Set(resultats.map((r) => r.user_id)).size;
  const moyenne =
    total > 0 ? resultats.reduce((s, r) => s + Number(r.note), 0) / total : 0;
  const tauxReussite = total > 0 ? (nbReussies / total) * 100 : 0;

  /* ---------- Liste filtrée, triée, paginée ---------- */
  const filtres = useMemo(() => {
    const q = search.trim().toLowerCase();
    let liste = resultats.filter((r) => {
      if (filtre === 'reussies' && !estReussi(r.reussite)) return false;
      if (filtre === 'echouees' && estReussi(r.reussite)) return false;
      if (!q) return true;
      return (
        r.nom.toLowerCase().includes(q) || r.titre.toLowerCase().includes(q)
      );
    });

    liste = [...liste].sort((a, b) => {
      if (tri === 'meilleures') return Number(b.note) - Number(a.note);
      if (tri === 'basses') return Number(a.note) - Number(b.note);
      const da = a.date_passage ? new Date(a.date_passage).getTime() : 0;
      const db = b.date_passage ? new Date(b.date_passage).getTime() : 0;
      return db - da;
    });
    return liste;
  }, [resultats, search, filtre, tri]);

  const nbPages = Math.max(1, Math.ceil(filtres.length / PAR_PAGE));
  const pageCourante = Math.min(page, nbPages);
  const debut = (pageCourante - 1) * PAR_PAGE;
  const visibles = filtres.slice(debut, debut + PAR_PAGE);

  return (
    <div className="flex h-screen bg-slate-50">
     <HrSidebar />

      <main className="flex-1 overflow-y-auto p-4 sm:p-8">
        <div className="mx-auto max-w-6xl">
          {/* En-tête */}
          <header className="mb-8 flex items-start gap-4">
            <div className="rounded-xl bg-indigo-600 p-3 text-white shadow-sm">
              <ClipboardList className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Suivi des évaluations
              </h1>
              <p className="mt-1 max-w-xl text-sm text-slate-500">
                Les notes et l’historique des examens passés par les salariés.
              </p>
            </div>
          </header>

          {/* Statistiques */}
          <section
            aria-label="Statistiques"
            className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3"
          >
            {/* Évaluations passées */}
            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    Évaluations passées
                  </p>
                  <ClipboardList
                    className="h-4 w-4 text-indigo-500"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-3 text-3xl font-bold leading-none text-slate-900">
                  {loading ? '…' : total}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  {loading
                    ? ' '
                    : `par ${nbSalaries} salarié${nbSalaries > 1 ? 's' : ''}`}
                </p>
              </CardContent>
            </Card>

            {/* Note moyenne */}
            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    Note moyenne
                  </p>
                  <TrendingUp
                    className="h-4 w-4 text-indigo-500"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-3 text-3xl font-bold leading-none text-slate-900">
                  {loading ? '…' : moyenne.toFixed(1)}
                  <span className="ml-1 text-base font-medium text-slate-400">
                    / {NOTE_MAX}
                  </span>
                </p>
                <BarreNote
                  note={moyenne}
                  reussi={moyenne >= NOTE_MIN}
                  className="mt-3"
                />
                <p className="mt-2 text-sm text-slate-500">
                  Seuil de réussite : {NOTE_MIN} / {NOTE_MAX}
                </p>
              </CardContent>
            </Card>

            {/* Taux de réussite */}
            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    Taux de réussite
                  </p>
                  <Award className="h-4 w-4 text-indigo-500" aria-hidden="true" />
                </div>
                <p className="mt-3 text-3xl font-bold leading-none text-slate-900">
                  {loading ? '…' : `${tauxReussite.toFixed(0)} %`}
                </p>
                <div
                  className="mt-3 flex h-2 overflow-hidden rounded-full bg-slate-100"
                  role="img"
                  aria-label={`${nbReussies} réussies, ${nbEchouees} échouées`}
                >
                  <div
                    className="bg-emerald-500 transition-all"
                    style={{ width: `${tauxReussite}%` }}
                  />
                  <div
                    className="bg-rose-400 transition-all"
                    style={{ width: total > 0 ? `${100 - tauxReussite}%` : '0%' }}
                  />
                </div>
                <p className="mt-2 text-sm text-slate-500">
                  {loading
                    ? ' '
                    : `${nbReussies} réussie${nbReussies > 1 ? 's' : ''}, ${nbEchouees} échouée${nbEchouees > 1 ? 's' : ''}`}
                </p>
              </CardContent>
            </Card>
          </section>

          {/* Liste des résultats */}
          <Card className="overflow-hidden border-slate-200 shadow-sm">
            {/* Outils : recherche, filtres, tri */}
            <div className="space-y-3 border-b border-slate-200 bg-white p-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <Input
                    placeholder="Rechercher un salarié ou une évaluation"
                    aria-label="Rechercher un salarié ou une évaluation"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border-slate-200 bg-white pl-9 focus-visible:ring-indigo-500"
                  />
                </div>
                <select
                  aria-label="Trier les résultats"
                  value={tri}
                  onChange={(e) => setTri(e.target.value as Tri)}
                  className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <option value="recents">Plus récentes</option>
                  <option value="meilleures">Meilleures notes</option>
                  <option value="basses">Notes les plus basses</option>
                </select>
              </div>

              <div
                role="group"
                aria-label="Filtrer par résultat"
                className="inline-flex rounded-lg bg-slate-100 p-1"
              >
                <BoutonFiltre
                  actif={filtre === 'toutes'}
                  onClick={() => setFiltre('toutes')}
                  label="Toutes"
                  nombre={total}
                />
                <BoutonFiltre
                  actif={filtre === 'reussies'}
                  onClick={() => setFiltre('reussies')}
                  label="Réussies"
                  nombre={nbReussies}
                />
                <BoutonFiltre
                  actif={filtre === 'echouees'}
                  onClick={() => setFiltre('echouees')}
                  label="Échouées"
                  nombre={nbEchouees}
                />
              </div>
            </div>

            {/* En-tête des colonnes (ordinateur) */}
            {!loading && !error && filtres.length > 0 && (
              <div
                className={`hidden gap-4 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-500 md:grid ${GRILLE}`}
              >
                <div>Salarié</div>
                <div>Évaluation</div>
                <div>Note</div>
                <div>Résultat</div>
                <div>Date</div>
              </div>
            )}

            <CardContent className="p-0">
              {loading ? (
                <Chargement />
              ) : error ? (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <p className="max-w-sm text-sm text-slate-600">{error}</p>
                  <button
                    onClick={charger}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                  >
                    <RotateCw className="h-4 w-4" aria-hidden="true" />
                    Réessayer
                  </button>
                </div>
              ) : filtres.length === 0 ? (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <div className="rounded-full bg-slate-100 p-3 text-slate-400">
                    <Inbox className="h-6 w-6" aria-hidden="true" />
                  </div>
                  {total === 0 ? (
                    <>
                      <p className="mt-4 font-medium text-slate-900">
                        Aucune évaluation passée
                      </p>
                      <p className="mt-1 max-w-sm text-sm text-slate-500">
                        Les résultats apparaissent ici dès qu’un salarié termine
                        une évaluation.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="mt-4 font-medium text-slate-900">
                        Aucun résultat trouvé
                      </p>
                      <p className="mt-1 max-w-sm text-sm text-slate-500">
                        Modifiez la recherche ou changez de filtre.
                      </p>
                      <button
                        onClick={() => {
                          setSearch('');
                          setFiltre('toutes');
                        }}
                        className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        Effacer la recherche et les filtres
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {visibles.map((r) => (
                    <LigneResultat key={r.id_resultat} r={r} />
                  ))}
                </ul>
              )}
            </CardContent>

            {/* Pagination */}
            {!loading && !error && filtres.length > PAR_PAGE && (
              <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-3">
                <p className="text-sm text-slate-500">
                  {debut + 1}–{Math.min(debut + PAR_PAGE, filtres.length)} sur{' '}
                  {filtres.length}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(pageCourante - 1)}
                    disabled={pageCourante === 1}
                    aria-label="Page précédente"
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="min-w-[4.5rem] text-center text-sm text-slate-600">
                    Page {pageCourante} / {nbPages}
                  </span>
                  <button
                    onClick={() => setPage(pageCourante + 1)}
                    disabled={pageCourante === nbPages}
                    aria-label="Page suivante"
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
};

/* ---------- Sous-composants ---------- */

const BarreNote: React.FC<{
  note: number;
  reussi: boolean;
  className?: string;
}> = ({ note, reussi, className = '' }) => {
  const largeur = Math.max(0, Math.min(100, (note / NOTE_MAX) * 100));
  return (
    <div
      className={`relative h-2 rounded-full bg-slate-100 ${className}`}
      role="img"
      aria-label={`Note ${note} sur ${NOTE_MAX}`}
    >
      <div
        className={`h-full rounded-full transition-all ${
          reussi ? 'bg-emerald-500' : 'bg-rose-400'
        }`}
        style={{ width: `${largeur}%` }}
      />
      {/* Repère du seuil de réussite */}
      <div
        className="absolute -top-0.5 h-3 w-px bg-slate-500"
        style={{ left: `${(NOTE_MIN / NOTE_MAX) * 100}%` }}
        aria-hidden="true"
      />
    </div>
  );
};

const BoutonFiltre: React.FC<{
  actif: boolean;
  onClick: () => void;
  label: string;
  nombre: number;
}> = ({ actif, onClick, label, nombre }) => (
  <button
    onClick={onClick}
    aria-pressed={actif}
    className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
      actif
        ? 'bg-white text-slate-900 shadow-sm'
        : 'text-slate-500 hover:text-slate-700'
    }`}
  >
    {label}
    <span className={`ml-1.5 ${actif ? 'text-indigo-600' : 'text-slate-400'}`}>
      {nombre}
    </span>
  </button>
);

const LigneResultat: React.FC<{ r: Resultat }> = ({ r }) => {
  const reussi = estReussi(r.reussite);
  const note = Number(r.note);
  const couleur = COULEURS_AVATAR[r.user_id % COULEURS_AVATAR.length];

  return (
    <li
      className={`grid grid-cols-1 items-center gap-2 px-4 py-4 transition-colors hover:bg-slate-50 md:gap-4 ${GRILLE}`}
    >
      {/* Salarié */}
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${couleur}`}
          aria-hidden="true"
        >
          {initiales(r.nom)}
        </div>
        <span className="truncate font-medium text-slate-900">{r.nom}</span>
      </div>

      {/* Évaluation */}
      <div className="min-w-0 truncate text-sm text-slate-600">{r.titre}</div>

      {/* Note */}
      <div>
        <p className="mb-1.5 text-sm font-semibold text-slate-900">
          {note}
          <span className="font-normal text-slate-400"> / {NOTE_MAX}</span>
        </p>
        <BarreNote note={note} reussi={reussi} />
      </div>

      {/* Résultat */}
      <div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
            reussi
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-rose-50 text-rose-700'
          }`}
        >
          {reussi ? (
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {reussi ? 'Réussie' : 'Échouée'}
        </span>
      </div>

      {/* Date */}
      <div className="text-sm text-slate-500">{formatDate(r.date_passage)}</div>
    </li>
  );
};

const Chargement: React.FC = () => (
  <div aria-busy="true" aria-label="Chargement des résultats">
    {Array.from({ length: 5 }).map((_, i) => (
      <div
        key={i}
        className="flex animate-pulse items-center gap-4 border-b border-slate-100 px-4 py-4 last:border-b-0"
      >
        <div className="h-9 w-9 rounded-full bg-slate-100" />
        <div className="h-3 w-1/4 rounded bg-slate-100" />
        <div className="h-3 w-1/4 rounded bg-slate-100" />
        <div className="ml-auto h-3 w-1/6 rounded bg-slate-100" />
      </div>
    ))}
  </div>
);