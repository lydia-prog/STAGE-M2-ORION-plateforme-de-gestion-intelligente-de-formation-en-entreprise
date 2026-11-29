import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Clock,
  CheckCircle2,
  XCircle,
  Award,
  ChevronLeft,
  ChevronRight,
  Send,
  AlertTriangle,
  ListChecks,
  Pencil,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const LETTRES = ["A", "B", "C", "D", "E", "F"];

// Page apprenant : passage d'une évaluation.
// L'employé choisit d'abord le type : QCM ou Questions-réponses.
// Une question à la fois, questions et options mélangées par le backend,
// chronomètre (duree_minutes) lancé après le choix, envoi automatique à la fin du temps.
export default function PasserEvaluation() {
  const { id } = useParams(); // id_evaluation
  const navigate = useNavigate();

  const [evaluation, setEvaluation] = useState(null);
  const [mode, setMode] = useState(null); // null | "qcm" | "ouverte"
  // QCM : { id_question: id_option } / Questions-réponses : { id_question: "texte" }
  const [reponses, setReponses] = useState({});
  const [indexCourant, setIndexCourant] = useState(0);
  const [secondesRestantes, setSecondesRestantes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resultat, setResultat] = useState(null);
  const [tempsEcoule, setTempsEcoule] = useState(false);
  const [error, setError] = useState(null);

  const reponsesRef = useRef({});
  const dejaEnvoye = useRef(false);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  // Chargement de l'évaluation (questions et options mélangées)
  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/evaluations/${id}?melanger=true`)
      .then((res) => {
        if (!res.ok) throw new Error("Impossible de charger l'évaluation");
        return res.json();
      })
      .then((data) => {
        setEvaluation(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  // Chronomètre (démarre après le choix du type)
  useEffect(() => {
    if (secondesRestantes === null || resultat) return;

    if (secondesRestantes <= 0) {
      setTempsEcoule(true);
      envoyer(true);
      return;
    }

    const timer = setTimeout(() => setSecondesRestantes((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondesRestantes, resultat]);

  const estOuverte = (q) => q.type_question === "ouverte";

  const questionsDuMode = !evaluation || !mode
    ? []
    : evaluation.questions.filter((q) =>
        mode === "ouverte" ? estOuverte(q) : !estOuverte(q)
      );

  const estRepondue = (q) => {
    const v = reponsesRef.current[q.id_question];
    if (mode === "ouverte") return typeof v === "string" && v.trim() !== "";
    return v !== undefined;
  };

  const commencer = (choix) => {
    setMode(choix);
    setReponses({});
    reponsesRef.current = {};
    setIndexCourant(0);
    setError(null);
    if (evaluation.duree_minutes) setSecondesRestantes(evaluation.duree_minutes * 60);
  };

  const changerDeType = () => {
    setMode(null);
    setSecondesRestantes(null);
    setReponses({});
    reponsesRef.current = {};
    setError(null);
  };

  const majReponse = (idQuestion, valeur) => {
    setReponses((prev) => {
      const maj = { ...prev, [idQuestion]: valeur };
      reponsesRef.current = maj;
      return maj;
    });
    setError(null);
  };

  // force = true : envoi automatique à la fin du temps (questions sans réponse = fausses)
  const envoyer = async (force = false) => {
    if (!evaluation || !user || !mode || dejaEnvoye.current) return;

    if (!force) {
      const toutesRepondues = questionsDuMode.every((q) => estRepondue(q));
      if (!toutesRepondues) {
        setError("Merci de répondre à toutes les questions avant de valider.");
        return;
      }
    }

    dejaEnvoye.current = true;
    setError(null);
    setSubmitting(true);

    try {
      const listeReponses = Object.entries(reponsesRef.current)
        .filter(([, valeur]) =>
          mode === "ouverte" ? typeof valeur === "string" && valeur.trim() !== "" : true
        )
        .map(([id_question, valeur]) =>
          mode === "ouverte"
            ? { id_question: Number(id_question), reponse_texte: valeur }
            : { id_question: Number(id_question), id_option: valeur }
        );

      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/evaluations/${id}/passer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          mode,
          reponses: listeReponses,
        }),
      });

      if (!res.ok) throw new Error("Erreur lors de l'envoi des réponses");
      const data = await res.json();
      setResultat(data);
    } catch (err) {
      dejaEnvoye.current = false;
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTemps = (total) => {
    const m = String(Math.floor(total / 60)).padStart(2, "0");
    const s = String(total % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  if (!user) return <div className="p-6">Utilisateur non connecté.</div>;
  if (loading) return <div className="p-6 text-muted-foreground">Chargement de l'évaluation...</div>;
  if (error && !evaluation) return <div className="p-6 text-red-600">{error}</div>;

  // ---------------- Écran de résultat ----------------
  if (resultat) {
    const reussi = !!resultat.reussite;
    return (
      <div className="max-w-lg mx-auto p-6">
        <Card className="overflow-hidden">
          <div className={`h-2 ${reussi ? "bg-emerald-500" : "bg-red-500"}`} />
          <CardContent className="pt-8 pb-8 text-center space-y-4">
            <div
              className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${
                reussi ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
              }`}
            >
              {reussi ? <CheckCircle2 className="h-10 w-10" /> : <XCircle className="h-10 w-10" />}
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-800">
                {reussi ? "Félicitations, évaluation réussie !" : "Évaluation non validée"}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">{evaluation.titre}</p>
            </div>

            {tempsEcoule && (
              <p className="flex items-center justify-center gap-2 text-sm text-amber-600">
                <AlertTriangle className="h-4 w-4" />
                Temps écoulé : vos réponses ont été envoyées automatiquement.
              </p>
            )}

            <div>
              <p className="text-5xl font-bold text-slate-800">
                {resultat.note}
                <span className="text-2xl text-slate-400">/20</span>
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Note minimale de réussite : {evaluation.note_min_reussite}/20
              </p>
              {mode === "ouverte" && (
                <p className="text-xs text-muted-foreground mt-1">
                  Vos réponses écrites ont été corrigées automatiquement.
                </p>
              )}
            </div>

            {reussi && (
              <div className="flex items-center justify-center gap-2 rounded-lg bg-amber-50 text-amber-700 text-sm py-2.5 px-3">
                <Award className="h-4 w-4" />
                Une certification a été ajoutée à votre profil.
              </div>
            )}

            <Button className="w-full" onClick={() => navigate("/evaluations")}>
              Retour à mes évaluations
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ---------------- Écran de choix : QCM ou Questions-réponses ----------------
  if (!mode) {
    const nbQcm = evaluation.questions.filter((q) => !estOuverte(q)).length;
    const nbOuvertes = evaluation.questions.filter((q) => estOuverte(q)).length;

    return (
      <div className="max-w-3xl mx-auto p-4 md:p-6 space-y-6">
        <Card>
          <CardContent className="pt-6 space-y-2">
            <Badge variant="outline">Évaluation</Badge>
            <h1 className="text-xl md:text-2xl font-bold text-slate-800">{evaluation.titre}</h1>
            {evaluation.description && (
              <p className="text-sm text-muted-foreground">{evaluation.description}</p>
            )}
            {evaluation.duree_minutes && (
              <p className="flex items-center gap-2 text-sm text-slate-600">
                <Clock className="h-4 w-4" />
                Durée : {evaluation.duree_minutes} minutes (le chronomètre démarre après votre choix)
              </p>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <button
            onClick={() => commencer("qcm")}
            disabled={nbQcm === 0}
            className="text-left rounded-xl border-2 border-slate-200 bg-white p-6 transition hover:border-blue-600 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ListChecks className="h-8 w-8 text-blue-600 mb-3" />
            <h2 className="text-lg font-semibold text-slate-800">QCM</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Choisissez la bonne réponse parmi plusieurs options.
            </p>
            <p className="text-xs text-slate-500 mt-3">{nbQcm} question(s)</p>
          </button>

          <button
            onClick={() => commencer("ouverte")}
            disabled={nbOuvertes === 0}
            className="text-left rounded-xl border-2 border-slate-200 bg-white p-6 transition hover:border-blue-600 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Pencil className="h-8 w-8 text-blue-600 mb-3" />
            <h2 className="text-lg font-semibold text-slate-800">Questions-réponses</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Répondez par écrit, avec vos propres mots.
            </p>
            <p className="text-xs text-slate-500 mt-3">{nbOuvertes} question(s)</p>
          </button>
        </div>
      </div>
    );
  }

  // ---------------- Écran du questionnaire ----------------
  const questions = questionsDuMode;
  if (questions.length === 0) {
    return (
      <div className="p-6 space-y-4">
        <p>Cette évaluation ne contient aucune question de ce type.</p>
        <Button variant="outline" onClick={changerDeType}>
          Choisir un autre type
        </Button>
      </div>
    );
  }

  const question = questions[indexCourant];
  const nbRepondues = questions.filter((q) => estRepondue(q)).length;
  const nbRestantes = questions.length - nbRepondues;
  const estDerniere = indexCourant === questions.length - 1;
  const tempsCritique = secondesRestantes !== null && secondesRestantes <= 60;
  const pourcentage = Math.round((nbRepondues / questions.length) * 100);

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6 space-y-6">

      {/* En-tête : titre + chronomètre + progression */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Badge variant="outline" className="mb-2">
                {mode === "ouverte" ? "Questions-réponses" : "QCM"}
              </Badge>
              <h1 className="text-xl md:text-2xl font-bold text-slate-800">{evaluation.titre}</h1>
              {evaluation.description && (
                <p className="text-sm text-muted-foreground mt-1">{evaluation.description}</p>
              )}
            </div>

            {secondesRestantes !== null && (
              <div
                className={`shrink-0 flex items-center gap-2 rounded-lg px-3 py-2 font-mono text-lg font-bold ${
                  tempsCritique
                    ? "bg-red-50 text-red-600 animate-pulse"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                <Clock className="h-5 w-5" />
                {formatTemps(secondesRestantes)}
              </div>
            )}
          </div>

          <div>
            <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
              <span>
                Question {indexCourant + 1} sur {questions.length}
              </span>
              <span>
                {nbRepondues}/{questions.length} répondue(s) · {pourcentage}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-2 bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${pourcentage}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Question courante */}
      <Card>
        <CardContent className="pt-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="shrink-0 w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
              {indexCourant + 1}
            </div>
            <h2 className="text-lg font-semibold text-slate-800 pt-1">{question.enonce}</h2>
          </div>

          {mode === "ouverte" ? (
            <textarea
              rows={5}
              value={reponses[question.id_question] || ""}
              onChange={(e) => majReponse(question.id_question, e.target.value)}
              placeholder="Écrivez votre réponse ici..."
              className="w-full rounded-lg border-2 border-slate-200 bg-white p-3 text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          ) : (
            <div className="space-y-3">
              {question.options.map((option, i) => {
                const selectionnee = reponses[question.id_question] === option.id_option;
                return (
                  <label
                    key={option.id_option}
                    className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 cursor-pointer transition focus-within:ring-2 focus-within:ring-blue-300 ${
                      selectionnee
                        ? "border-blue-600 bg-blue-50"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      className="sr-only"
                      name={`question-${question.id_question}`}
                      checked={selectionnee}
                      onChange={() => majReponse(question.id_question, option.id_option)}
                    />
                    <span
                      className={`shrink-0 w-8 h-8 rounded-md flex items-center justify-center text-sm font-bold ${
                        selectionnee ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {LETTRES[i] ?? i + 1}
                    </span>
                    <span className="text-slate-800">{option.texte_option}</span>
                  </label>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation entre les questions */}
      <Card>
        <CardContent className="pt-6 space-y-5">
          <div className="flex flex-wrap gap-2 justify-center">
            {questions.map((q, i) => {
              const repondue = estRepondue(q);
              return (
                <button
                  key={q.id_question}
                  onClick={() => setIndexCourant(i)}
                  title={repondue ? "Répondue" : "Sans réponse"}
                  className={`w-9 h-9 rounded-lg text-sm font-medium border-2 transition ${
                    i === indexCourant
                      ? "border-blue-600 bg-blue-600 text-white"
                      : repondue
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          {error && (
            <p className="flex items-center gap-2 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-3">
            <Button
              variant="outline"
              onClick={() => setIndexCourant((i) => i - 1)}
              disabled={indexCourant === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Précédent
            </Button>

            {estDerniere ? (
              <Button onClick={() => envoyer(false)} disabled={submitting}>
                <Send className="h-4 w-4 mr-2" />
                {submitting
                  ? mode === "ouverte"
                    ? "Correction en cours..."
                    : "Envoi en cours..."
                  : nbRestantes > 0
                  ? `Valider (${nbRestantes} sans réponse)`
                  : "Valider mes réponses"}
              </Button>
            ) : (
              <Button onClick={() => setIndexCourant((i) => i + 1)}>
                Suivant
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}