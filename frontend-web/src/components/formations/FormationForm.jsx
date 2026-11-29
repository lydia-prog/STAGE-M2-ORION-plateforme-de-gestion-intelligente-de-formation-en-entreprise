import { useEffect, useMemo, useRef, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const TYPES = [
  { value: "Interne", label: "Interne" },
  { value: "Externe", label: "Externe" },
];

const STATUTS = [
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];

const MAX_DESCRIPTION = 300;
const MIN_TITRE = 3;
const MAX_TITRE = 120;
const MAX_DUREE = 1000;
const MAX_IMAGE_MO = 2;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-xs text-red-600">
      {message}
    </p>
  );
}

function fieldClasses(hasError) {
  return `w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-500"
      : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
  }`;
}

export default function FormationForm({ initialData, onSubmit, onCancel }) {
  const isEditing = Boolean(initialData?.id_formation || initialData?.id);

  const [titre, setTitre] = useState(initialData?.titre || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [duree, setDuree] = useState(initialData?.duree ?? "");
  const [type, setType] = useState(initialData?.type || "Interne");
  const [statut, setStatut] = useState(initialData?.statut || "Inactive");
  const [placesTotales, setPlacesTotales] = useState(initialData?.places_totales ?? "");

  // Photo : nouvelle image choisie, et option "supprimer la photo actuelle"
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [removeExisting, setRemoveExisting] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const titreRef = useRef(null);
  const dureeRef = useRef(null);
  const imageInputRef = useRef(null);
  const fieldRefs = { titre: titreRef, duree: dureeRef };

  // Aperçu de la nouvelle image choisie
  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const hasExistingImage = Boolean(initialData?.image);

  // Image affichée : la nouvelle si choisie, sinon l'actuelle (sauf si on la supprime)
  const currentImage =
    imagePreview ||
    (hasExistingImage && !removeExisting ? `${API_BASE}${initialData.image}` : null);

  const initialSnapshot = useMemo(
    () =>
      JSON.stringify({
        titre: initialData?.titre || "",
        description: initialData?.description || "",
        duree: initialData?.duree ?? "",
        type: initialData?.type || "Interne",
        statut: initialData?.statut || "Inactive",
        places_totales: initialData?.places_totales ?? "",
      }),
    [initialData]
  );

  const isDirty =
    imageFile !== null ||
    removeExisting ||
    JSON.stringify({ titre, description, duree, type, statut, places_totales: placesTotales }) !==
      initialSnapshot;

  function validate() {
    const nextErrors = {};

    const trimmedTitre = titre.trim();
    if (!trimmedTitre) {
      nextErrors.titre = "Le titre est obligatoire.";
    } else if (trimmedTitre.length < MIN_TITRE) {
      nextErrors.titre = `Le titre doit contenir au moins ${MIN_TITRE} caractères.`;
    } else if (trimmedTitre.length > MAX_TITRE) {
      nextErrors.titre = `Le titre ne peut pas dépasser ${MAX_TITRE} caractères.`;
    }

    if (duree === "" || duree === null) {
      nextErrors.duree = "La durée est obligatoire.";
    } else if (Number.isNaN(Number(duree)) || Number(duree) <= 0) {
      nextErrors.duree = "Indiquez une durée valide (en heures).";
    } else if (Number(duree) > MAX_DUREE) {
      nextErrors.duree = `La durée semble trop élevée (max ${MAX_DUREE}h).`;
    }

    if (description.length > MAX_DESCRIPTION) {
      nextErrors.description = `La description dépasse ${MAX_DESCRIPTION} caractères.`;
    }

    if (placesTotales !== "" && (Number.isNaN(Number(placesTotales)) || Number(placesTotales) < 0)) {
      nextErrors.places_totales = "Indiquez un nombre de places valide.";
    }

    // on garde l'erreur d'image éventuelle (elle ne vient pas de validate)
    setErrors((prev) => ({ ...nextErrors, image: prev.image }));
    return nextErrors;
  }

  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validate();
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({ ...prev, image: "Format accepté : JPG, PNG ou WEBP." }));
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_MO * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: `L'image ne doit pas dépasser ${MAX_IMAGE_MO} Mo.`,
      }));
      e.target.value = "";
      return;
    }

    setErrors((prev) => ({ ...prev, image: undefined }));
    setRemoveExisting(false);
    setImageFile(file);
  }

  function removeNewImage() {
    setImageFile(null);
    setErrors((prev) => ({ ...prev, image: undefined }));
    if (imageInputRef.current) imageInputRef.current.value = "";
  }

  function focusFirstError(nextErrors) {
    const order = ["titre", "duree"];
    const firstInvalid = order.find((field) => nextErrors[field]);
    if (firstInvalid && fieldRefs[firstInvalid]?.current) {
      fieldRefs[firstInvalid].current.focus();
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (isEditing && !isDirty) {
      setErrorMessage("Aucune modification à enregistrer.");
      return;
    }

    setTouched({ titre: true, duree: true, description: true, places_totales: true });

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0 || errors.image) {
      focusFirstError(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(
        {
          titre: titre.trim(),
          description: description.trim(),
          duree: Number(duree),
          type,
          statut,
          places_totales: placesTotales === "" ? 0 : Number(placesTotales),
        },
        imageFile,
        removeExisting
      );
      setSuccessMessage(
        isEditing ? "Formation mise à jour avec succès." : "Formation créée avec succès."
      );
      if (!isEditing) {
        setTitre("");
        setDescription("");
        setDuree("");
        setType("Interne");
        setStatut("Inactive");
        setPlacesTotales("");
        setImageFile(null);
        setRemoveExisting(false);
        if (imageInputRef.current) imageInputRef.current.value = "";
        setTouched({});
        setErrors({});
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue lors de l'enregistrement."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleCancel() {
    if (isDirty) {
      const confirmed = window.confirm(
        "Des modifications non enregistrées seront perdues. Voulez-vous vraiment annuler ?"
      );
      if (!confirmed) return;
    }
    onCancel();
  }

  const titreError = touched.titre ? errors.titre : undefined;
  const dureeError = touched.duree ? errors.duree : undefined;
  const descriptionError = touched.description ? errors.description : undefined;
  const placesError = touched.places_totales ? errors.places_totales : undefined;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="max-w-lg space-y-4 rounded-lg border border-slate-200 bg-white p-6"
    >
      <h2 className="text-lg font-semibold text-slate-800">
        {isEditing ? "Modifier la formation" : "Nouvelle formation"}
      </h2>

      <div aria-live="polite">
        {errorMessage && (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
          >
            {successMessage}
          </div>
        )}
      </div>

      {/* PHOTO DE LA FORMATION */}
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Photo de la formation
        </label>
        <div className="flex items-center gap-4">
          {currentImage ? (
            <img
              src={currentImage}
              alt="Aperçu de la formation"
              className="h-20 w-20 rounded-lg border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-400">
              Aucune
            </div>
          )}

          <div className="flex flex-col gap-2">
            <input
              ref={imageInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
            />

            {imageFile && (
              <button
                type="button"
                onClick={removeNewImage}
                className="self-start text-xs font-medium text-red-600 hover:underline"
              >
                Retirer la nouvelle image
              </button>
            )}

            {!imageFile && hasExistingImage && !removeExisting && (
              <button
                type="button"
                onClick={() => setRemoveExisting(true)}
                className="self-start text-xs font-medium text-red-600 hover:underline"
              >
                Supprimer la photo actuelle
              </button>
            )}

            {!imageFile && hasExistingImage && removeExisting && (
              <button
                type="button"
                onClick={() => setRemoveExisting(false)}
                className="self-start text-xs font-medium text-indigo-600 hover:underline"
              >
                Annuler la suppression
              </button>
            )}
          </div>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          JPG, PNG ou WEBP — {MAX_IMAGE_MO} Mo maximum.
        </p>
        <FieldError id="formation-image-error" message={errors.image} />
      </div>

      {/* TITRE */}
      <div>
        <label
          htmlFor="formation-titre"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Titre <span className="text-red-500">*</span>
        </label>
        <input
          id="formation-titre"
          ref={titreRef}
          type="text"
          value={titre}
          onChange={(e) => setTitre(e.target.value)}
          onBlur={() => handleBlur("titre")}
          aria-required="true"
          aria-invalid={Boolean(titreError)}
          aria-describedby={titreError ? "formation-titre-error" : undefined}
          maxLength={MAX_TITRE}
          className={fieldClasses(titreError)}
          placeholder="Ex : Sécurité informatique niveau 1"
        />
        <FieldError id="formation-titre-error" message={titreError} />
      </div>

      {/* DESCRIPTION */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label
            htmlFor="formation-description"
            className="block text-sm font-medium text-slate-700"
          >
            Description
          </label>
          <span
            className={`text-xs ${
              description.length > MAX_DESCRIPTION ? "text-red-600" : "text-slate-400"
            }`}
          >
            {description.length}/{MAX_DESCRIPTION}
          </span>
        </div>
        <textarea
          id="formation-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onBlur={() => handleBlur("description")}
          rows={3}
          aria-invalid={Boolean(descriptionError)}
          aria-describedby={descriptionError ? "formation-description-error" : undefined}
          className={fieldClasses(descriptionError)}
        />
        <FieldError id="formation-description-error" message={descriptionError} />
      </div>

      {/* DURÉE + PLACES */}
      <div className="flex gap-4">
        <div className="flex-1">
          <label
            htmlFor="formation-duree"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Durée (heures) <span className="text-red-500">*</span>
          </label>
          <input
            id="formation-duree"
            ref={dureeRef}
            type="number"
            min="0"
            max={MAX_DUREE}
            step="0.5"
            value={duree}
            onChange={(e) => setDuree(e.target.value)}
            onBlur={() => handleBlur("duree")}
            aria-required="true"
            aria-invalid={Boolean(dureeError)}
            aria-describedby={dureeError ? "formation-duree-error" : undefined}
            className={fieldClasses(dureeError)}
          />
          <FieldError id="formation-duree-error" message={dureeError} />
        </div>

        <div className="flex-1">
          <label
            htmlFor="formation-places"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Places totales
          </label>
          <input
            id="formation-places"
            type="number"
            min="0"
            value={placesTotales}
            onChange={(e) => setPlacesTotales(e.target.value)}
            onBlur={() => handleBlur("places_totales")}
            aria-invalid={Boolean(placesError)}
            aria-describedby={placesError ? "formation-places-error" : undefined}
            className={fieldClasses(placesError)}
          />
          <FieldError id="formation-places-error" message={placesError} />
        </div>
      </div>

      {/* TYPE + STATUT */}
      <div className="flex gap-4">
        <div className="flex-1">
          <label
            htmlFor="formation-type"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Type
          </label>
          <select
            id="formation-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            className={fieldClasses(false)}
          >
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label
            htmlFor="formation-statut"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Statut
          </label>
          <select
            id="formation-statut"
            value={statut}
            onChange={(e) => setStatut(e.target.value)}
            className={fieldClasses(false)}
          >
            {STATUTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* BOUTONS */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting || (isEditing && !isDirty)}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting
            ? "Enregistrement..."
            : isEditing
            ? "Mettre à jour"
            : "Enregistrer la formation"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={handleCancel}
            disabled={submitting}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}