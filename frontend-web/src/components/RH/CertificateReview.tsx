import React, { useState, useEffect } from 'react';
import { Award } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

interface Certification {
  id: number;
  user_id: number;
  intitule: string;
  date_obtention: string | null;
  date_expiration: string | null;
}

interface UserInfo {
  id: number;
  nom: string;
}

export const CertificateReview: React.FC = () => {
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/certifications`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/admin/users/`).then((res) => (res.ok ? res.json() : [])),
    ]).then(([certificationsData, usersData]) => {
      setCertifications(certificationsData);
      setUsers(usersData);
      setLoading(false);
    }).catch((err) => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const getNomUtilisateur = (user_id: number) => {
    const u = users.find((u) => u.id === user_id);
    return u ? u.nom : `Utilisateur #${user_id}`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Certifications délivrées</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          <p className="text-sm text-muted-foreground">Chargement...</p>
        ) : certifications.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune certification délivrée pour le moment.</p>
        ) : (
          certifications.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-3 rounded-lg border bg-muted/40">
              <div className="flex items-center gap-3">
                <Award className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">{getNomUtilisateur(item.user_id)}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.intitule}
                    {item.date_obtention && ` — obtenue le ${new Date(item.date_obtention).toLocaleDateString()}`}
                    {item.date_expiration && ` · expire le ${new Date(item.date_expiration).toLocaleDateString()}`}
                  </p>
                </div>
              </div>
              <Badge>Délivrée</Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};