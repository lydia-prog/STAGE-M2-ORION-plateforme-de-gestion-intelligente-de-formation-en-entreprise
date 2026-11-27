import React, { useState, useEffect } from "react";

/**
 * AssignmentForm
 * Formulaire pour créer ou éditer une affectation (formation -> employé).
 *
 * Props:
 * - users: [{ id, name }]
 * - formations: [{ id, title }]
 * - initialData: assignment existant (édition) ou null (création)
 * - onSubmit(data)
 * - onCancel()
 */
export default function AssignmentForm({ users = [], formations = [], initialData = null, onSubmit, onCancel }) {
  const [userId, setUserId] = useState(initialData?.userId || "");
  const [formationId, setFormationId] = useState(initialData?.formationId || "");
  const [dueDate, setDueDate] = useState(initialData?.dueDate || "");
  const [status, setStatus] = useState(initialData?.status || "en_attente");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setUserId(initialData.userId || "");
      setFormationId(initialData.formationId || "");
      setDueDate(initialData.dueDate || "");
      setStatus(initialData.status || "en_attente");
    }
  }, [initialData]);

  function validate() {
    const next = {};
    if (!userId) next.userId = "Sélectionnez un employé.";
    if (!formationId) next.formationId = "Sélectionnez une formation.";
    if (!dueDate) next.dueDate = "Choisissez une échéance.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit && onSubmit({ id: initialData?.id, userId, formationId, dueDate, status });
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-lg font-semibold text-slate-800">
        {initialData ? "Modifier l'affectation" : "Nouvelle affectation"}
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Employé</label>
          <select
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
              errors.userId ? "border-rose-400" : "border-slate-300"
            }`}
          >
            <option value="">Sélectionner...</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
          {errors.userId && <p className="mt-1 text-xs text-rose-600">{errors.userId}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Formation</label>
          <select
            value={formationId}
            onChange={(e) => setFormationId(e.target.value)}
            className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
              errors.formationId ? "border-rose-400" : "border-slate-300"
            }`}
          >
            <option value="">Sélectionner...</option>
            {formations.map((f) => (
              <option key={f.id} value={f.id}>{f.title}</option>
            ))}
          </select>
          {errors.formationId && <p className="mt-1 text-xs text-rose-600">{errors.formationId}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Échéance</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
              errors.dueDate ? "border-rose-400" : "border-slate-300"
            }`}
          />
          {errors.dueDate && <p className="mt-1 text-xs text-rose-600">{errors.dueDate}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Statut</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          >
            <option value="en_attente">En attente</option>
            <option value="en_cours">En cours</option>
            <option value="terminee">Terminée</option>
            <option value="en_retard">En retard</option>
          </select>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Annuler
        </button>
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          {initialData ? "Enregistrer" : "Affecter"}
        </button>
      </div>
    </form>
  );
}
