import React from 'react';
import { HrSidebar } from '../../components/RH/HrSidebar';
import { CertificateReview } from '../../components/RH/CertificateReview';

export const CertificationsPage: React.FC = () => {
 

  return (
    <div style={styles.layout}>
      <HrSidebar />

      <main style={styles.mainContent}>
        <div style={styles.container}>
          {/* En-tête */}
          <header style={styles.header}>
            <div style={styles.iconBox} aria-hidden="true">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="14" rx="2" />
                <path d="M7 8h10" />
                <path d="M7 12h6" />
                <path d="m8 18 2 3 2-2 2 2 2-3" />
              </svg>
            </div>

            <div>
              <p style={styles.breadcrumb}>Espace RH / Certifications</p>
              <h1 style={styles.title}>Gestion des Certifications</h1>
              <p style={styles.subtitle}>
                Examinez, validez ou refusez les certificats soumis par les apprenants.
              </p>
            </div>
          </header>

          {/* Contenu */}
          <section style={styles.card}>
            <CertificateReview />
          </section>
        </div>
      </main>
    </div>
  );
};

const styles = {
  layout: {
    display: 'flex',
    height: '100vh',
    backgroundColor: '#eef6ff',
    fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
  },
  mainContent: {
    flex: 1,
    padding: '32px',
    overflowY: 'auto' as const,
  },
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '24px',
  },
  iconBox: {
    width: '52px',
    height: '52px',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '14px',
    color: '#ffffff',
    background: 'linear-gradient(135deg, #2563eb, #22d3ee)',
    boxShadow: '0 8px 20px rgba(37, 99, 235, 0.25)',
  },
  breadcrumb: {
    margin: 0,
    fontSize: '12px',
    fontWeight: 500 as const,
    color: '#3b82f6',
  },
  title: {
    margin: '2px 0 0',
    fontSize: '26px',
    fontWeight: 700 as const,
    letterSpacing: '-0.02em',
    color: '#123b82',
  },
  subtitle: {
    margin: '4px 0 0',
    fontSize: '14px',
    color: '#64748b',
  },
  card: {
    padding: '24px',
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '20px',
    boxShadow: '0 10px 30px rgba(37, 99, 235, 0.08)',
  },
};