import { jsPDF } from "jspdf";

// Couleurs
const BG = [230, 238, 247], GOLD = [185, 138, 46], NAVY = [14, 31, 77];
const BLUE = [75, 127, 168], BOX = [211, 225, 239];

// Génère et télécharge le certificat d'une certification
// data : { nom, formation, duree, date, numero, responsable }
export async function genererCertificat(data, { save = true } = {}) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const W = 297, H = 210;
  const sx = W / 1920, sy = H / 1280;
  const X = (v) => v * sx, Y = (v) => v * sy;

  const text = (t, x, y, size, color, style = "normal", font = "helvetica") => {
    doc.setFont(font, style);
    doc.setFontSize(size * sx * 2.835); // px -> pt
    doc.setTextColor(...color);
    doc.text(String(t), X(x), Y(y), { align: "center" });
  };
  const line = (x1, y1, x2, y2) => doc.line(X(x1), Y(y1), X(x2), Y(y2));

  // Fond + cadre double
  doc.setFillColor(...BG); doc.rect(0, 0, W, H, "F");
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.7); doc.rect(X(62), Y(62), X(1858) - X(62), Y(1218) - Y(62));
  doc.setLineWidth(0.2); doc.rect(X(80), Y(80), X(1840) - X(80), Y(1200) - Y(80));

  // Ornements de coin
  [[80, 80, 1, 1], [1840, 80, -1, 1], [80, 1200, 1, -1], [1840, 1200, -1, -1]]
    .forEach(([cx, cy, dx, dy]) => {
      for (let k = 0; k < 5; k++) line(cx, cy, cx + dx * (30 + k * 20), cy + dy * 100);
    });

  // En-tête
  text("CERTIFICAT DE FORMATION", 962, 185, 66, GOLD, "bold", "times");
  text("DÉLIVRÉ PAR  TALENTLEARN", 962, 247, 26, BLUE, "bold");
  text("Plateforme de Formation Professionnelle", 962, 280, 26, BLUE);
  line(640, 321, 1285, 321);

  // Logo entreprise (emplacement)
  doc.setDrawColor(...BLUE); doc.setLineWidth(0.3);
  doc.roundedRect(X(135), Y(143), X(372) - X(135), Y(327) - Y(143), 2, 2);
  text("LOGO", 254, 253, 26, BLUE); text("ENTREPRISE", 254, 286, 26, BLUE);

  // Corps
  doc.setDrawColor(...GOLD); doc.setLineWidth(0.2);
  text("Ce certificat atteste que", 962, 395, 32, BLUE);
  line(487, 428, 1440, 428); line(487, 547, 1440, 547);
  text(data.nom.toUpperCase(), 962, 520, 80, NAVY, "normal", "times");
  text("a suivi et validé avec succès la formation :", 962, 598, 32, BLUE);
  line(588, 630, 1333, 630); line(588, 704, 1333, 704);
  text(data.formation.toUpperCase(), 962, 685, 42, NAVY, "bold");
  text("Parcours de formation professionnelle —", 962, 753, 27, BLUE);
  text("Compétences validées conformément au référentiel TalentLearn", 962, 788, 27, BLUE);

  // Deux encadrés
  [[480, 900, "DATE DE DÉLIVRANCE", data.date],
   [1020, 1440, "N° DE CERTIFICAT", data.numero]].forEach(([x1, x2, lab, val]) => {
    doc.setFillColor(...BOX); doc.setDrawColor(...GOLD);
    doc.roundedRect(X(x1), Y(838), X(x2) - X(x1), Y(967) - Y(838), 2, 2, "FD");
    text(lab, (x1 + x2) / 2, 885, 26, GOLD, "bold");
    text(val, (x1 + x2) / 2, 934, 40, NAVY, "bold");
  });

  // Signatures
  [[300, 705, "Signature du Responsable Formation", data.responsable.toUpperCase()],
   [1243, 1612, "Signature du Participant", data.nom.toUpperCase()]].forEach(([x1, x2, lab, nm]) => {
    text(lab, (x1 + x2) / 2, 1058, 26, NAVY);
    line(x1, 1078, x2, 1078);
    text(nm, (x1 + x2) / 2, 1114, 19, BLUE);
  });

  // Filet + pied de page
  line(705, 1158, 1230, 1158);
  text("Délivré conformément aux standards de formation TalentLearn  •  Paris, France", 962, 1255, 22, NAVY);

  if (save) doc.save(`certificat_${data.numero}.pdf`);
  return doc;
}