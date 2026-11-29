import { useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const STATUTS = [
  { value: "brouillon", label: "Brouillon" },
  { value: "publie", label: "Publiée" },
  { value: "archive", label: "Archivée" },
];

// type : "qcm" (options + bonne réponse) ou "ouverte" (réponse attendue, sans options)
function nouvelleQuestion(type = "qcm") {
  if (type === "ouverte") {
    return {
      enonce: "",
      type_question: "ouverte",
      points: 2,
      reponse_attendue: "",
      options: [],
    };
  }
  return {
    enonce: "",
    type_question: "qcm",
    points: 2,
    reponse_attendue: "",
    options: [
      { texte_option: "", est_correcte: true },
      { texte_option: "", est_correcte: false },
    ],
  };
}

const estOuverte = (q) => q.type_question === "ouverte";

export default function EvaluationForm({ formations, initialData, onSubmit, onCancel }) {
  const isEditing = Boolean(initialData?.id_evaluation);

  // États pour chaque champ
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [formationId, setFormationId] = useState("");
  const [duree, setDuree] = useState(30);
  const [seuil, setSeuil] = useState(10);
  const [statut, setStatut] = useState("brouillon");
  const [questions, setQuestions] = useState([nouvelleQuestion()]);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Questions par défaut (générées par l'IA selon la formation choisie) : utilisées à la modification
  const [chargementQuestions, setChargementQuestions] = useState(false);
  const [infoQuestions, setInfoQuestions] = useState("");

  // Si initialData est fourni, on pré-remplit
  useEffect(() => {
    if (initialData) {
      setTitre(initialData.titre || "");
      setDescription(initialData.description || "");
      setFormationId(initialData.id_formation || "");
      setDuree(initialData.duree_minutes ?? 30);
      setSeuil(initialData.note_min_reussite ?? 10);
      setStatut(initialData.statut || "brouillon");
      if (initialData.questions?.length) {
        setQuestions(
          initialData.questions.map((q) => ({
            enonce: q.enonce || "",
            type_question: q.type_question === "ouverte" ? "ouverte" : "qcm",
            points: q.points ?? 1,
            reponse_attendue: q.reponse_attendue || "",
            options: (q.options || []).map((o) => ({
              texte_option: o.texte_option || "",
              est_correcte: Boolean(o.est_correcte),
            })),
          }))
        );
      }
    }
  }, [initialData]);

  // --- Questions par défaut selon la formation (modification uniquement) ---
  const questionsSontVides = () => questions.every((q) => !q.enonce.trim());

  const chargerQuestionsParDefaut = async (idFormation, { forcer = false } = {}) => {
    if (!idFormation) return;

    // On ne remplace pas le travail déjà saisi sans confirmation
    if (!forcer && !questionsSontVides()) {
      const ok = window.confirm(
        "Remplacer les questions actuelles par les questions générées pour cette formation ?"
      );
      if (!ok) return;
    }

    setChargementQuestions(true);
    setInfoQuestions("");
    try {
      const res = await fetch(`${API_URL}/formations/${idFormation}/questions-par-defaut`);
      if (!res.ok) throw new Error();
      const data = await res.json();

      if (!Array.isArray(data) || data.length === 0) {
        setInfoQuestions("Aucune question par défaut pour cette formation.");
        return;
      }

      setQuestions(
        data.map((q) => ({
          enonce: q.enonce,
          type_question: q.type_question === "ouverte" ? "ouverte" : "qcm",
          points: q.points ?? 1,
          reponse_attendue: q.reponse_attendue || "",
          options: (q.options || []).map((o) => ({
            texte_option: o.texte_option,
            est_correcte: Boolean(o.est_correcte),
          })),
        }))
      );
      setErrors((prev) => ({ ...prev, questions: undefined }));

      const nbOuvertes = data.filter((q) => q.type_question === "ouverte").length;
      const nbQcm = data.length - nbOuvertes;
      setInfoQuestions(
        `${nbQcm} QCM et ${nbOuvertes} question(s)-réponse(s) chargés. Vous pouvez les modifier, en supprimer ou en ajouter.`
      );
    } catch {
      setInfoQuestions("Impossible de charger les questions par défaut.");
    } finally {
      setChargementQuestions(false);
    }
  };

  const handleFormationChange = (e) => {
    const value = e.target.value;
    setFormationId(value);

    // Uniquement à la création : on pré-remplit le titre et la description.
    // Les questions, elles, sont générées par le backend à l'enregistrement.
    if (isEditing || !value) return;

    const formation = formations.find((f) => String(f.id_formation) === String(value));
    if (formation) {
      if (!titre.trim()) setTitre(`Évaluation - ${formation.titre}`);
      if (!description.trim()) setDescription(`Évaluation de la formation ${formation.titre}`);
    }
  };

  // --- Gestion des questions (modification uniquement) ---
  const addQuestion = (type = "qcm") => {
    setQuestions((prev) => [...prev, nouvelleQuestion(type)]);
  };

  const removeQuestion = (qIndex) => {
    setQuestions((prev) => prev.filter((_, i) => i !== qIndex));
  };

  const updateQuestionField = (qIndex, field, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === qIndex ? { ...q, [field]: value } : q))
    );
  };

  // --- Gestion des options (QCM uniquement) ---
  const addOption = (qIndex) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex
          ? { ...q, options: [...q.options, { texte_option: "", est_correcte: false }] }
          : q
      )
    );
  };

  const removeOption = (qIndex, oIndex) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex
          ? { ...q, options: q.options.filter((_, j) => j !== oIndex) }
          : q
      )
    );
  };

  const updateOptionText = (qIndex, oIndex, value) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex
          ? {
              ...q,
              options: q.options.map((o, j) =>
                j === oIndex ? { ...o, texte_option: value } : o
              ),
            }
          : q
      )
    );
  };

  // Une seule bonne réponse par question QCM
  const setCorrectOption = (qIndex, oIndex) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex
          ? {
              ...q,
              options: q.options.map((o, j) => ({
                ...o,
                est_correcte: j === oIndex,
              })),
            }
          : q
      )
    );
  };

  const validate = () => {
    const newErrors = {};

    if (!titre.trim()) {
      newErrors.titre = "Le titre est requis.";
    } else if (titre.trim().length < 3) {
      newErrors.titre = "Le titre doit contenir au moins 3 caractères.";
    }

    if (!formationId) {
      newErrors.formationId = "Veuillez sélectionner une formation.";
    }

    if (duree === "" || Number.isNaN(Number(duree)) || Number(duree) < 1) {
      newErrors.duree = "La durée doit être d'au moins 1 minute.";
    } else if (Number(duree) > 480) {
      newErrors.duree = "La durée semble trop élevée (max 480 min).";
    }

    // La note de l'apprenant est calculée sur 20 : le seuil doit l'être aussi
    if (seuil === "" || Number.isNaN(Number(seuil)) || Number(seuil) < 0 || Number(seuil) > 20) {
      newErrors.seuil = "La note minimale doit être entre 0 et 20.";
    }

    // Les questions ne sont vérifiées qu'à la modification
    // (à la création, elles sont générées automatiquement par l'IA)
    if (isEditing) {
      if (questions.length === 0) {
        newErrors.questions = "Ajoutez au moins une question.";
      } else {
        for (const q of questions) {
          if (!q.enonce.trim()) {
            newErrors.questions = "Chaque question doit avoir un énoncé.";
            break;
          }

          if (estOuverte(q)) {
            if (!q.reponse_attendue.trim()) {
              newErrors.questions =
                "Chaque question-réponse doit avoir une réponse attendue (utilisée pour la correction).";
              break;
            }
            continue;
          }

          if (q.options.length < 2) {
            newErrors.questions = "Chaque QCM doit avoir au moins 2 options.";
            break;
          }
          if (q.options.some((o) => !o.texte_option.trim())) {
            newErrors.questions = "Chaque option doit avoir un texte.";
            break;
          }
          if (!q.options.some((o) => o.est_correcte)) {
            newErrors.questions = "Chaque QCM doit avoir une bonne réponse sélectionnée.";
            break;
          }
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        ...(isEditing ? { id_evaluation: initialData.id_evaluation } : {}),
        titre: titre.trim(),
        description: description.trim(),
        id_formation: Number(formationId),
        duree_minutes: Number(duree),
        note_min_reussite: Number(seuil),
        statut,
        // Création : liste vide -> le backend génère les questions avec l'IA
        questions: !isEditing
          ? []
          : questions.map((q, qIndex) => ({
              enonce: q.enonce.trim(),
              type_question: estOuverte(q) ? "ouverte" : "qcm",
              points: Number(q.points) || 1,
              ordre: qIndex + 1,
              reponse_attendue: estOuverte(q) ? q.reponse_attendue.trim() : null,
              options: estOuverte(q)
                ? []
                : q.options.map((o, oIndex) => ({
                    texte_option: o.texte_option.trim(),
                    est_correcte: Boolean(o.est_correcte),
                    ordre: oIndex + 1,
                  })),
            })),
      });
      setSuccessMessage(
        isEditing
          ? "Évaluation mise à jour avec succès."
          : "Évaluation créée avec succès. Les questions ont été générées automatiquement."
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue lors de l'enregistrement."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const nbQcm = questions.filter((q) => !estOuverte(q)).length;
  const nbOuvertes = questions.filter((q) => estOuverte(q)).length;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-700"
        >
          {successMessage}
        </div>
      )}

      {formations.length === 0 && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-700"
        >
          Aucune formation disponible. Créez d'abord une formation avant d'ajouter une évaluation.
        </div>
      )}

      {/* Formation (en premier : elle remplit automatiquement le titre et la description) */}
      <div>
        <label htmlFor="formationId" className="block text-sm font-medium text-gray-700">
          Formation liée *
        </label>
        <select
          id="formationId"
          value={formationId}
          onChange={handleFormationChange}
          disabled={formations.length === 0}
          aria-invalid={Boolean(errors.formationId)}
          aria-describedby={errors.formationId ? "formationId-error" : undefined}
          className={`mt-1 block w-full rounded-lg border ${errors.formationId ? 'border-red-300' : 'border-gray-300'} bg-gray-50 px-4 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <option value="">Sélectionner une formation</option>
          {formations.map((f) => (
            <option key={f.id_formation} value={f.id_formation}>
              {f.titre}
            </option>
          ))}
        </select>
        {errors.formationId && (
          <p id="formationId-error" className="mt-1 text-sm text-red-600">
            {errors.formationId}
          </p>
        )}
      </div>

      {/* Titre */}
      <div>
        <label htmlFor="titre" className="block text-sm font-medium text-gray-700">
          Titre de l'évaluation *
        </label>
        <input
          id="titre"
          type="text"
          value={titre}
          onChange={(e) => setTitre(e.target.value)}
          maxLength={120}
          aria-invalid={Boolean(errors.titre)}
          aria-describedby={errors.titre ? "titre-error" : undefined}
          className={`mt-1 block w-full rounded-lg border ${errors.titre ? 'border-red-300' : 'border-gray-300'} bg-gray-50 px-4 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none`}
          placeholder="Ex : Quiz sécurité informatique"
        />
        {errors.titre && (
          <p id="titre-error" className="mt-1 text-sm text-red-600">
            {errors.titre}
          </p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          maxLength={300}
          className="mt-1 block w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          placeholder="Brève description de l'évaluation..."
        />
      </div>

      {/* Durée et Note minimale (2 colonnes) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="duree" className="block text-sm font-medium text-gray-700">
            Durée (minutes) *
          </label>
          <input
            id="duree"
            type="number"
            min="1"
            max="480"
            value={duree}
            onChange={(e) => setDuree(e.target.value)}
            aria-invalid={Boolean(errors.duree)}
            aria-describedby={errors.duree ? "duree-error" : undefined}
            className={`mt-1 block w-full rounded-lg border ${errors.duree ? 'border-red-300' : 'border-gray-300'} bg-gray-50 px-4 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none`}
          />
          {errors.duree && (
            <p id="duree-error" className="mt-1 text-sm text-red-600">
              {errors.duree}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="seuil" className="block text-sm font-medium text-gray-700">
            Note minimale de réussite (/20) *
          </label>
          <input
            id="seuil"
            type="number"
            min="0"
            max="20"
            value={seuil}
            onChange={(e) => setSeuil(e.target.value)}
            aria-invalid={Boolean(errors.seuil)}
            aria-describedby={errors.seuil ? "seuil-error" : undefined}
            className={`mt-1 block w-full rounded-lg border ${errors.seuil ? 'border-red-300' : 'border-gray-300'} bg-gray-50 px-4 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none`}
          />
          {errors.seuil && (
            <p id="seuil-error" className="mt-1 text-sm text-red-600">
              {errors.seuil}
            </p>
          )}
        </div>
      </div>

      {/* Statut */}
      <div>
        <label htmlFor="statut" className="block text-sm font-medium text-gray-700">
          Statut
        </label>
        <select
          id="statut"
          value={statut}
          onChange={(e) => setStatut(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
        >
          {STATUTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-gray-500">
          Seules les évaluations « Publiée » sont proposées aux apprenants.
        </p>
      </div>

      {/* Questions */}
      {!isEditing ? (
        /* Création : aucune saisie de question, l'IA les génère à l'enregistrement */
        <div className="rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-700">
          <p className="font-semibold">Questions générées automatiquement par l'IA</p>
          <p className="mt-1 text-xs">
            À l'enregistrement, 10 QCM et 5 questions-réponses sont créés selon la formation
            choisie. La génération peut prendre quelques secondes : ne fermez pas la page.
            Vous pourrez ensuite les modifier depuis la page de modification de l'évaluation.
          </p>
        </div>
      ) : (
        /* Modification : édition des questions existantes */
        <div className="border-t border-gray-200 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-semibold text-gray-800">
              Questions ({nbQcm} QCM · {nbOuvertes} question(s)-réponse(s))
            </h3>
            <div className="flex flex-wrap gap-2">
              {formationId && (
                <button
                  type="button"
                  onClick={() => chargerQuestionsParDefaut(formationId)}
                  disabled={chargementQuestions}
                  className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                >
                  {chargementQuestions ? "Génération en cours..." : "Générer les questions"}
                </button>
              )}
              <button
                type="button"
                onClick={() => addQuestion("qcm")}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                + QCM
              </button>
              <button
                type="button"
                onClick={() => addQuestion("ouverte")}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                + Question-réponse
              </button>
            </div>
          </div>

          {infoQuestions && (
            <p className="mb-3 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs text-indigo-700">
              {infoQuestions}
            </p>
          )}

          {errors.questions && (
            <p className="mb-3 text-sm text-red-600">{errors.questions}</p>
          )}

          <div className="space-y-4">
            {questions.map((question, qIndex) => (
              <div
                key={qIndex}
                className="rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-600">
                      {estOuverte(question) ? "Question-réponse" : "QCM"} {qIndex + 1} : énoncé *
                    </label>
                    <input
                      type="text"
                      value={question.enonce}
                      onChange={(e) => updateQuestionField(qIndex, "enonce", e.target.value)}
                      className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                      placeholder="Ex : Quelle fonction permet de..."
                    />
                  </div>
                  <div className="w-20">
                    <label className="block text-xs font-medium text-gray-600">
                      Points
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={question.points}
                      onChange={(e) => updateQuestionField(qIndex, "points", e.target.value)}
                      className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                    />
                  </div>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(qIndex)}
                      className="mt-6 text-red-600 hover:underline text-xs whitespace-nowrap"
                    >
                      Supprimer
                    </button>
                  )}
                </div>

                {estOuverte(question) ? (
                  /* Question-réponse : réponse attendue (jamais montrée à l'employé) */
                  <div className="pl-2">
                    <label className="block text-xs font-medium text-gray-600">
                      Réponse attendue * (sert à la correction automatique)
                    </label>
                    <textarea
                      rows={3}
                      value={question.reponse_attendue}
                      onChange={(e) =>
                        updateQuestionField(qIndex, "reponse_attendue", e.target.value)
                      }
                      className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                      placeholder="Écrivez ici la réponse attendue..."
                    />
                  </div>
                ) : (
                  /* QCM : options */
                  <div className="pl-2 space-y-2">
                    <p className="text-xs font-medium text-gray-600">
                      Options (sélectionnez la bonne réponse)
                    </p>
                    {question.options.map((option, oIndex) => (
                      <div key={oIndex} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`bonne-reponse-${qIndex}`}
                          checked={option.est_correcte}
                          onChange={() => setCorrectOption(qIndex, oIndex)}
                        />
                        <input
                          type="text"
                          value={option.texte_option}
                          onChange={(e) => updateOptionText(qIndex, oIndex, e.target.value)}
                          className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                          placeholder={`Option ${oIndex + 1}`}
                        />
                        {question.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeOption(qIndex, oIndex)}
                            className="text-red-600 hover:underline text-xs"
                          >
                            Retirer
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addOption(qIndex)}
                      className="text-xs font-medium text-indigo-600 hover:underline"
                    >
                      + Ajouter une option
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Boutons */}
      <div className="flex justify-end gap-3 pt-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Annuler
          </button>
        )}
        <button
          type="submit"
          disabled={submitting || formations.length === 0}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting
            ? isEditing
              ? "Enregistrement..."
              : "Génération des questions en cours..."
            : isEditing
            ? "Mettre à jour"
            : "Enregistrer l'évaluation"}
        </button>
      </div>
    </form>
  );
}