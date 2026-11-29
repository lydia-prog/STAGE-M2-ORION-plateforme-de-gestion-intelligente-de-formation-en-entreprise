import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Target,
  Award,
  BarChart3,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
export const HrSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard, path: '/hr' },
    { id: 'employees', label: 'Collaborateurs', icon: Users, path: '/hr/employees' },
    { id: 'assignments', label: 'Attributions', icon: ClipboardList, path: '/hr/assignments' },
    { id: 'evaluations', label: 'Évaluations', icon: Target, path: '/hr/evaluations' },
    { id: 'certifications', label: 'Certifications', icon: Award, path: '/hr/certifications' },
    { id: 'reports', label: 'Rapports & Conformité', icon: BarChart3, path: '/hr/reports' },
  ];

  return (
    <aside
      className={`${collapsed ? 'w-16' : 'w-64'} bg-gradient-to-b from-rose-100 via-fuchsia-100 to-indigo-200 border-r border-slate-200 flex flex-col h-screen transition-all duration-200`}
    >
      <div className="px-4 py-6 border-b border-white/40 flex items-center justify-between">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-400 to-fuchsia-500 flex items-center justify-center shrink-0">
          <LayoutDashboard className="h-4 w-4 text-white" />
        </div>
        {!collapsed && (
          <button
            onClick={() => setCollapsed(true)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-white/50 transition-colors"
            title="Réduire"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      {collapsed && (
        <button
          onClick={() => setCollapsed(false)}
          className="mx-auto mt-2 w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-white/50 transition-colors"
          title="Agrandir"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}

      <nav className="p-4 flex flex-col gap-1">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-left transition-colors ${
                collapsed ? 'justify-center px-0' : ''
              } ${
                isActive
                  ? 'bg-white/70 text-rose-600'
                  : 'text-slate-600 hover:bg-white/40 hover:text-slate-800'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>
    </aside>
  );
};