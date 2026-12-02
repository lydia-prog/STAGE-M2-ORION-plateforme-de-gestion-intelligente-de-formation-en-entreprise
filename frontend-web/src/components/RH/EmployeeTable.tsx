import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Users,
  GraduationCap,
  Award,
  CheckCircle2,
  Clock,
  UserX,
  Loader2,
  Mail,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

/* ---------- Types ---------- */

interface UserInfo {
  id: number;
  nom: string;
  email: string;
  role: string;
  photo?: string | null; // ex: "/uploads/avatars/12.jpg"
}

interface Inscription {
  user_id: number;
  statut: string;
}

interface Certification {
  user_id: number;
}

type Statut = 'Certifié' | 'En formation' | 'Inactif';

/* ---------- Config statuts ---------- */

const STATUS_CONFIG: Record<
  Statut,
  {
    icon: React.ElementType;
    className: string;
    dotColor: string;
  }
> = {
  'Certifié': {
    icon: CheckCircle2,
    className: 'bg-emerald-500 hover:bg-emerald-600 text-white border-transparent',
    dotColor: 'bg-emerald-500',
  },
  'En formation': {
    icon: Clock,
    className: 'bg-amber-100 text-amber-700 hover:bg-amber-200 border-transparent',
    dotColor: 'bg-amber-500',
  },
  'Inactif': {
    icon: UserX,
    className: 'bg-slate-100 text-slate-600 hover:bg-slate-200 border-transparent',
    dotColor: 'bg-slate-400',
  },
};

/* ---------- Palette avatars ---------- */

const AVATAR_COLORS = [
  'bg-gradient-to-br from-blue-500 to-indigo-600',
  'bg-gradient-to-br from-emerald-500 to-teal-600',
  'bg-gradient-to-br from-pink-500 to-rose-600',
  'bg-gradient-to-br from-amber-500 to-orange-600',
  'bg-gradient-to-br from-violet-500 to-purple-600',
  'bg-gradient-to-br from-cyan-500 to-blue-600',
];

/* ---------- Helpers ---------- */

