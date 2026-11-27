import React, { useEffect, useState } from 'react';
import {
  X,
  GraduationCap,
  Building2,
  User as UserIcon,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (data: { formation: string; cible: string }) => Promise<void> | void;
}

const FORMATIONS = [
  'Sécurité RGPD',
  'Leadership Agile',
  'React Native Avancé',
  'Cybersécurité essentiels',
  'Management d’équipe',
];

export const TrainingAssignModal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [formation, setFormation] = useState(FORMATIONS[0]);
  const [cible, setCible] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* ----- Reset à chaque ouverture ----- */
  useEffect(() => {
    if (isOpen) {
      setFormation(FORMATIONS[0]);
      setCible('');
      setError(null);
      setSubmitting(false);
    }
  }, [isOpen]);

  /* ----- Échap + blocage scroll ----- */
  useEffect(() => {
    if (!isOpen) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    document.addEventListener('keydown', handleKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  /* ----- Soumission avec notifications ----- */
  const handleSubmit = async () => {
    if (!cible.trim()) {
      setError('Veuillez indiquer une cible (département ou salarié).');
      toast.warning('Champ manquant', {
        description: 'Veuillez préciser une cible avant de confirmer.',
      });
      return;
    }

    setError(null);
    setSubmitting(true);

    const toastId = toast.loading('Attribution en cours…', {
      description: `« ${formation} » → ${cible.trim()}`,
    });

    try {
      await onSubmit?.({ formation, cible: cible.trim() });

      toast.success('Formation attribuée !', {
        id: toastId,
        description: `« ${formation} » a bien été assignée à ${cible.trim()}.`,
        duration: 4000,
        icon: <CheckCircle2 className="h-5 w-5 text-emerald-500" />,
      });

      onClose();
    } catch (e) {
      console.error(e);

      toast.error('Échec de l’attribution', {
        id: toastId,
        description: 'Une erreur est survenue. Veuillez réessayer.',
        duration: 5000,
        icon: <AlertCircle className="h-5 w-5 text-red-500" />,
        action: {
          label: 'Réessayer',
          onClick: () => handleSubmit(),
        },
      });

      setError('Impossible d’attribuer la formation. Réessayez.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !submitting) onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="training-modal-title"
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-4
                 bg-slate-900/50 backdrop-blur-sm
                 animate-in fade-in duration-200"
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl
                   ring-1 ring-slate-200 overflow-hidden
                   animate-in zoom-in-95 slide-in-from-bottom-2 duration-200"
      >
        {/* Header */}
        <div className="relative px-6 py-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/15 backdrop-blur">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="training-modal-title"
                className="text-base font-semibold leading-tight"
              >
                Attribuer une formation
              </h3>
              <p className="text-xs text-white/80 mt-0.5">
                Assignez un module à un département ou un salarié.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={submitting}
            aria-label="Fermer"
            className="absolute top-4 right-4 p-1.5 rounded-lg
                       text-white/80 hover:text-white hover:bg-white/15
                       transition-colors disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Formation */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
              <GraduationCap className="h-3.5 w-3.5 text-indigo-500" />
              Formation
            </label>
            <select
              value={formation}
              onChange={(e) => setFormation(e.target.value)}
              disabled={submitting}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white
                         text-sm text-slate-900
                         focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500
                         disabled:opacity-60 transition-shadow"
            >
              {FORMATIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          {/* Cible */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
              <Building2 className="h-3.5 w-3.5 text-indigo-500" />
              Cible
              <span className="text-slate-400 font-normal">
                (département ou salarié)
              </span>
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                type="text"
                value={cible}
                onChange={(e) => {
                  setCible(e.target.value);
                  if (error) setError(null);
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                placeholder="Ex : Département IT, Amine Benali…"
                disabled={submitting}
                className={`pl-9 h-10 border-slate-200 focus-visible:ring-indigo-500 ${
                  error ? 'border-red-400 focus-visible:ring-red-400' : ''
                }`}
              />
            </div>
            {error && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <X className="h-3 w-3" /> {error}
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            disabled={submitting}
            className="px-4 h-10 rounded-lg text-sm font-medium
                       text-slate-700 bg-white border border-slate-200
                       hover:bg-slate-50 hover:border-slate-300
                       disabled:opacity-50 transition-colors"
          >
            Annuler
          </button>

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-4 h-10 rounded-lg text-sm font-medium text-white
                       inline-flex items-center gap-2 min-w-[130px] justify-center
                       bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98]
                       disabled:opacity-70 transition-all shadow-sm"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Envoi…
              </>
            ) : (
              'Confirmer'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};