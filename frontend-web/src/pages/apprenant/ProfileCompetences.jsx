import React, { useState, useEffect, useRef } from 'react';
import {
  Award, Camera, Trash2, X, TrendingUp, BookOpen, Sparkles,
  Target, Eye, CheckCircle2, Phone, MapPin, GraduationCap,
  Pencil, Save, UserRound, Briefcase, Mail, Check, ShieldCheck, Search,
  Download,
} from 'lucide-react';
import SkillCard from '../../components/courses/SkillCard';

const NIVEAUX = ["Débutant", "Intermédiaire", "Avancé"];
const SERVICES = ["BTP", "Services numériques", "Achats et ventes"];
const INFO_VIDE = { telephone: "", ville: "", niveau: "", service: "", bio: "" };

// NOUVEAU : adresse du backend + conversion d'un utilisateur en infos du profil
const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const depuisUtilisateur = (u) => ({
  telephone: u?.telephone || "",
  ville: u?.ville || "",
  niveau: u?.niveau || "",
  service: u?.service || "",
  bio: u?.bio || "",
});

const NIVEAU_STYLE = {
  "Débutant": "bg-amber-100 text-amber-700 border-amber-200",
  "Intermédiaire": "bg-blue-100 text-blue-700 border-blue-200",
  "Avancé": "bg-emerald-100 text-emerald-700 border-emerald-200",
};

// ----- Styles partagés -----
const CARD =
  "rounded-2xl bg-white shadow-sm border border-slate-200/70 hover:shadow-lg hover:border-slate-300/80 transition-all duration-300";
const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:scale-[0.97] rounded-full px-5 py-2 shadow-md hover:shadow-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2";
const BTN_GHOST =
  "inline-flex items-center justify-center gap-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 active:scale-[0.97] rounded-full px-4 py-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300";
const BTN_SOFT =
  "inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/70 active:scale-[0.97] rounded-full px-3 py-1.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all duration-200";

/* =====================================================================
   TÉLÉCHARGEMENT DE LA CARTE (image PNG dessinée avec un canvas)
   ===================================================================== */

const FONT = '"Segoe UI", Inter, Arial, sans-serif';

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth, maxLines) {
  const paragraphs = String(text).split("\n");
  const lines = [];
  for (const p of paragraphs) {
    const words = p.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    lines.push(line);
  }
  if (lines.length > maxLines) {
    const cut = lines.slice(0, maxLines);
    let last = cut[maxLines - 1];
    while (last.length > 0 && ctx.measureText(last + "…").width > maxWidth) {
      last = last.slice(0, -1);
    }
    cut[maxLines - 1] = last + "…";
    return cut;
  }
  return lines;
}

function tronquer(ctx, text, maxWidth) {
  let t = String(text);
  if (ctx.measureText(t).width <= maxWidth) return t;
  while (t.length > 0 && ctx.measureText(t + "…").width > maxWidth) {
    t = t.slice(0, -1);
  }
  return t + "…";
}

function chargerImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// Dessine la carte et retourne la hauteur totale utilisée
function dessinerCarte(ctx, W, user, img, initiale, nbCompetences) {
  const PAD = 60;
  const NIV = {
    "Débutant": { bg: "#fef3c7", fg: "#b45309", bd: "#fde68a" },
    "Intermédiaire": { bg: "#dbeafe", fg: "#1d4ed8", bd: "#bfdbfe" },
    "Avancé": { bg: "#d1fae5", fg: "#047857", bd: "#a7f3d0" },
  };

  ctx.save();
  rrect(ctx, 0, 0, W, ctx.canvas.height, 48);
  ctx.clip();

  // Fond blanc
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, ctx.canvas.height);

  // ----- En-tête -----
  const HEAD = 250;
  const g = ctx.createLinearGradient(0, 0, W, HEAD);
  g.addColorStop(0, "#4f46e5");
  g.addColorStop(0.5, "#7c3aed");
  g.addColorStop(1, "#7e22ce");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, HEAD);

  ctx.fillStyle = "rgba(255,255,255,0.15)";
  for (let x = 12; x < W; x += 24) {
    for (let y = 12; y < HEAD; y += 24) {
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Badge « Profil vérifié »
  ctx.font = `bold 20px ${FONT}`;
  const badgeTxt = "PROFIL VÉRIFIÉ";
  const badgeW = ctx.measureText(badgeTxt).width + 44;
  rrect(ctx, 36, 36, badgeW, 44, 22);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeTxt, 58, 59);
  ctx.textBaseline = "alphabetic";

  // ----- Avatar -----
  const AV = 210;
  const avX = PAD;
  const avY = HEAD - 70;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.25)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  rrect(ctx, avX, avY, AV, AV, 40);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();

  ctx.save();
  rrect(ctx, avX + 8, avY + 8, AV - 16, AV - 16, 32);
  ctx.clip();
  if (img) {
    ctx.drawImage(img, avX + 8, avY + 8, AV - 16, AV - 16);
  } else {
    const ag = ctx.createLinearGradient(avX, avY, avX + AV, avY + AV);
    ag.addColorStop(0, "#6366f1");
    ag.addColorStop(1, "#7c3aed");
    ctx.fillStyle = ag;
    ctx.fillRect(avX + 8, avY + 8, AV - 16, AV - 16);
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 110px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initiale, avX + AV / 2, avY + AV / 2 + 6);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
  ctx.restore();

  // Pastille « compétences »
  const compTxt = `${nbCompetences} compétence${nbCompetences > 1 ? "s" : ""}`;
  ctx.font = `bold 24px ${FONT}`;
  const compW = ctx.measureText(compTxt).width + 60;
  const compX = W - PAD - compW;
  const compY = avY + AV - 56;
  rrect(ctx, compX, compY, compW, 56, 28);
  ctx.fillStyle = "#eef2ff";
  ctx.fill();
  ctx.strokeStyle = "#c7d2fe";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#4338ca";
  ctx.textBaseline = "middle";
  ctx.fillText(compTxt, compX + 30, compY + 29);
  ctx.textBaseline = "alphabetic";

  // ----- Nom -----
  let y = avY + AV + 70;
  ctx.font = `bold 54px ${FONT}`;
  ctx.fillStyle = "#0f172a";
  const lignesNom = wrapText(ctx, user.nom || "", W - 2 * PAD, 2);
  lignesNom.forEach((l, i) => ctx.fillText(l, PAD, y + i * 62));
  y += (lignesNom.length - 1) * 62;

  // ----- Pastilles (rôle, service, niveau) -----
  const pills = [];
  if (user.role) {
    pills.push({
      txt: user.role.charAt(0).toUpperCase() + user.role.slice(1),
      bg: "#4f46e5", fg: "#ffffff", bd: "#4f46e5",
    });
  }
  if (user.service) {
    pills.push({ txt: user.service, bg: "#f5f3ff", fg: "#6d28d9", bd: "#ddd6fe" });
  }
  if (user.niveau) {
    const s = NIV[user.niveau] || { bg: "#f1f5f9", fg: "#334155", bd: "#e2e8f0" };
    pills.push({ txt: user.niveau, bg: s.bg, fg: s.fg, bd: s.bd });
  }

  let px = PAD;
  let py = y + 30;
  ctx.font = `bold 22px ${FONT}`;
  pills.forEach((p) => {
    const w = ctx.measureText(p.txt).width + 44;
    if (px + w > W - PAD && px > PAD) {
      px = PAD;
      py += 58;
    }
    rrect(ctx, px, py, w, 46, 23);
    ctx.fillStyle = p.bg;
    ctx.fill();
    ctx.strokeStyle = p.bd;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = p.fg;
    ctx.textBaseline = "middle";
    ctx.fillText(p.txt, px + 22, py + 24);
    ctx.textBaseline = "alphabetic";
    px += w + 12;
  });
  y = pills.length > 0 ? py + 46 : y;

  // ----- Titre de section -----
  const titre = (txt, ty) => {
    ctx.fillStyle = "#94a3b8";
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillText(txt.toUpperCase(), PAD, ty);
  };

  // ----- Coordonnées -----
  const titreY = y + 70;
  titre("Coordonnées", titreY);
  const boxTop = titreY + 20;
  const ROW = 92;
  const boxW = W - 2 * PAD;
  rrect(ctx, PAD, boxTop, boxW, ROW * 3, 28);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.stroke();

  const lignes = [
    ["E-mail", user.email],
    ["Téléphone", user.telephone],
    ["Ville", user.ville],
  ];
  lignes.forEach(([label, valeur], i) => {
    const rowTop = boxTop + i * ROW;
    if (i > 0) {
      ctx.strokeStyle = "#f1f5f9";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(PAD + 2, rowTop);
      ctx.lineTo(PAD + boxW - 2, rowTop);
      ctx.stroke();
    }
    ctx.fillStyle = "#94a3b8";
    ctx.font = `20px ${FONT}`;
    ctx.fillText(label, PAD + 30, rowTop + 36);
    ctx.font = `600 28px ${FONT}`;
    ctx.fillStyle = valeur ? "#1e293b" : "#cbd5e1";
    ctx.fillText(tronquer(ctx, valeur || "Non renseigné", boxW - 60), PAD + 30, rowTop + 72);
  });

  // ----- À propos -----
  const titre2Y = boxTop + ROW * 3 + 60;
  titre("À propos", titre2Y);
  const bioTop = titre2Y + 20;
  let lignesBio;
  if (user.bio) {
    ctx.font = `26px ${FONT}`;
    lignesBio = wrapText(ctx, user.bio, boxW - 56, 6);
  } else {
    lignesBio = ["Aucune bio renseignée pour le moment."];
  }
  const bioH = lignesBio.length * 38 + 40;
  rrect(ctx, PAD, bioTop, boxW, bioH, 28);
  ctx.fillStyle = "#f8fafc";
  ctx.fill();
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = user.bio ? "#334155" : "#94a3b8";
  ctx.font = user.bio ? `26px ${FONT}` : `italic 26px ${FONT}`;
  lignesBio.forEach((l, i) => ctx.fillText(l, PAD + 28, bioTop + 40 + i * 38));

  // ----- Pied de carte -----
  const footY = bioTop + bioH + 56;
  ctx.fillStyle = "#94a3b8";
  ctx.font = `20px ${FONT}`;
  ctx.textAlign = "center";
  ctx.fillText(
    `ID : ${String(user.id || "").slice(0, 8) || "—"} • Carte générée automatiquement`,
    W / 2,
    footY
  );
  ctx.textAlign = "left";

  ctx.restore();
  return footY + 44;
}

