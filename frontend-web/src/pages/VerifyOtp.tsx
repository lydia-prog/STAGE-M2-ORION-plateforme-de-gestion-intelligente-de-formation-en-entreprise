import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const LONGUEUR = 6;
const DELAI_RENVOI = 60; // secondes avant de pouvoir renvoyer le code

export default function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();
  const email: string =
    (location.state as { email?: string } | null)?.email || "";

  const [chiffres, setChiffres] = useState<string[]>(Array(LONGUEUR).fill(""));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(DELAI_RENVOI);
  const champs = useRef<(HTMLInputElement | null)[]>([]);

  // Sans e-mail (page ouverte directement), retour à la connexion
  useEffect(() => {
    if (!email) navigate("/login", { replace: true });
  }, [email, navigate]);

  // Compte à rebours du bouton « Renvoyer le code »
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleChange = (index: number, valeur: string) => {
    const chiffre = valeur.replace(/\D/g, "").slice(-1);
    const copie = [...chiffres];
    copie[index] = chiffre;
    setChiffres(copie);
    if (chiffre && index < LONGUEUR - 1) champs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !chiffres[index] && index > 0) {
      champs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const texte = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, LONGUEUR);
    if (!texte) return;
    e.preventDefault();
    const copie = Array(LONGUEUR).fill("");
    texte.split("").forEach((c, i) => (copie[i] = c));
    setChiffres(copie);
    champs.current[Math.min(texte.length, LONGUEUR - 1)]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const code = chiffres.join("");
    if (code.length < LONGUEUR) {
      setError("Entrez les 6 chiffres du code.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Code incorrect.");

      toast.success("Compte vérifié. Vous pouvez vous connecter.");
      navigate("/login", { replace: true });
    } catch (err: any) {
      if (err instanceof TypeError) {
        setError("Impossible de contacter le serveur.");
      } else {
        setError(err.message || "Une erreur inattendue est survenue.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setResending(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Impossible de renvoyer le code.");

      toast.success("Un nouveau code a été envoyé.");
      setChiffres(Array(LONGUEUR).fill(""));
      setCooldown(DELAI_RENVOI);
      champs.current[0]?.focus();
    } catch (err: any) {
      if (err instanceof TypeError) {
        setError("Impossible de contacter le serveur.");
      } else {
        setError(err.message || "Une erreur inattendue est survenue.");
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-4">
      <div className="w-full max-w-[460px] rounded-2xl bg-white p-8 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] sm:p-10">
        {/* Logo */}
        <div className="mb-6 flex items-center justify-center gap-3">
          <img src="/logo-orion.png" alt="Orion SARL" className="h-10 w-auto" />
          <p className="text-sm font-bold tracking-wider text-slate-800">ORION SARL</p>
        </div>

        {/* Titre */}
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <span className="h-7 w-1 rounded-full bg-[#2E3AC4]" />
            <h2 className="text-[1.6rem] font-bold tracking-tight text-slate-800">
              Vérification
            </h2>
          </div>
          <p className="mt-2 pl-4 text-[14px] text-slate-500">
            Un code à 6 chiffres a été envoyé à{" "}
            <span className="font-semibold text-slate-700">{email}</span>. Il est
            valable 10 minutes.
          </p>
        </div>

        {/* Erreur */}
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* 6 cases */}
          <div className="flex justify-center gap-2.5">
            {chiffres.map((chiffre, i) => (
              <input
                key={i}
                ref={(el) => {
                  champs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={1}
                value={chiffre}
                autoFocus={i === 0}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={handlePaste}
                aria-label={`Chiffre ${i + 1}`}
                className="h-12 w-11 rounded-lg border border-slate-200 bg-white text-center text-xl font-semibold text-slate-800 outline-none transition focus:border-[#2E3AC4] focus:ring-2 focus:ring-blue-100 sm:h-14 sm:w-12"
              />
            ))}
          </div>

          {/* Bouton */}
          <div className="flex justify-center pt-6">
            <button
              type="submit"
              disabled={submitting}
              className="w-full max-w-[240px] rounded-lg bg-[#2E3AC4] py-3 text-[14px] font-semibold text-white shadow-md shadow-blue-900/25 transition-all duration-200 hover:bg-[#1E2A9E] hover:shadow-lg hover:shadow-blue-900/30 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Vérification..." : "Vérifier"}
            </button>
          </div>
        </form>

        {/* Renvoyer / retour */}
        <div className="mt-6 space-y-2 text-center text-[13.5px] text-slate-500">
          <p>
            Vous n'avez pas reçu le code ?{" "}
            <button
              type="button"
              onClick={handleResend}
              disabled={cooldown > 0 || resending}
              className="font-semibold text-slate-800 underline decoration-slate-300 underline-offset-2 transition hover:text-[#2E3AC4] hover:decoration-[#2E3AC4] disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
            >
              {cooldown > 0 ? `Renvoyer le code (${cooldown}s)` : "Renvoyer le code"}
            </button>
          </p>
          <p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="font-medium text-slate-600 transition hover:text-[#2E3AC4]"
            >
              Retour à la connexion
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}