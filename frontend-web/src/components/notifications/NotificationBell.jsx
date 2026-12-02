import { useState, useEffect, useRef } from "react";
import { Bell, Check } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function NotificationBell({ role, userId }) {
  const [notifications, setNotifications] = useState([]);
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const buildQuery = () => {
    const params = new URLSearchParams();
    if (role) params.set("role", role);
    if (userId) params.set("user_id", String(userId));
    return params.toString();
  };

  const loadNotifications = () => {
    fetch(`${API_BASE}/notifications?${buildQuery()}`)
      .then((r) => r.json())
      .then(setNotifications)
      .catch(() => {});
  };

  const loadCount = () => {
    fetch(`${API_BASE}/notifications/non-lues/count?${buildQuery()}`)
      .then((r) => r.json())
      .then((data) => setCount(data.count))
      .catch(() => {});
  };

  useEffect(() => {
    loadNotifications();
    loadCount();
    const interval = setInterval(loadCount, 15000);
    return () => clearInterval(interval);
  }, [role, userId]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOpen = () => {
    if (!open) loadNotifications();
    setOpen(!open);
  };

  const marquerLue = async (id) => {
    await fetch(`${API_BASE}/notifications/${id}/lire`, { method: "PUT" });
    loadNotifications();
    loadCount();
  };

  const marquerTout = async () => {
    await fetch(`${API_BASE}/notifications/lire-tout?${buildQuery()}`, { method: "PUT" });
    loadNotifications();
    loadCount();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggleOpen}
        className="relative p-2 rounded-full hover:bg-slate-100 transition"
      >
        <Bell size={20} className="text-slate-600" />
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-200 z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800 text-sm">Notifications</h3>
            {count > 0 && (
              <button
                onClick={marquerTout}
                className="text-xs text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
              >
                <Check size={12} /> Tout marquer comme lu
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">
                Aucune notification
              </p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id_notification}
                  onClick={() => !n.lu && marquerLue(n.id_notification)}
                  className={`px-4 py-3 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition ${
                    !n.lu ? "bg-emerald-50/50" : ""
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {!n.lu && (
                      <span className="mt-1.5 w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm text-slate-700">{n.message}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {new Date(n.date_creation).toLocaleString("fr-FR")}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}