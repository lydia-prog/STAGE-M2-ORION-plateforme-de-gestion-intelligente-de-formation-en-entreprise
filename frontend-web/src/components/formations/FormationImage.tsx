import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

interface FormationImageProps {
  image?: string | null;
  titre: string;
  className?: string;
}

export default function FormationImage({
  image,
  titre,
  className = "h-40 w-full",
}: FormationImageProps) {
  const [erreur, setErreur] = useState(false);

  if (image && !erreur) {
    return (
      <img
        src={`${API_BASE}${image}`}
        alt={titre}
        onError={() => setErreur(true)}
        className={`${className} object-cover`}
      />
    );
  }

  return (
    <div
      className={`${className} flex items-center justify-center bg-gradient-to-br from-blue-600 to-cyan-500 text-5xl font-bold text-white/90`}
    >
      {titre?.charAt(0)?.toUpperCase() || "?"}
    </div>
  );
}