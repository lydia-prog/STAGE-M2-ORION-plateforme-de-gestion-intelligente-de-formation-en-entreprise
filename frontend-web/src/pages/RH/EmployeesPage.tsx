import React from 'react';
import { HrSidebar } from '../../components/RH/HrSidebar';
import { EmployeeTable } from '../../components/RH/EmployeeTable';

export const EmployeesPage: React.FC = () => {


  return (
    <div style={styles.layout}>
     <HrSidebar />
      <main style={styles.mainContent}>
        <header style={styles.header}>
          <h1 style={styles.title}>Gestion des Collaborateurs</h1>
        </header>
        <EmployeeTable />
      </main>
    </div>
  );
};

const styles = {
  layout: { display: 'flex', height: '100vh', backgroundColor: '#f8fafc', fontFamily: 'sans-serif' },
  mainContent: { flex: 1, padding: '32px', overflowY: 'auto' as const },
  header: { marginBottom: '24px' },
  title: { fontSize: '24px', fontWeight: 'bold' as const, color: '#0f172a', margin: 0 }
};