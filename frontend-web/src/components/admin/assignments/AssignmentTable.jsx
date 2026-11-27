import React from "react";

/**
 * AssignmentTable
 * Affiche la liste des affectations (formation -> employé) avec statut et échéance.
 *
 * Props:
 * - assignments: [{ id, userName, formationTitle, dueDate, status, progress }]
 * - onEdit(assignment)
 * - onDelete(id)
 */
export default function AssignmentTable({ assignments = [], onEdit, onDelete }) {
  const statusStyles = {
    "en_attente": "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20",
    "en_cours": "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20",
    "terminee": "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
    "en_retard": "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20",
  };

  const statusLabels = {
    en_attente: "En attente",
    en_cours: "En cours",
    terminee: "Terminée",
    en_retard: "En retard",
  };

  if (assignments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-16 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50">
          <svg className="h-6 w-6 text-indigo-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-700">Aucune affectation pour le moment</p>
        <p className="mt-1 text-sm text-slate-500">Assignez une formation à un employé pour commencer.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Employé</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Formation</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Échéance</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Progression</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Statut</th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {assignments.map((a) => (
            <tr key={a.id} className="transition-colors hover:bg-slate-50">
              <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-800">{a.userName}</td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">{a.formationTitle}</td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">{a.dueDate}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{ width: `${a.progress ?? 0}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500">{a.progress ?? 0}%</span>
                </div>
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[a.status] || statusStyles.en_attente}`}>
                  {statusLabels[a.status] || "En attente"}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right text-sm">
                <button
                  onClick={() => onEdit && onEdit(a)}
                  className="mr-3 font-medium text-indigo-600 hover:text-indigo-800"
                >
                  Modifier
                </button>
                <button
                  onClick={() => onDelete && onDelete(a.id)}
                  className="font-medium text-rose-600 hover:text-rose-800"
                >
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}