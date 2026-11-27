
import { Outlet } from 'react-router-dom';
import { Navbar } from '../../components/RH/Navbar';

export default function HrLayout() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, padding: '24px', boxSizing: 'border-box' }}>
        <Outlet />
      </main>
    </div>
  );
}