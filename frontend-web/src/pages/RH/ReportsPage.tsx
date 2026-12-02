import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { HrSidebar } from '../../components/RH/HrSidebar';
import { ComplianceChart } from '../../components/RH/ComplianceChart';

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

interface StatFormation {
  id_formation: number;
  titre: string;
  inscrits: number;
  en_attente: number;
  evaluations_passees: number;
  reussites: number;
  taux_reussite: number;
}

interface Statistiques {
  total_apprenants: number;
  total_formations: number;
  formations_actives: number;
  inscriptions: { en_attente: number; en_cours: number; refusees: number };
  evaluations: { total: number; passages: number; reussites: number; taux_reussite: number };
  certifications: number;
  par_formation: StatFormation[];
}

export const ReportsPage: React.FC = () => {

  const [stats, setStats] = useState<Statistiques | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/statistiques`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => {
        setStats(null);
        setLoading(false);
      });
  }, []);

  // Export PDF du rapport (modèle simple et sobre)
  const handleExportPDF = () => {
    if (!stats) return;

    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();   // 210
    const H = doc.internal.pageSize.getHeight();  // 297
    const marge = 20;

    // ---------- Titre ----------
    doc.setTextColor(0);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('RAPPORT DE FORMATION', W / 2, 26, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text('SmartTrain - Gestion intelligente de formation', W / 2, 34, { align: 'center' });

    doc.setFontSize(10);
    doc.setTextColor(90);
    doc.text(`Établi le ${new Date().toLocaleDateString('fr-FR')}`, W / 2, 41, { align: 'center' });

    doc.setDrawColor(0);
    doc.setLineWidth(0.5);
    doc.line(marge, 46, W - marge, 46);

    // ---------- 1. Indicateurs généraux ----------
    doc.setTextColor(0);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('1. Indicateurs généraux', marge, 57);

    const tableStyle = {
      theme: 'grid' as const,
      margin: { left: marge, right: marge },
      styles: { fontSize: 10, cellPadding: 3, textColor: 0, lineColor: [150, 150, 150] as [number, number, number], lineWidth: 0.2 },
      headStyles: { fillColor: [235, 235, 235] as [number, number, number], textColor: 0, fontStyle: 'bold' as const },
    };

    autoTable(doc, {
      ...tableStyle,
      startY: 61,
      head: [['Indicateur', 'Valeur']],
      body: [
        ['Nombre d\'apprenants', stats.total_apprenants],
        ['Formations (actives / total)', `${stats.formations_actives} / ${stats.total_formations}`],
        ['Inscriptions en cours', stats.inscriptions.en_cours],
        ['Inscriptions en attente', stats.inscriptions.en_attente],
        ['Inscriptions refusées', stats.inscriptions.refusees],
        ['Évaluations passées', stats.evaluations.passages],
        ['Évaluations réussies', stats.evaluations.reussites],
        ['Taux de réussite', stats.evaluations.passages > 0 ? `${stats.evaluations.taux_reussite} %` : '-'],
        ['Certifications délivrées', stats.certifications],
      ],
      columnStyles: { 0: { cellWidth: 110 }, 1: { halign: 'center' } },
      didParseCell: (data) => {
        if (data.section === 'head' && data.column.index === 1) data.cell.styles.halign = 'center';
      },
    });

    // ---------- 2. Détail par formation ----------
    let y = (doc as any).lastAutoTable.finalY + 14;
    if (y > H - 80) {
      doc.addPage();
      y = 26;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('2. Détail par formation', marge, y);

    autoTable(doc, {
      ...tableStyle,
      startY: y + 4,
      head: [['Formation', 'Inscrits', 'En attente', 'Évaluations', 'Réussites', 'Taux']],
      body: stats.par_formation.map((f) => [
        f.titre,
        f.inscrits,
        f.en_attente,
        f.evaluations_passees,
        f.reussites,
        f.evaluations_passees > 0 ? `${f.taux_reussite} %` : '-',
      ]),
      columnStyles: {
        1: { halign: 'center' },
        2: { halign: 'center' },
        3: { halign: 'center' },
        4: { halign: 'center' },
        5: { halign: 'center' },
      },
      didParseCell: (data) => {
        if (data.section === 'head' && data.column.index > 0) data.cell.styles.halign = 'center';
      },
    });

    // ---------- 3. Conclusion ----------
    y = (doc as any).lastAutoTable.finalY + 14;
    if (y > H - 70) {
      doc.addPage();
      y = 26;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('3. Conclusion', marge, y);

    const conclusion =
      stats.evaluations.passages > 0
        ? `Sur ${stats.evaluations.passages} évaluation(s) passée(s), ${stats.evaluations.reussites} ont été réussies, soit un taux de réussite de ${stats.evaluations.taux_reussite} %. ${stats.certifications} certification(s) ont été délivrée(s) et ${stats.inscriptions.en_cours} inscription(s) sont actuellement en cours.`
        : `Aucune évaluation n'a encore été passée. ${stats.inscriptions.en_cours} inscription(s) sont actuellement en cours.`;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(doc.splitTextToSize(conclusion, W - 2 * marge), marge, y + 7);

    // ---------- Signature ----------
    const ySignature = Math.min(y + 40, H - 35);
    doc.setFontSize(10);
    doc.text('Le responsable formation', W - marge, ySignature, { align: 'right' });
    doc.setLineWidth(0.3);
    doc.line(W - marge - 55, ySignature + 16, W - marge, ySignature + 16);

    // ---------- Numéro de page ----------
    const nbPages = doc.getNumberOfPages();
    for (let i = 1; i <= nbPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(120);
      doc.text(`Page ${i} / ${nbPages}`, W / 2, H - 10, { align: 'center' });
    }

    doc.save(`rapport_formation_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const couleurTaux = (taux: number, passages: number) => {
    if (passages === 0) return { backgroundColor: '#f1f5f9', color: '#64748b' };
    if (taux >= 70) return { backgroundColor: '#d1fae5', color: '#047857' };
    if (taux >= 40) return { backgroundColor: '#fef3c7', color: '#b45309' };
    return { backgroundColor: '#fee2e2', color: '#b91c1c' };
  };

  const resume = stats
    ? [
        { label: 'Apprenants', value: stats.total_apprenants },
        { label: 'Formations actives', value: `${stats.formations_actives}/${stats.total_formations}` },
        { label: 'Inscriptions en cours', value: stats.inscriptions.en_cours },
        { label: 'Évaluations passées', value: stats.evaluations.passages },
        { label: 'Taux de réussite', value: stats.evaluations.passages > 0 ? `${stats.evaluations.taux_reussite}%` : '—' },
        { label: 'Certifications', value: stats.certifications },
      ]
    : [];

  return (
    <div style={styles.layout}>
      <HrSidebar />
      <main style={styles.mainContent}>
        <header style={styles.header}>
          <h1 style={styles.title}>Rapports & Conformité</h1>
          <button
            type="button"
            title="Exporter le rapport en PDF"
            aria-label="Exporter le rapport en PDF"
            onClick={handleExportPDF}
            disabled={!stats}
            style={{ ...styles.exportBtn, opacity: stats ? 1 : 0.5, cursor: stats ? 'pointer' : 'not-allowed' }}
          >
            <Download size={18} />
          </button>
        </header>

        {loading ? (
          <p style={styles.muted}>Chargement du rapport...</p>
        ) : !stats ? (
          <p style={{ ...styles.muted, color: '#dc2626' }}>Impossible de charger les statistiques.</p>
        ) : (
          <>
            {/* Résumé */}
            <div style={styles.summaryGrid}>
              {resume.map((r) => (
                <div key={r.label} style={styles.summaryCard}>
                  <p style={styles.summaryValue}>{r.value}</p>
                  <p style={styles.summaryLabel}>{r.label}</p>
                </div>
              ))}
            </div>

            {/* Tableau par formation */}
            <section style={styles.card}>
              <h2 style={styles.cardTitle}>Récapitulatif par formation</h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={{ ...styles.th, textAlign: 'left' }}>Formation</th>
                      <th style={styles.th}>Inscrits</th>
                      <th style={styles.th}>En attente</th>
                      <th style={styles.th}>Évaluations passées</th>
                      <th style={styles.th}>Réussites</th>
                      <th style={styles.th}>Taux</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.par_formation.map((f) => (
                      <tr key={f.id_formation} style={styles.tr}>
                        <td style={{ ...styles.td, textAlign: 'left', fontWeight: 600, color: '#0f172a' }}>{f.titre}</td>
                        <td style={styles.td}>{f.inscrits}</td>
                        <td style={styles.td}>{f.en_attente}</td>
                        <td style={styles.td}>{f.evaluations_passees}</td>
                        <td style={styles.td}>{f.reussites}</td>
                        <td style={styles.td}>
                          <span style={{ ...styles.badge, ...couleurTaux(f.taux_reussite, f.evaluations_passees) }}>
                            {f.evaluations_passees > 0 ? `${f.taux_reussite}%` : '—'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <ComplianceChart />
      </main>
    </div>
  );
};

const styles = {
  layout: { display: 'flex', height: '100vh', backgroundColor: '#f8fafc', fontFamily: 'sans-serif' },
  mainContent: { flex: 1, padding: '32px', overflowY: 'auto' as const },
  header: { marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: '24px', fontWeight: 'bold' as const, color: '#0f172a', margin: 0 },
  exportBtn: {
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#334155',
  },
  muted: { fontSize: '14px', color: '#64748b' },
  summaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '24px' },
  summaryCard: { backgroundColor: '#ffffff', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 1px 2px rgba(0,0,0,0.06)' },
  summaryValue: { fontSize: '26px', fontWeight: 'bold' as const, color: '#0f172a', margin: 0 },
  summaryLabel: { fontSize: '12px', color: '#64748b', margin: '4px 0 0' },
  card: { backgroundColor: '#ffffff', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 2px rgba(0,0,0,0.06)', marginBottom: '24px' },
  cardTitle: { fontSize: '16px', fontWeight: 600, color: '#0f172a', margin: '0 0 16px' },
  table: { width: '100%', borderCollapse: 'collapse' as const, fontSize: '14px' },
  th: { padding: '8px 12px', fontSize: '11px', textTransform: 'uppercase' as const, letterSpacing: '0.05em', color: '#64748b', textAlign: 'center' as const, borderBottom: '1px solid #e2e8f0' },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '12px', textAlign: 'center' as const, color: '#334155' },
  badge: { display: 'inline-block', borderRadius: '999px', padding: '4px 10px', fontSize: '12px', fontWeight: 600 },
};