import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  PauseCircle,
  Archive,
  CircleDashed,
  XCircle,
} from 'lucide-react';

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'accent';

function resolveTone(status: string): Tone {
  const s = status.toLowerCase();
  if (
    s === 'actif' ||
    s === 'validée' ||
    s === 'réalisée' ||
    s === 'terminé' ||
    s === 'terminée' ||
    s === 'acceptée'
  ) {
    return 'success';
  }
  if (
    s === 'en cours' ||
    s === 'planifiée' ||
    s === 'en discussion' ||
    s === 'en négociation' ||
    s === 'rencontre organisée' ||
    s === 'stratégique'
  ) {
    return 'info';
  }
  if (
    s === 'en prospection' ||
    s === 'à étudier' ||
    s === 'en attente' ||
    s === 'en attente de réponse' ||
    s === 'en préparation' ||
    s === 'en pause' ||
    s === 'suspendue' ||
    s === 'moyenne' ||
    s === 'à proposer' ||
    s === 'à préparer'
  ) {
    return 'warning';
  }
  if (s === 'refusée' || s === 'annulé' || s === 'annulée' || s === 'haute' || s === 'sans suite') {
    return 'danger';
  }
  if (s === 'identifiée' || s === 'à faire') {
    return 'accent';
  }
  return 'neutral';
}

const toneClasses: Record<Tone, string> = {
  success:
    'text-[var(--status-success)] bg-[var(--status-success-bg)] border-[var(--status-success)]/25',
  warning:
    'text-[var(--status-warning)] bg-[var(--status-warning-bg)] border-[var(--status-warning)]/30',
  danger:
    'text-[var(--status-danger)] bg-[var(--status-danger-bg)] border-[var(--status-danger)]/25',
  info:
    'text-[var(--status-info)] bg-[var(--status-info-bg)] border-[var(--status-info)]/25',
  accent:
    'text-[var(--accent)] bg-[var(--accent-soft)] border-[var(--accent)]/25',
  neutral:
    'text-[var(--text-muted)] bg-[var(--bg-muted)] border-[var(--border-subtle)]',
};

function ToneIcon({ tone, status }: { tone: Tone; status: string }) {
  const s = status.toLowerCase();
  const cls = 'w-3.5 h-3.5 shrink-0';
  if (s === 'archivé' || s === 'archivée' || s === 'clôturée') return <Archive className={cls} />;
  if (s === 'en pause' || s === 'suspendue') return <PauseCircle className={cls} />;
  if (tone === 'success') return <CheckCircle2 className={cls} />;
  if (tone === 'danger') return <XCircle className={cls} />;
  if (tone === 'warning') return <Clock className={cls} />;
  if (tone === 'info') return <CircleDashed className={cls} />;
  return <AlertCircle className={cls} />;
}

export const StatusTag: React.FC<{ label: string; tone?: Tone; showIcon?: boolean }> = ({
  label,
  tone,
  showIcon = true,
}) => {
  const resolved = tone ?? resolveTone(label);
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-[4px] border whitespace-nowrap shrink-0 ${toneClasses[resolved]}`}
    >
      {showIcon && <ToneIcon tone={resolved} status={label} />}
      <span>{label}</span>
    </span>
  );
};
