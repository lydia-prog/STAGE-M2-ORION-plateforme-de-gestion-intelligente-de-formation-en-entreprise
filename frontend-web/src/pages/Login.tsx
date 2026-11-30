import { useState } from "react";
import { useNavigate } from "react-router-dom";

/* =========================================================
   ICÔNES
========================================================= */

const svgProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...svgProps}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...svgProps}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...svgProps}>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M4 4l16 16" />}
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...svgProps}>
      <path d="M12 2 4 6v6c0 5 3.5 9 8 10 4.5-1 8-5 8-10V6l-8-4Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...svgProps}>
      <path d="M4 19V5" />
      <path d="M4 19h17" />
      <path d="m7 15 4-5 3 3 5-7" />
    </svg>
  );
}

function RobotIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...svgProps}>
      <rect x="4" y="8" width="16" height="12" rx="2" />
      <path d="M12 4v4" />
      <circle cx="12" cy="3" r="1" />
      <circle cx="9" cy="14" r="1" />
      <circle cx="15" cy="14" r="1" />
      <path d="M9 17h6" />
    </svg>
  );
}

function GraduationIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...svgProps}>
      <path d="M2 10 12 5l10 5-10 5L2 10Z" />
      <path d="M6 12v4c2.8 2.2 9.2 2.2 12 0v-4" />
      <path d="M22 10v5" />
    </svg>
  );
}

/* =========================================================
   INPUT STYLE
========================================================= */

const INPUT_CLASS =
  "w-full rounded-lg border border-slate-200 bg-white py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#2E3AC4] focus:ring-2 focus:ring-blue-100";

/* =========================================================
   LOGIN
========================================================= */

