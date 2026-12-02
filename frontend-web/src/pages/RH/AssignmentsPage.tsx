import React, { useState, useEffect } from 'react';
import { Plus, Check, X } from 'lucide-react';
import { HrSidebar } from '../../components/RH/HrSidebar';
import { TrainingAssignModal } from '../../components/RH/TrainingAssignModal';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

interface Inscription {
  id_inscription: number;
  user_id: number;
  id_formation: number;
  statut: string;
  disponibilite: string | null;
  date_debut_souhaitee: string | null;
  motivation: string | null;
}

interface UserInfo {
  id: number;
  nom: string;
}

interface FormationInfo {
  id_formation: number;
  titre: string;
}

export const AssignmentsPage: React.FC = () => {

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [inscriptions, setInscriptions] = useState<Inscription[]>([]);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [formations, setFormations] = useState<FormationInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const loadDemandes = () => {
    Promise.all([
      fetch(`${API_BASE}/inscriptions`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/admin/users/`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/formations`).then((res) => (res.ok ? res.json() : [])),
    ]).then(([inscriptionsData, usersData, formationsData]) => {
      setInscriptions(inscriptionsData);
      setUsers(usersData);
      setFormations(formationsData);
      setLoading(false);
    }).catch((err) => {
      console.error(err);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadDemandes();
  }, []);

  const getNomUtilisateur = (user_id: number) => {
    const u = users.find((u) => u.id === user_id);
    return u ? u.nom : `Utilisateur #${user_id}`;
  };

  const getTitreFormation = (id_formation: number) => {
    const f = formations.find((f) => f.id_formation === id_formation);
    return f ? f.titre : `Formation #${id_formation}`;
  };

  const traiterDemande = async (id_inscription: number, action: 'valider' | 'refuser') => {
    setProcessingId(id_inscription);
    try {
      const res = await fetch(`${API_BASE}/inscriptions/${id_inscription}/${action}`, {
        method: "PUT",
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.detail || "Erreur lors du traitement de la demande.");
        return;
      }
      loadDemandes();
    } catch (err) {
      console.error(err);
      alert("Erreur réseau.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="flex h-screen bg-background">
     <HrSidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Attribution des Formations</h1>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4 mr-1" />
            Nouvelle Attribution
          </Button>
        </header>

        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              Gérez ici les plans de formation assignés par équipe ou par collaborateur.
            </p>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Demandes d'inscription</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <p className="text-sm text-muted-foreground">Chargement...</p>
            ) : inscriptions.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune demande pour le moment.</p>
            ) : (
              inscriptions.map((insc) => (
                <div key={insc.id_inscription} className="flex items-center justify-between p-3 rounded-lg border bg-muted/40">
                  <div>
                    <p className="text-sm font-medium">
                      {getNomUtilisateur(insc.user_id)} — {getTitreFormation(insc.id_formation)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Disponibilité : {insc.disponibilite || "—"}
                      {insc.date_debut_souhaitee && ` · Début souhaité : ${new Date(insc.date_debut_souhaitee).toLocaleDateString()}`}
                    </p>
                    {insc.motivation && (
                      <p className="text-xs text-muted-foreground italic mt-0.5">"{insc.motivation}"</p>
                    )}
                  </div>
                  {insc.statut === 'en_attente' ? (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => traiterDemande(insc.id_inscription, 'valider')}
                        disabled={processingId === insc.id_inscription}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Valider
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => traiterDemande(insc.id_inscription, 'refuser')}
                        disabled={processingId === insc.id_inscription}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Refuser
                      </Button>
                    </div>
                  ) : (
                    <Badge variant={insc.statut === 'en_cours' ? 'default' : 'destructive'}>
                      {insc.statut === 'en_cours' ? 'Validée' : 'Refusée'}
                    </Badge>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <TrainingAssignModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      </main>
    </div>
  );
};