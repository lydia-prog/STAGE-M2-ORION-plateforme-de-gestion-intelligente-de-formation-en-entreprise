import React, { useState, useEffect, useMemo } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Award,
  Loader2,
  Inbox,
  Target,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

interface Formation {
  id_formation: number;
  titre: string;
}

interface Evaluation {
  id_evaluation: number;
  id_formation: number | null;
}

interface Resultat {
  id_evaluation: number;
  reussite: boolean;
}

/* ---------- Helpers ---------- */

type PerfLevel = 'excellent' | 'bien' | 'moyen' | 'faible';

function getPerfLevel(taux: number): PerfLevel {
  if (taux >= 80) return 'excellent';
  if (taux >= 60) return 'bien';
  if (taux >= 40) return 'moyen';
  return 'faible';
}

const PERF_CONFIG: Record<
  PerfLevel,
  {
    label: string;
    barClass: string;
    textClass: string;
    badgeClass: string;
    icon: React.ElementType;
  }
> = {
  excellent: {
    label: 'Excellent',
    barClass: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    textClass: 'text-emerald-700',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: TrendingUp,
  },
  bien: {
    label: 'Bien',
    barClass: 'bg-gradient-to-r from-blue-500 to-indigo-500',
    textClass: 'text-blue-700',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: TrendingUp,
  },
  moyen: {
    label: 'Moyen',
    barClass: 'bg-gradient-to-r from-amber-500 to-orange-500',
    textClass: 'text-amber-700',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Target,
  },
  faible: {
    label: 'Faible',
    barClass: 'bg-gradient-to-r from-rose-500 to-red-500',
    textClass: 'text-rose-700',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: TrendingDown,
  },
};

/* ---------- Composant ---------- */

export const ComplianceChart: React.FC = () => {
  const [formations, setFormations] = useState<Formation[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [resultats, setResultats] = useState<Resultat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/formations`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/evaluations`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/resultats`).then((res) => (res.ok ? res.json() : [])),
    ])
      .then(([formationsData, evaluationsData, resultatsData]) => {
        setFormations(formationsData);
        setEvaluations(evaluationsData);
        setResultats(resultatsData);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  /* ---------- Calculs ---------- */

  const tauxParFormation = useMemo(() => {
    return formations
      .map((formation) => {
        const evalIds = evaluations
          .filter((e) => e.id_formation === formation.id_formation)
          .map((e) => e.id_evaluation);

        const resultatsFormation = resultats.filter((r) =>
          evalIds.includes(r.id_evaluation)
        );

        if (resultatsFormation.length === 0) return null;

        const reussites = resultatsFormation.filter((r) => r.reussite).length;
        const taux = Math.round((reussites / resultatsFormation.length) * 100);

        return {
          titre: formation.titre,
          taux,
          total: resultatsFormation.length,
          reussites,
          level: getPerfLevel(taux),
        };
      })
      .filter(
        (f): f is NonNullable<typeof f> => f !== null
      )
      .sort((a, b) => b.taux - a.taux); // tri décroissant par taux
  }, [formations, evaluations, resultats]);

  /* ---------- Stats globales ---------- */

  const globalStats = useMemo(() => {
    if (tauxParFormation.length === 0) return { moyenne: 0, meilleur: null };
    const moyenne = Math.round(
      tauxParFormation.reduce((acc, f) => acc + f.taux, 0) / tauxParFormation.length
    );
    const meilleur = tauxParFormation[0];
    return { moyenne, meilleur };
  }, [tauxParFormation]);

  /* ---------- Rendu ---------- */

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">
                Taux de réussite par formation
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {tauxParFormation.length} formation
                {tauxParFormation.length > 1 ? 's' : ''} évaluée
                {tauxParFormation.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>

          {!loading && tauxParFormation.length > 0 && (
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Moyenne</p>
              <p className={`text-xl font-bold ${PERF_CONFIG[getPerfLevel(globalStats.moyenne)].textClass}`}>
                {globalStats.moyenne}%
              </p>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12 gap-3 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
            <p className="text-sm">Chargement des statistiques…</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && tauxParFormation.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 gap-2 text-muted-foreground">
            <div className="p-3 rounded-full bg-slate-100">
              <Inbox className="h-6 w-6 text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-700">Aucun résultat disponible</p>
            <p className="text-xs">Les taux apparaîtront dès les premières évaluations.</p>
          </div>
        )}

        {/* Liste des formations */}
        {!loading &&
          tauxParFormation.map((f, index) => {
            const config = PERF_CONFIG[f.level];
            const Icon = config.icon;
            const isTop = index === 0;

            return (
              <div
                key={f.titre}
                className="group space-y-2 p-3 rounded-lg hover:bg-slate-50 transition-colors"
              >
                {/* Header ligne */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {isTop && (
                      <span className="shrink-0 p-1 rounded-md bg-amber-100 text-amber-600">
                        <Award className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <span className="text-sm font-medium text-slate-800 truncate">
                      {f.titre}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Badge
                      variant="outline"
                      className={`gap-1 text-[11px] font-medium px-2 py-0.5 ${config.badgeClass}`}
                    >
                      <Icon className="h-3 w-3" />
                      {config.label}
                    </Badge>
                    <span className={`text-sm font-bold tabular-nums ${config.textClass}`}>
                      {f.taux}%
                    </span>
                  </div>
                </div>

                {/* Barre de progression */}
                <div className="relative h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${config.barClass}`}
                    style={{ width: `${f.taux}%` }}
                  />
                </div>

                {/* Détails */}
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>
                    {f.reussites} réussite{f.reussites > 1 ? 's' : ''} sur {f.total}
                  </span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">
                    {f.taux >= 80 ? '🎯 Objectif atteint' : f.taux >= 60 ? '👍 Bon niveau' : '⚠️ À améliorer'}
                  </span>
                </div>
              </div>
            );
          })}
      </CardContent>
    </Card>
  );
};