export default function Login() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("apprenant");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (isRegistering) {
        const response = await fetch(`${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nom: name, email, password, role }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || "Erreur lors de l'inscription.");

        // Un code de vérification vient d'être envoyé par e-mail
        navigate("/verification", { state: { email } });
        return;
      } else {
        const response = await fetch(`${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await response.json();

        // Compte non vérifié : un nouveau code a été envoyé par e-mail
        if (response.status === 403) {
          navigate("/verification", { state: { email } });
          return;
        }

        if (!response.ok) throw new Error(data.detail || "Email ou mot de passe incorrect.");
        localStorage.setItem("user", JSON.stringify(data.user));
        if (data.user.role === "admin") navigate("/admin");
        else if (data.user.role === "rh") navigate("/hr");
        else navigate("/dashboard");
      }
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

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-4">
      {/* Carte */}
      <div className="grid w-full max-w-[1100px] overflow-hidden rounded-2xl bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] lg:grid-cols-[420px_1fr]">
        {/* =================================================
            PARTIE GAUCHE — Dégradé bleu ORION (sans photo)
        ================================================= */}
        <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#1E2A9E] via-[#2E3AC4] to-[#1E2A9E] lg:block">
          {/* Motif décoratif en arrière-plan */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />
            <div
              className="absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)",
                backgroundSize: "40px 40px",
              }}
            />
          </div>

          {/* Contenu */}
          <div className="relative z-10 flex h-full flex-col p-8">
            {/* Logo ORION */}
            <div className="mb-8">
              <div className="inline-flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 backdrop-blur-sm">
                <img
                  src="/logo-orion.png"
                  alt="Orion SARL"
                  className="h-8 w-auto object-contain"
                />
                <div className="border-l border-white/20 pl-3">
                  <p className="text-[13px] font-bold leading-tight tracking-wider text-white">
                    ORION SARL
                  </p>
                </div>
              </div>
            </div>

            {/* Icône décorative */}
            <div className="mt-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white backdrop-blur-sm">
              <GraduationIcon size={28} />
            </div>

            {/* Titre */}
            <h1 className="mt-5 text-2xl font-bold leading-tight text-white">
              Plateforme intelligente
              <br />
              de formation en entreprise
            </h1>

            {/* Description */}
            <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-white/85">
              Boostez les compétences de vos équipes et suivez leur progression
              en temps réel.
            </p>

            {/* Liste des avantages */}
            <div className="mt-auto space-y-3.5">
              <div className="flex items-center gap-2.5 text-[13px] text-white/90">
                <ShieldIcon />
                <span>Accès sécurisé à vos formations</span>
              </div>
              <div className="flex items-center gap-2.5 text-[13px] text-white/90">
                <ChartIcon />
                <span>Suivi des apprenants en temps réel</span>
              </div>
              <div className="flex items-center gap-2.5 text-[13px] text-white/90">
                <RobotIcon />
                <span>Assistant IA intégré</span>
              </div>
            </div>
          </div>
        </div>

        {/* =================================================
            PARTIE DROITE — Formulaire
        ================================================= */}
        <div className="flex items-center justify-center p-8 sm:p-12">
          <div className="w-full max-w-[420px]">
            {/* Logo mobile */}
            <div className="mb-6 flex items-center justify-center gap-3 lg:hidden">
              <img src="/logo-orion.png" alt="Orion SARL" className="h-10 w-auto" />
              <p className="text-sm font-bold tracking-wider text-slate-800">
                ORION SARL
              </p>
            </div>

            {/* Titre avec barre BLEUE */}
            <div className="mb-8">
              <div className="flex items-center gap-3">
                <span className="h-7 w-1 rounded-full bg-[#2E3AC4]" />
                <h2 className="text-[1.75rem] font-bold tracking-tight text-slate-800">
                  {isRegistering ? "S'inscrire" : "Se connecter"}
                </h2>
              </div>
              <p className="mt-2 pl-4 text-[14px] text-slate-500">
                {isRegistering
                  ? "Créez votre compte sur la plateforme ORION SARL."
                  : "Accédez à votre espace de formation ORION SARL"}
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

            {/* Formulaire */}
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Nom (inscription) */}
              {isRegistering && (
                <div>
                  <label
                    htmlFor="login-name"
                    className="mb-2 block text-[13.5px] font-semibold text-slate-700"
                  >
                    Nom complet
                  </label>
                  <input
                    id="login-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex : Jean Dupont"
                    className={`${INPUT_CLASS} px-4`}
                  />
                </div>
              )}

              {/* Rôle (inscription) */}
              {isRegistering && (
                <div>
                  <label
                    htmlFor="login-role"
                    className="mb-2 block text-[13.5px] font-semibold text-slate-700"
                  >
                    Profil / Rôle
                  </label>
                  <select
                    id="login-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className={`${INPUT_CLASS} px-4`}
                  >
                    <option value="apprenant">Apprenant</option>
                    <option value="admin">Administrateur</option>
                    <option value="rh">RH</option>
                  </select>
                </div>
              )}

              {/* Email */}
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-[13.5px] font-semibold text-slate-700"
                >
                  Adresse e-mail
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <MailIcon />
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vous@entreprise.mg"
                    className={`${INPUT_CLASS} pl-11 pr-4`}
                  />
                </div>
              </div>

              {/* Mot de passe */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-[13.5px] font-semibold text-slate-700"
                  >
                    Mot de passe
                  </label>
                  {!isRegistering && (
                    <button
                      type="button"
                      onClick={() =>
                        navigate("/mot-de-passe-oublie", { state: { email } })
                      }
                      className="text-[13px] font-medium text-slate-700 transition hover:text-[#2E3AC4]"
                    >
                      Mot de passe oublié ?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <LockIcon />
                  </span>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder=""
                    className={`${INPUT_CLASS} pl-11 pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                  >
                    <EyeIcon off={showPassword} />
                  </button>
                </div>
              </div>

              {/* Bouton centré BLEU ORION */}
              <div className="flex justify-center pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full max-w-[240px] rounded-lg bg-[#2E3AC4] py-3 text-[14px] font-semibold text-white shadow-md shadow-blue-900/25 transition-all duration-200 hover:bg-[#1E2A9E] hover:shadow-lg hover:shadow-blue-900/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting
                    ? isRegistering
                      ? "Création en cours..."
                      : "Connexion en cours..."
                    : isRegistering
                      ? "S'inscrire"
                      : "Se connecter"}
                </button>
              </div>
            </form>

            {/* Lien compte */}
            <div className="mt-6 text-center">
              <p className="text-[13.5px] text-slate-500">
                {isRegistering ? "Vous avez déjà un compte ?" : "Pas encore de compte ?"}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsRegistering(!isRegistering);
                    setError("");
                  }}
                  className="font-semibold text-slate-800 underline decoration-slate-300 underline-offset-2 transition hover:text-[#2E3AC4] hover:decoration-[#2E3AC4]"
                >
                  {isRegistering ? "Se connecter" : "S'inscrire"}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}