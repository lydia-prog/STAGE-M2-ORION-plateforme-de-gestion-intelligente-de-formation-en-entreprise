import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import NotificationBell from '../notifications/NotificationBell';

interface User {
  nom?: string;
  email?: string;
  role?: string;
}

export const Navbar: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Erreur de parsing de l'utilisateur", e);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const getInitials = (name?: string) => {
    if (!name) return "RH";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <header className="h-[70px] bg-gradient-to-r from-rose-100 via-fuchsia-100 to-indigo-200 border-b border-slate-200 flex items-center justify-end px-6 w-full">
      <div className="flex items-center gap-5">
        <NotificationBell role="rh" />

        <div className="flex items-center gap-2.5">
          <Avatar className="bg-gradient-to-br from-rose-400 to-fuchsia-500">
            <AvatarFallback className="bg-transparent text-white font-semibold">
              {getInitials(user?.nom)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-800">{user?.nom || "Responsable RH"}</span>
            <Badge variant="secondary" className="w-fit text-[10px] px-1.5 py-0 h-4 bg-rose-50 text-rose-600 hover:bg-rose-50">
              RH
            </Badge>
          </div>
        </div>

        <Button variant="outline" size="sm" onClick={handleLogout} className="text-destructive border-destructive/20 hover:bg-destructive/10 hover:text-destructive">
          <LogOut className="h-3.5 w-3.5 mr-1.5" />
          Déconnexion
        </Button>
      </div>
    </header>
  );
};