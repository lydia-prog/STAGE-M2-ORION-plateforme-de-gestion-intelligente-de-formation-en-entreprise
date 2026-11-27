import { useNavigate } from "react-router-dom";
import { Users } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface CourseCardProps {
  id: number;
  title: string;
  category: string;
  duration: string;
  placesRestantes: number;
  statutInscription?: string | null;
  onEnroll?: () => void;
  enrolling?: boolean;
}

const STATUT_LABELS: Record<string, { label: string; variant: "default" | "secondary" | "destructive" }> = {
  en_attente: { label: "En attente de validation RH", variant: "secondary" },
  en_cours: { label: "Inscrit", variant: "default" },
  refusee: { label: "Demande refusée", variant: "destructive" },
};

export default function CourseCard({
  id,
  title,
  category,
  duration,
  placesRestantes,
  statutInscription = null,
  onEnroll,
  enrolling = false,
}: CourseCardProps) {
  const navigate = useNavigate();

  const complet = placesRestantes <= 0;
  const statutInfo = statutInscription ? STATUT_LABELS[statutInscription] : null;

  return (
    <Card className="flex flex-col justify-between hover:shadow-md transition">
      <CardContent className="pt-6">
        <Badge variant="outline" className="mb-3">{category}</Badge>
        <h3 className="text-lg font-bold text-slate-800">{title}</h3>
        <p className="text-sm text-muted-foreground mt-1">Durée estimée : {duration}</p>
        {!statutInfo && (
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground mt-2">
            <Users className="h-3.5 w-3.5" />
            {complet ? (
              <span className="text-destructive font-medium">Complet</span>
            ) : (
              `${placesRestantes} place${placesRestantes > 1 ? "s" : ""} restante${placesRestantes > 1 ? "s" : ""}`
            )}
          </p>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-2">
        <Button variant="outline" className="w-full" onClick={() => navigate(`/course/${id}`)}>
          Voir les détails
        </Button>

        {statutInfo ? (
          <Badge variant={statutInfo.variant} className="w-full justify-center py-2">
            {statutInfo.label}
          </Badge>
        ) : (
          <Button className="w-full" onClick={onEnroll} disabled={enrolling || !onEnroll || complet}>
            {complet ? "Complet" : enrolling ? "Inscription..." : "S'inscrire"}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}