function getInitials(nom: string) {
  return nom
    .split(' ')
    .map((p) => p.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function getAvatarColor(nom: string) {
  const hash = nom.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function buildPhotoUrl(photo?: string | null): string | undefined {
  if (!photo) return undefined;
  return photo.startsWith('http') ? photo : `${API_BASE}${photo}`;
}

/* ---------- Composant principal ---------- */

export const EmployeeTable: React.FC = () => {
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [inscriptions, setInscriptions] = useState<Inscription[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/admin/users/`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/inscriptions`).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE}/certifications`).then((res) => (res.ok ? res.json() : [])),
    ])
      .then(([usersData, inscriptionsData, certificationsData]) => {
        setUsers(
          usersData.filter(
            (u: UserInfo) => u.role === 'employé' || u.role === 'apprenant'
          )
        );
        setInscriptions(inscriptionsData);
        setCertifications(certificationsData);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  /* ---------- Calculs ---------- */

  const formationsEnCours = (user_id: number) =>
    inscriptions.filter((i) => i.user_id === user_id && i.statut === 'en_cours').length;

  const nombreCertifications = (user_id: number) =>
    certifications.filter((c) => c.user_id === user_id).length;

  const statutEmploye = (user_id: number): Statut => {
    if (nombreCertifications(user_id) > 0) return 'Certifié';
    if (formationsEnCours(user_id) > 0) return 'En formation';
    return 'Inactif';
  };

  const filteredUsers = useMemo(
    () =>
      users.filter(
        (u) =>
          u.nom.toLowerCase().includes(search.toLowerCase()) ||
          u.email.toLowerCase().includes(search.toLowerCase())
      ),
    [users, search]
  );

  const stats = useMemo(() => {
    let certifies = 0;
    let enFormation = 0;
    let inactifs = 0;
    users.forEach((u) => {
      const s = statutEmploye(u.id);
      if (s === 'Certifié') certifies++;
      else if (s === 'En formation') enFormation++;
      else inactifs++;
    });
    return { certifies, enFormation, inactifs, total: users.length };
  }, [users, inscriptions, certifications]);

  /* ---------- Rendu ---------- */

  return (
    <div className="w-full max-w-6xl mx-auto p-4 space-y-4">
      {/* En-tête */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Users className="h-6 w-6 text-indigo-600" />
          Collaborateurs
        </h1>
        <p className="text-sm text-muted-foreground">
          Suivi des formations et certifications de vos équipes.
        </p>
      </div>

      {/* Cartes de stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          label="Total"
          value={stats.total}
          icon={Users}
          color="text-indigo-600 bg-indigo-50"
        />
        <StatCard
          label="Certifiés"
          value={stats.certifies}
          icon={Award}
          color="text-emerald-600 bg-emerald-50"
        />
        <StatCard
          label="En formation"
          value={stats.enFormation}
          icon={GraduationCap}
          color="text-amber-600 bg-amber-50"
        />
        <StatCard
          label="Inactifs"
          value={stats.inactifs}
          icon={UserX}
          color="text-slate-600 bg-slate-100"
        />
      </div>

      {/* Table */}
      <Card className="overflow-hidden shadow-sm border-slate-200">
        <div className="flex items-center gap-3 px-4 py-3 border-b bg-gradient-to-r from-slate-50 to-white">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par nom ou email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 border-slate-200 focus-visible:ring-indigo-500 bg-white"
            />
          </div>
          <Badge
            variant="secondary"
            className="whitespace-nowrap bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
          >
            {filteredUsers.length} résultat{filteredUsers.length > 1 ? 's' : ''}
          </Badge>
        </div>

        <CardContent className="p-0">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
              <p className="text-sm">Chargement des collaborateurs...</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                  <TableHead className="font-semibold">Collaborateur</TableHead>
                  <TableHead className="font-semibold text-center">Formations</TableHead>
                  <TableHead className="font-semibold text-center">Certifications</TableHead>
                  <TableHead className="font-semibold">Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-16">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <Search className="h-8 w-8 opacity-40" />
                        <p className="text-sm font-medium">Aucun collaborateur trouvé</p>
                        <p className="text-xs">Essayez un autre mot-clé.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((emp) => {
                    const statut = statutEmploye(emp.id);
                    const config = STATUS_CONFIG[statut];
                    const Icon = config.icon;
                    const nbFormations = formationsEnCours(emp.id);
                    const nbCerts = nombreCertifications(emp.id);

                    return (
                      <TableRow
                        key={emp.id}
                        className="hover:bg-indigo-50/40 transition-colors"
                      >
                        {/* Collaborateur + photo */}
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="relative shrink-0">
                              <UserAvatar user={emp} />
                              <span
                                className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-white ${config.dotColor}`}
                                title={statut}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-slate-900 truncate">
                                {emp.nom}
                              </p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                                <Mail className="h-3 w-3 shrink-0" />
                                {emp.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>

                        {/* Formations */}
                        <TableCell className="text-center">
                          <CountBadge count={nbFormations} color="amber" />
                        </TableCell>

                        {/* Certifications */}
                        <TableCell className="text-center">
                          <CountBadge count={nbCerts} color="emerald" />
                        </TableCell>

                        {/* Statut */}
                        <TableCell>
                          <Badge
                            className={`gap-1.5 px-2.5 py-1 font-medium ${config.className}`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                            {statut}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

/* ---------- Sous-composants ---------- */

/**
 * Avatar utilisateur avec photo + fallback initiales
 * Gère les erreurs de chargement d'image
 */
const UserAvatar: React.FC<{ user: UserInfo }> = ({ user }) => {
  const [imgError, setImgError] = useState(false);
  const photoUrl = buildPhotoUrl(user.photo);
  const showPhoto = !!photoUrl && !imgError;

  return (
    <Avatar className="h-10 w-10 ring-2 ring-white shadow-sm">
      {showPhoto && (
        <AvatarImage
          src={photoUrl}
          alt={user.nom}
          className="object-cover"
          onError={() => setImgError(true)}
        />
      )}
      <AvatarFallback
        className={`${getAvatarColor(user.nom)} text-white font-semibold text-xs`}
      >
        {getInitials(user.nom)}
      </AvatarFallback>
    </Avatar>
  );
};

const StatCard: React.FC<{
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
}> = ({ label, value, icon: Icon, color }) => (
  <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
    <CardContent className="p-4 flex items-center gap-3">
      <div className={`p-2.5 rounded-lg ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-2xl font-bold leading-none">{value}</p>
        <p className="text-xs text-muted-foreground mt-1">{label}</p>
      </div>
    </CardContent>
  </Card>
);

const CountBadge: React.FC<{ count: number; color: 'amber' | 'emerald' }> = ({
  count,
  color,
}) => {
  const styles =
    count === 0
      ? 'bg-slate-100 text-slate-400 border-slate-200'
      : color === 'amber'
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';

  return (
    <Badge
      variant="outline"
      className={`font-semibold min-w-[2.5rem] justify-center ${styles}`}
    >
      {count}
    </Badge>
  );
};