async function telechargerCarte(user, photo, initiale, nbCompetences) {
  const W = 900;

  let img = null;
  if (photo) {
    try {
      img = await chargerImage(photo);
    } catch {
      img = null;
    }
  }

  // 1er passage : mesurer la hauteur nécessaire
  const mesure = document.createElement("canvas");
  mesure.width = W;
  mesure.height = 3000;
  const H = dessinerCarte(mesure.getContext("2d"), W, user, img, initiale, nbCompetences);

  // 2e passage : dessin final
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  dessinerCarte(canvas.getContext("2d"), W, user, img, initiale, nbCompetences);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Création de l'image impossible");

  const nomFichier = (user.nom || "profil")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `carte-${nomFichier || "profil"}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ===================================================================== */

export default function ProfileCompetences() {
  const [competences, setCompetences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [showPhoto, setShowPhoto] = useState(false);
  const [showCard, setShowCard] = useState(false);
  const [recherche, setRecherche] = useState("");
  const fileInputRef = useRef(null);
  const infoRef = useRef(null);

  // Informations personnelles
  const [info, setInfo] = useState(INFO_VIDE);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(INFO_VIDE);
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);
  // NOUVEAU : enregistrement en cours (évite les doubles clics)
  const [saving, setSaving] = useState(false);

  const [storedUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (!storedUser) {
      setError("Utilisateur non connecté.");
      setLoading(false);
      return;
    }
    setPhoto(localStorage.getItem(`photo_${storedUser.id}`));

    // MODIFIÉ : on affiche d'abord les infos gardées à la connexion,
    // puis on les remplace par celles de la base de données
    setInfo(depuisUtilisateur(storedUser));

    fetch(`${API_BASE}/users/${storedUser.id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((u) => {
        if (!u) return;
        setInfo(depuisUtilisateur(u));
        localStorage.setItem("user", JSON.stringify({ ...storedUser, ...u }));
      })
      .catch((err) => console.error(err));

    fetch(`${API_BASE}/users/${storedUser.id}/certifications`)
      .then((res) => {
        if (!res.ok) throw new Error("Erreur lors du chargement des compétences");
        return res.json();
      })
      .then((data) => {
        const skills = data.map((cert) => ({
          id: cert.id,
          nom: cert.intitule,
          niveau: "Validé",
          progression: 100,
        }));
        setCompetences(skills);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Impossible de charger les compétences.");
        setLoading(false);
      });
  }, []);

  // Fermer l'aperçu photo ou la carte avec Echap
  useEffect(() => {
    if (!showPhoto && !showCard) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setShowPhoto(false);
        setShowCard(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showPhoto, showCard]);

  // Message "enregistré" qui disparaît tout seul
  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 2500);
    return () => clearTimeout(t);
  }, [saved]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Veuillez choisir une image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 512;
        const min = Math.min(img.width, img.height);
        const sx = (img.width - min) / 2;
        const sy = (img.height - min) / 2;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        canvas.getContext("2d").drawImage(img, sx, sy, min, min, 0, 0, size, size);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        try {
          localStorage.setItem(`photo_${storedUser.id}`, dataUrl);
          setPhoto(dataUrl);
        } catch (err) {
          console.error(err);
          alert("Impossible d'enregistrer la photo.");
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    localStorage.removeItem(`photo_${storedUser.id}`);
    setPhoto(null);
    setShowPhoto(false);
  };

  /* ---------- Infos personnelles ---------- */
  const startEdit = () => {
    setDraft(info);
    setFormError("");
    setEditing(true);
    setTimeout(
      () => infoRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
      50
    );
  };

  const cancelEdit = () => {
    setEditing(false);
    setFormError("");
  };

  // MODIFIÉ : l'enregistrement passe maintenant par le backend (base de données)
  const saveInfo = async () => {
    const tel = draft.telephone.trim();
    if (tel && !/^[0-9+\s().-]{6,20}$/.test(tel)) {
      setFormError("Numéro de téléphone invalide.");
      return;
    }
    const clean = {
      telephone: tel,
      ville: draft.ville.trim(),
      niveau: draft.niveau,
      service: draft.service,
      bio: draft.bio.trim(),
    };

    setSaving(true);
    setFormError("");
    try {
      const res = await fetch(`${API_BASE}/users/${storedUser.id}/profil`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clean),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setFormError(
          typeof data.detail === "string"
            ? data.detail
            : "Impossible d'enregistrer les informations."
        );
        return;
      }

      // On garde l'utilisateur à jour dans le navigateur (catalogue, dashboard...)
      localStorage.setItem("user", JSON.stringify({ ...storedUser, ...data }));
      setInfo(depuisUtilisateur(data));
      setEditing(false);
      setSaved(true);
    } catch (err) {
      console.error(err);
      setFormError("Impossible de contacter le serveur.");
    } finally {
      setSaving(false);
    }
  };

  const onDraft = (field) => (e) =>
    setDraft((d) => ({ ...d, [field]: e.target.value }));

  if (!storedUser) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        Utilisateur non connecté.
      </div>
    );
  }

  const initiale = storedUser.nom?.charAt(0)?.toUpperCase() || "?";
  const prenom = storedUser.nom?.trim().split(" ")[0] || "";

  // Taux de complétion du profil
  const champs = [info.telephone, info.ville, info.niveau, info.service, info.bio, photo];
  const pct = Math.round((champs.filter(Boolean).length / champs.length) * 100);

  // Recherche dans les compétences
  const competencesFiltrees = competences.filter((c) =>
    c.nom?.toLowerCase().includes(recherche.trim().toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-violet-50/40 py-6 px-4 lg:py-10">
      {/* Animations */}
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .fade-up { opacity: 0; animation: fadeUp .5s ease-out forwards; }
        @keyframes popIn {
          from { opacity: 0; transform: scale(.95); }
          to   { opacity: 1; transform: scale(1); }
        }
        .pop-in { animation: popIn .2s ease-out; }
      `}</style>

      <div className="max-w-5xl mx-auto space-y-6">

        {/* ================= HERO ================= */}
        <div className="fade-up relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 shadow-xl">
          <div
            className="absolute inset-0 opacity-[0.15]"
            style={{
              backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 w-72 h-72 rounded-full bg-violet-300/20 blur-3xl" />

          <div className="relative p-5 md:p-8 lg:p-10">
            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              {/* ---- Avatar ---- */}
              <div className="group/avatar relative shrink-0">
                <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-full p-[3px] bg-gradient-to-br from-white via-white/70 to-white/40 shadow-2xl">
                  <div
                    onClick={() => photo && setShowPhoto(true)}
                    className={`relative w-full h-full rounded-full overflow-hidden bg-white/20 backdrop-blur ${
                      photo ? "cursor-pointer" : ""
                    }`}
                  >
                    {photo ? (
                      <img
                        src={photo}
                        alt="Photo de profil"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full text-white flex items-center justify-center font-bold text-4xl md:text-5xl">
                        {initiale}
                      </div>
                    )}

                    <div className="hidden md:flex absolute inset-0 bg-black/50 backdrop-blur-[2px] items-center justify-center gap-2 opacity-0 group-hover/avatar:opacity-100 transition-opacity duration-200">
                      {photo && (
                        <ActionBtn
                          title="Voir en grand"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowPhoto(true);
                          }}
                          color="bg-white/25 hover:bg-white/40"
                        >
                          <Eye className="h-4 w-4" />
                        </ActionBtn>
                      )}
                      {photo && (
                        <ActionBtn
                          title="Supprimer"
                          onClick={(e) => {
                            e.stopPropagation();
                            removePhoto();
                          }}
                          color="bg-red-500/80 hover:bg-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </ActionBtn>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  title={photo ? "Changer la photo" : "Ajouter une photo"}
                  aria-label={photo ? "Changer la photo" : "Ajouter une photo"}
                  className="absolute bottom-0.5 right-0.5 w-9 h-9 rounded-full bg-white text-indigo-600 shadow-lg flex items-center justify-center hover:scale-110 active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Camera className="h-4 w-4" />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </div>

              {/* Infos */}
              <div className="text-white min-w-0 flex-1">
                <p className="text-[11px] uppercase tracking-[0.25em] text-white/70 font-semibold mb-1">
                  Bonjour{prenom ? `, ${prenom}` : ""}
                </p>
                <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight drop-shadow-sm break-words">
                  {storedUser.nom}
                </h1>
                <p className="text-sm text-white/80 mt-1.5 inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" /> {storedUser.email}
                </p>

                {(info.niveau || info.service || info.telephone || info.ville) && (
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3">
                    {info.niveau && (
                      <HeroBadge strong icon={<GraduationCap className="h-3.5 w-3.5" />}>
                        {info.niveau}
                      </HeroBadge>
                    )}
                    {info.service && (
                      <HeroBadge icon={<Briefcase className="h-3.5 w-3.5" />}>
                        {info.service}
                      </HeroBadge>
                    )}
                    {info.telephone && (
                      <HeroBadge icon={<Phone className="h-3.5 w-3.5" />}>
                        {info.telephone}
                      </HeroBadge>
                    )}
                    {info.ville && (
                      <HeroBadge icon={<MapPin className="h-3.5 w-3.5" />}>
                        {info.ville}
                      </HeroBadge>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Complétion du profil */}
            <div className="mt-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-4 text-white">
              <div className="flex items-center justify-between gap-3 mb-2">
                <p className="text-sm font-semibold">Profil complété à {pct}%</p>
                {pct < 100 && !editing && (
                  <button
                    onClick={startEdit}
                    className="text-xs font-semibold bg-white text-indigo-700 hover:bg-white/90 active:scale-95 rounded-full px-3 py-1 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    Compléter
                  </button>
                )}
                {pct === 100 && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-200">
                    <Check className="h-3.5 w-3.5" /> Complet
                  </span>
                )}
              </div>
              <div className="h-2 rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-300 to-white transition-all duration-700"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ================= INFORMATIONS PERSONNELLES ================= */}
        <div
          ref={infoRef}
          className={`fade-up ${CARD} p-6 md:p-8`}
          style={{ animationDelay: "80ms" }}
        >
          <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
                <UserRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800 tracking-tight">
                  Informations personnelles
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Complétez votre profil pour mieux vous présenter.
                </p>
              </div>
            </div>
            {!editing && (
              <div className="shrink-0 flex flex-wrap items-center justify-end gap-2">
                <button onClick={() => setShowCard(true)} className={BTN_SOFT}>
                  <Eye className="h-3.5 w-3.5" /> Voir ma carte
                </button>
                <button onClick={startEdit} className={BTN_SOFT}>
                  <Pencil className="h-3.5 w-3.5" /> Modifier
                </button>
              </div>
            )}
          </div>

          {saved && (
            <div
              role="status"
              aria-live="polite"
              className="pop-in mb-5 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium px-4 py-2.5"
            >
              <CheckCircle2 className="h-4 w-4" /> Informations enregistrées.
            </div>
          )}

          {editing ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Téléphone">
                  <input
                    type="tel"
                    value={draft.telephone}
                    onChange={onDraft("telephone")}
                    placeholder="Ex : 038 00 000 00"
                    className={inputCls}
                  />
                </Field>
                <Field label="Ville">
                  <input
                    type="text"
                    value={draft.ville}
                    onChange={onDraft("ville")}
                    placeholder="Ex : Toliara"
                    className={inputCls}
                  />
                </Field>
                <Field label="Niveau">
                  <select
                    value={draft.niveau}
                    onChange={onDraft("niveau")}
                    className={inputCls}
                  >
                    <option value="">— Choisir —</option>
                    {NIVEAUX.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Service">
                  <select
                    value={draft.service}
                    onChange={onDraft("service")}
                    className={inputCls}
                  >
                    <option value="">— Choisir —</option>
                    {SERVICES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Bio">
                <div className="relative">
                  <textarea
                    rows={4}
                    maxLength={300}
                    value={draft.bio}
                    onChange={onDraft("bio")}
                    placeholder="Parlez un peu de vous, de vos objectifs..."
                    className={`${inputCls} resize-none pb-7`}
                  />
                  <span
                    className={`absolute bottom-2 right-3 text-[11px] font-medium ${
                      draft.bio.length > 270
                        ? "text-red-500"
                        : draft.bio.length > 240
                        ? "text-amber-500"
                        : "text-slate-400"
                    }`}
                  >
                    {draft.bio.length}/300
                  </span>
                </div>
              </Field>

              {formError && <p className="text-sm text-red-500">{formError}</p>}

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={saveInfo}
                  disabled={saving}
                  className={`${BTN_PRIMARY} disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Enregistrement..." : "Enregistrer"}
                </button>
                <button onClick={cancelEdit} disabled={saving} className={BTN_GHOST}>
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoItem
                  icon={<Phone className="h-4 w-4" />}
                  label="Téléphone"
                  value={info.telephone}
                />
                <InfoItem
                  icon={<MapPin className="h-4 w-4" />}
                  label="Ville"
                  value={info.ville}
                />
                <InfoItem
                  icon={<Briefcase className="h-4 w-4" />}
                  label="Service"
                  value={info.service}
                />
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/50 hover:bg-white hover:shadow-sm transition p-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <GraduationCap className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Niveau</p>
                    {info.niveau ? (
                      <span
                        className={`inline-block mt-0.5 text-xs font-semibold border rounded-full px-2.5 py-0.5 ${
                          NIVEAU_STYLE[info.niveau] || ""
                        }`}
                      >
                        {info.niveau}
                      </span>
                    ) : (
                      <p className="text-sm font-semibold text-slate-300">
                        Non renseigné
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/70 bg-slate-50/50 border-l-4 border-l-indigo-300 p-4">
                <p className="text-xs text-slate-500 mb-1">Bio</p>
                {info.bio ? (
                  <p className="text-sm text-slate-700 whitespace-pre-line break-words">
                    {info.bio}
                  </p>
                ) : (
                  <p className="text-sm text-slate-400 italic">
                    Aucune bio renseignée.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ================= STATISTIQUES ================= */}
        <div
          className="fade-up grid grid-cols-1 sm:grid-cols-3 gap-4"
          style={{ animationDelay: "160ms" }}
        >
          <StatCard
            icon={<Award className="h-5 w-5" />}
            label="Compétences validées"
            value={competences.length}
            color="emerald"
          />
          <StatCard
            icon={<BookOpen className="h-5 w-5" />}
            label="Formations suivies"
            value={competences.length}
            color="blue"
          />
          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            label="Niveau moyen"
            value={competences.length > 0 ? "100%" : "—"}
            color="purple"
          />
        </div>

        {/* ================= RÉPARTITION ================= */}
        {!loading && competences.length > 0 && (
          <div
            className={`fade-up ${CARD} p-6 md:p-8`}
            style={{ animationDelay: "240ms" }}
          >
            <svg width="0" height="0" className="absolute" aria-hidden="true">
              <defs>
                <linearGradient id="gradProg" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800 tracking-tight">
                  Répartition des compétences
                </h2>
                <p className="text-xs text-slate-500">Vue d'ensemble de vos acquis</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {competences.map((c, i) => (
                <ProgressionCard
                  key={c.id}
                  nom={c.nom}
                  progression={c.progression}
                  delay={i * 80}
                />
              ))}
            </div>
          </div>
        )}

        {/* ================= LISTE COMPÉTENCES ================= */}
        <div
          className={`fade-up ${CARD} p-6 md:p-8`}
          style={{ animationDelay: "320ms" }}
        >
          <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800 tracking-tight">
                  Mes compétences validées
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Une compétence est validée dès l'obtention d'une certification.
                </p>
              </div>
            </div>
            {competences.length > 0 && (
              <span className="shrink-0 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
                {competences.length} validée{competences.length > 1 ? "s" : ""}
              </span>
            )}
          </div>

          {/* Recherche */}
          {!loading && !error && competences.length > 3 && (
            <div className="relative mb-5">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="Rechercher une compétence..."
                aria-label="Rechercher une compétence"
                className={`${inputCls} pl-10 pr-10`}
              />
              {recherche && (
                <button
                  onClick={() => setRecherche("")}
                  aria-label="Effacer la recherche"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-28 rounded-2xl bg-slate-100 animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-10 space-y-3">
              <p className="text-sm text-red-500">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className={BTN_SOFT}
              >
                Réessayer
              </button>
            </div>
          ) : competences.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-indigo-50 to-violet-50 flex items-center justify-center">
                <Award className="h-9 w-9 text-indigo-500" />
              </div>
              <div>
                <p className="text-base font-semibold text-slate-700">
                  Aucune compétence validée
                </p>
                <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1">
                  Réussissez une évaluation pour débloquer votre première
                  compétence.
                </p>
              </div>
            </div>
          ) : competencesFiltrees.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-8">
              Aucune compétence ne correspond à « {recherche} ».
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {competencesFiltrees.map((skill) => (
                <SkillCard key={skill.id} skill={skill} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ================= CARTE PROFIL ================= */}
      {showCard && (
        <ProfileCard
          user={{ ...storedUser, ...info }}
          photo={photo}
          initiale={initiale}
          nbCompetences={competences.length}
          onClose={() => setShowCard(false)}
          onEdit={() => {
            setShowCard(false);
            startEdit();
          }}
        />
      )}

      {/* ================= APERÇU PHOTO ================= */}
      {showPhoto && photo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Aperçu de la photo"
          onClick={() => setShowPhoto(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center gap-4 p-4"
        >
          <button
            onClick={() => setShowPhoto(false)}
            aria-label="Fermer"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={photo}
            alt="Photo agrandie"
            onClick={(e) => e.stopPropagation()}
            className="pop-in max-w-full max-h-[75vh] rounded-3xl shadow-2xl object-contain ring-4 ring-white/20"
          />
          <div
            className="flex items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                setShowPhoto(false);
                fileInputRef.current?.click();
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-white/15 hover:bg-white/25 rounded-full px-4 py-2 transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              <Camera className="h-4 w-4" /> Changer
            </button>
            <button
              onClick={removePhoto}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-red-500/80 hover:bg-red-500 rounded-full px-4 py-2 transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              <Trash2 className="h-4 w-4" /> Supprimer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Sous-composants ---------- */

/** Carte professionnelle (fenêtre au-dessus de la page) */
function ProfileCard({ user, photo, initiale, nbCompetences, onClose, onEdit }) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(user.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* silencieux */
    }
  };

  const download = async () => {
    setDownloading(true);
    try {
      await telechargerCarte(user, photo, initiale, nbCompetences);
    } catch (err) {
      console.error(err);
      alert("Impossible de télécharger la carte.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-card-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes cardIn {
          from { opacity: 0; transform: translateY(16px) scale(.96); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .card-in { animation: cardIn .35s cubic-bezier(.34,1.56,.64,1); }
      `}</style>

      <div
        onClick={(e) => e.stopPropagation()}
        className="card-in relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-white shadow-2xl ring-1 ring-black/5"
      >
        {/* ============ EN-TÊTE ============ */}
        <div className="relative h-32 overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700">
          {photo && (
            <img
              src={photo}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover blur-lg scale-110 opacity-40"
            />
          )}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          />
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-20 -left-10 w-40 h-40 rounded-full bg-violet-300/20 blur-2xl" />

          {/* Badge "PROFIL VÉRIFIÉ" */}
          <div className="absolute top-3 left-3 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white/90 bg-white/15 backdrop-blur border border-white/20 rounded-full px-2.5 py-1">
            <ShieldCheck className="h-3 w-3" /> Profil vérifié
          </div>

          <button
            onClick={onClose}
            aria-label="Fermer"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ============ AVATAR ============ */}
        <div className="px-6 -mt-14 relative z-10">
          <div className="flex items-end justify-between">
            <div className="relative">
              <div className="w-28 h-28 rounded-2xl p-[3px] bg-white shadow-xl">
                {photo ? (
                  <img
                    src={photo}
                    alt="Photo de profil"
                    className="w-full h-full rounded-[14px] object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-[14px] bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center text-5xl font-bold">
                    {initiale}
                  </div>
                )}
              </div>
              {/* Pastille de statut */}
              <span
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 ring-4 ring-white flex items-center justify-center"
                title="En ligne"
                aria-label="Statut : en ligne"
              >
                <span className="w-2 h-2 rounded-full bg-white" />
              </span>
            </div>

            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-full px-3 py-1.5">
              <Award className="h-3.5 w-3.5" />
              {nbCompetences} compétence{nbCompetences > 1 ? "s" : ""}
            </div>
          </div>
        </div>

        {/* ============ IDENTITÉ ============ */}
        <div className="px-6 pt-4">
          <h3
            id="profile-card-title"
            className="text-xl font-bold text-slate-900 tracking-tight break-words leading-tight"
          >
            {user.nom}
          </h3>

          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            {user.role && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-full px-2.5 py-0.5 capitalize shadow-sm">
                <ShieldCheck className="h-3 w-3" /> {user.role}
              </span>
            )}
            {user.service && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-700 bg-violet-50 border border-violet-200 rounded-full px-2.5 py-0.5">
                <Briefcase className="h-3 w-3" /> {user.service}
              </span>
            )}
            {user.niveau && (
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold border rounded-full px-2.5 py-0.5 ${
                  NIVEAU_STYLE[user.niveau] || ""
                }`}
              >
                <GraduationCap className="h-3 w-3" /> {user.niveau}
              </span>
            )}
          </div>
        </div>

        {/* ============ CONTACTS ============ */}
        <div className="px-6 pt-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Coordonnées
          </p>
          <div className="rounded-2xl border border-slate-200/70 divide-y divide-slate-100 overflow-hidden">
            <ContactRow
              icon={<Mail className="h-4 w-4" />}
              label="E-mail"
              value={user.email}
              action={
                user.email && (
                  <button
                    onClick={copyEmail}
                    title="Copier l'e-mail"
                    aria-label="Copier l'e-mail"
                    className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-full px-2 py-1 transition-colors inline-flex items-center gap-1"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3" /> Copié
                      </>
                    ) : (
                      "Copier"
                    )}
                  </button>
                )
              }
            />
            <ContactRow
              icon={<Phone className="h-4 w-4" />}
              label="Téléphone"
              value={user.telephone}
            />
            <ContactRow
              icon={<MapPin className="h-4 w-4" />}
              label="Ville"
              value={user.ville}
            />
          </div>
        </div>

        {/* ============ BIO ============ */}
        <div className="px-6 pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            À propos
          </p>
          <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/40 border border-slate-200/70 p-3.5">
            {user.bio ? (
              <p className="text-sm text-slate-700 whitespace-pre-line break-words leading-relaxed">
                {user.bio}
              </p>
            ) : (
              <p className="text-sm text-slate-400 italic">
                Aucune bio renseignée pour le moment.
              </p>
            )}
          </div>
        </div>

        {/* ============ FOOTER / ACTIONS ============ */}
        <div className="p-6 pt-5 space-y-2">
          <button
            onClick={download}
            disabled={downloading}
            className="w-full inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/70 active:scale-[0.97] rounded-full py-2.5 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
          >
            <Download className="h-4 w-4" />
            {downloading ? "Préparation..." : "Télécharger ma carte"}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onEdit}
              className="flex-1 inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:scale-[0.97] rounded-full py-2.5 shadow-md hover:shadow-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
            >
              <Pencil className="h-4 w-4" /> Modifier mes infos
            </button>
            <button
              onClick={onClose}
              className="px-5 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 active:scale-[0.97] rounded-full py-2.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
            >
              Fermer
            </button>
          </div>

          <p className="text-center text-[10px] text-slate-400 pt-1">
            ID : {String(user.id || "").slice(0, 8) || "—"} • Carte générée
            automatiquement
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Sous-composant ContactRow ---------- */
function ContactRow({ icon, label, value, action }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-white hover:bg-slate-50/60 transition-colors">
      <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] text-slate-400 leading-none">{label}</p>
        <p
          className={`text-sm font-medium truncate mt-1 ${
            value ? "text-slate-800" : "text-slate-300"
          }`}
          title={value || ""}
        >
          {value || "Non renseigné"}
        </p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

function HeroBadge({ icon, children, strong = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs backdrop-blur rounded-full px-3 py-1 ${
        strong ? "font-semibold bg-white/25" : "font-medium bg-white/10"
      }`}
    >
      {icon} {children}
    </span>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-slate-600 mb-1">{label}</span>
      {children}
    </label>
  );
}

function InfoItem({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/50 hover:bg-white hover:shadow-sm transition p-3">
      <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p
          className={`text-sm font-semibold truncate ${
            value ? "text-slate-800" : "text-slate-300"
          }`}
        >
          {value || "Non renseigné"}
        </p>
      </div>
    </div>
  );
}

function ActionBtn({ children, onClick, title, color }) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`w-9 h-9 rounded-full ${color} text-white flex items-center justify-center backdrop-blur transition-transform hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60`}
    >
      {children}
    </button>
  );
}

function StatCard({ icon, label, value, color }) {
  const colors = {
    emerald: { ring: "ring-emerald-100/60", grad: "from-emerald-500 to-teal-600" },
    blue: { ring: "ring-indigo-100/60", grad: "from-indigo-500 to-blue-600" },
    purple: { ring: "ring-violet-100/60", grad: "from-violet-500 to-purple-600" },
  }[color];

  return (
    <div className={`${CARD} p-5 flex items-center gap-4 ring-1 ${colors.ring}`}>
      <div
        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors.grad} text-white flex items-center justify-center shadow-md shrink-0`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 truncate">{label}</p>
        <p className="text-2xl font-bold text-slate-800 leading-tight tracking-tight">
          {value}
        </p>
      </div>
    </div>
  );
}

/** Anneau circulaire animé + nom + % */
function ProgressionCard({ nom, progression, delay = 0 }) {
  const [anim, setAnim] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAnim(true), delay + 50);
    return () => clearTimeout(t);
  }, [delay]);

  const r = 24;
  const c = 2 * Math.PI * r;
  const offset = anim ? c - (progression / 100) * c : c;

  return (
    <div className="flex items-center gap-4 p-3.5 rounded-2xl border border-slate-200/70 bg-white hover:shadow-md hover:border-indigo-200 transition-all duration-300">
      <div className="relative w-14 h-14 shrink-0">
        <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
          <circle cx="28" cy="28" r={r} fill="none" stroke="#e2e8f0" strokeWidth="5" />
          <circle
            cx="28"
            cy="28"
            r={r}
            fill="none"
            stroke="url(#gradProg)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(0.4,0,0.2,1)" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold text-slate-700">{progression}%</span>
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-800 truncate" title={nom}>
          {nom}
        </p>
        <div className="flex items-center gap-1 mt-1">
          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
          <span className="text-xs text-emerald-600 font-medium">Validée</span>
        </div>
      </div>
    </div>
  );
}