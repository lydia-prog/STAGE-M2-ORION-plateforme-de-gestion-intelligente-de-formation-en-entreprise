import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";

const INPUT_CLASS =
  "w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#2E3AC4] focus:ring-2 focus:ring-blue-100";

export default function ForgotPassword() {
  const location = useLocation();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState<string>(location.state?.email || "");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Étape 1 : demander le code par e-mail
  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Erreur lors de l'envoi du code.");
      toast.success("Si cet e-mail existe, un code vient d'être envoyé.");
      setStep(2);
    } catch (err: any) {
      if (err instanceof TypeError) setError("Impossible de contacter le serveur.");
      else setError(err.message || "Une erreur inattendue est survenue.");
    } finally {
      setSubmitting(false);
    }
  };

  // Étape 2 : code + nouveau mot de passe
  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, new_password: newPassword }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Code invalide ou expiré.");
      toast.success("Mot de passe modifié. Vous pouvez vous connecter.");
      navigate("/login");
    } catch (err: any) {
      if (err instanceof TypeError) setError("Impossible de contacter le serveur.");
      else setError(err.message || "Une erreur inattendue est survenue.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-4">
      <div className="w-full max-w-[440px] rounded-2xl bg-white p-8 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] sm:p-10">
        <div className="mb-6 flex items-center gap-3">
          <span className="h-7 w-1 rounded-full bg-[#2E3AC4]" />
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            Mot de passe oublié
          </h1>
        </div>

        <p className="mb-6 text-[14px] text-slate-500">
          {step === 1
            ? "Saisissez votre adresse e-mail pour recevoir un code de réinitialisation."
            : `Saisissez le code à 6 chiffres envoyé à ${email} et choisissez un nouveau mot de passe.`}
        </p>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleSendCode} noValidate className="space-y-5">
            <div>
              <label
                htmlFor="fp-email"
                className="mb-2 block text-[13.5px] font-semibold text-slate-700"
              >
                Adresse e-mail
              </label>
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@entreprise.mg"
                className={INPUT_CLASS}
              />
            </div>
            <button
              type="submit"
              disabled={submitting || !email}
              className="w-full rounded-lg bg-[#2E3AC4] py-3 text-[14px] font-semibold text-white shadow-md shadow-blue-900/25 transition-all duration-200 hover:bg-[#1E2A9E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Envoi en cours..." : "Envoyer le code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} noValidate className="space-y-5">
            <div>
              <label
                htmlFor="fp-code"
                className="mb-2 block text-[13.5px] font-semibold text-slate-700"
              >
                Code reçu par e-mail
              </label>
              <input
                id="fp-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className={`${INPUT_CLASS} tracking-[0.4em]`}
              />
            </div>
            <div>
              <label
                htmlFor="fp-new"
                className="mb-2 block text-[13.5px] font-semibold text-slate-700"
              >
                Nouveau mot de passe
              </label>
              <input
                id="fp-new"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label
                htmlFor="fp-confirm"
                className="mb-2 block text-[13.5px] font-semibold text-slate-700"
              >
                Confirmer le mot de passe
              </label>
              <input
                id="fp-confirm"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <button
              type="submit"
              disabled={submitting || code.length !== 6}
              className="w-full rounded-lg bg-[#2E3AC4] py-3 text-[14px] font-semibold text-white shadow-md shadow-blue-900/25 transition-all duration-200 hover:bg-[#1E2A9E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Modification en cours..." : "Changer le mot de passe"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setError("");
                setCode("");
              }}
              className="w-full text-center text-[13px] font-medium text-slate-600 transition hover:text-[#2E3AC4]"
            >
              Renvoyer un code
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="text-[13.5px] font-semibold text-slate-800 underline decoration-slate-300 underline-offset-2 transition hover:text-[#2E3AC4]"
          >
            Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
}