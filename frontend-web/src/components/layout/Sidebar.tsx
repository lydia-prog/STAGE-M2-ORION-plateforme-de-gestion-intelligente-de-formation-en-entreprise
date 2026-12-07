import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  Award,
  UserCircle,
  Mail,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const navItems = [
  { to: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { to: "/catalog", label: "Catalogue", icon: BookOpen },
  { to: "/demandes-inscription", label: "Demandes d'inscription", icon: ClipboardList },
  { to: "/evaluations", label: "Mes Évaluations", icon: ClipboardCheck },
  { to: "/certifications", label: "Mes Certifications", icon: Award },
  { to: "/boite-mail", label: "Boîte mail", icon: Mail },
  { to: "/profile", label: "Mon Profil & Compétences", icon: UserCircle },
];

export default function Sidebar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;
  const [nonLus, setNonLus] = useState(0);

  // Nombre d'e-mails non lus (mis à jour toutes les 30 s et à chaque lecture)
  useEffect(() => {
    let storedUser: any = null;
    try {
      storedUser = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      storedUser = null;
    }
    if (!storedUser) return;

    const charger = () => {
      fetch(`${API_BASE}/users/${storedUser.id}/emails/non-lus/count`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) setNonLus(data.count);
        })
        .catch(() => {});
    };

    charger();
    const timer = setInterval(charger, 30000);
    window.addEventListener("emails-maj", charger);

    return () => {
      clearInterval(timer);
      window.removeEventListener("emails-maj", charger);
    };
  }, [location.pathname]);

  return (
    <aside className="w-64 bg-gradient-to-b from-white to-slate-50 text-slate-600 min-h-[calc(100vh-4rem)] flex flex-col justify-between border-r border-slate-200">
      <div>
        <div className="px-5 py-6 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center font-bold text-white text-sm shadow-sm shadow-emerald-500/30">
              S
            </div>
            <span className="font-semibold text-slate-900 tracking-tight">
              SmartTrain
            </span>
          </div>
        </div>

        <nav className="px-3 py-6 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-emerald-50 text-emerald-700 shadow-sm"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-emerald-500" />
                )}
                <Icon
                  size={18}
                  className={`transition-colors ${
                    active ? "text-emerald-600" : "text-slate-400 group-hover:text-emerald-500"
                  }`}
                />
                <span>{label}</span>
                {to === "/boite-mail" && nonLus > 0 && (
                  <span className="ml-auto min-w-[20px] h-5 px-1.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {nonLus}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="px-5 py-4 border-t border-slate-100">
        <p className="text-[11px] text-slate-400 text-center tracking-wide">
          SmartTrain v1.0
        </p>
      </div>
    </aside>
  );
}