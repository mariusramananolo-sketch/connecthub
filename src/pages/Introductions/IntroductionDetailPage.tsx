import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Edit3 } from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { IntroductionFormModal } from '../../components/forms/IntroductionFormModal';
import { IntroductionStatus } from '../../types';
import { formatDateFR } from '../../utils/format';

const INTRO_STATUSES: IntroductionStatus[] = [
  'À préparer',
  'À proposer',
  'En attente de réponse',
  'Acceptée',
  'Rencontre organisée',
  'Réalisée',
  'Sans suite',
];

export const IntroductionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, updateIntroductionStep } = useConnectHub();

  const intro = state.introductions.find((i) => i.id === id);

  const [editOpen, setEditOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState<IntroductionStatus>(
    intro?.status ?? 'En attente de réponse'
  );
  const [stepNote, setStepNote] = useState('');
  const [outcomeDraft, setOutcomeDraft] = useState(intro?.outcome ?? '');
  const [nextActionsDraft, setNextActionsDraft] = useState(intro?.nextActions ?? '');

  useEffect(() => {
    if (!intro) return;
    setNextStatus(intro.status);
    setOutcomeDraft(intro.outcome);
    setNextActionsDraft(intro.nextActions);
  }, [intro?.id, intro?.status, intro?.outcome, intro?.nextActions]);

  if (!intro) {
    return (
      <AppLayout>
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-8 text-center space-y-3">
          <p className="text-sm font-medium">Dossier de mise en relation introuvable.</p>
          <button
            type="button"
            onClick={() => navigate('/mises-en-relation')}
            className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)]"
          >
            Retour aux mises en relation
          </button>
        </div>
      </AppLayout>
    );
  }

  const requester = state.partners.find((p) => p.id === intro.requesterPartnerId);
  const proposed = state.partners.find((p) => p.id === intro.proposedPartnerId);
  const owner = state.team.find((m) => m.id === intro.ownerId);
  const contacts = state.contacts.filter((c) => intro.contactIds.includes(c.id));
  const relatedMeetings = state.meetings.filter(
    (m) =>
      m.partnerIds.includes(intro.requesterPartnerId) &&
      m.partnerIds.includes(intro.proposedPartnerId)
  );

  const handleUpdateStep = (e: React.FormEvent) => {
    e.preventDefault();
    updateIntroductionStep(
      intro.id,
      nextStatus,
      stepNote.trim(),
      outcomeDraft.trim(),
      nextActionsDraft.trim()
    );
    setStepNote('');
  };

  return (
    <AppLayout>
      <div className="space-y-4">
        <Link
          to="/mises-en-relation"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour aux mises en relation</span>
        </Link>

        {/* Header */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-5 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-lg font-semibold text-[var(--text-primary)]">{intro.title}</h1>
              <StatusTag label={intro.status} />
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Créée le {formatDateFR(intro.createdAt)} · Responsable : {owner?.fullName}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[var(--border-strong)] text-xs font-medium hover:bg-[var(--bg-muted)]"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Modifier le dossier</span>
          </button>
        </div>

        {/* Actors Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-4 space-y-2">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
              Organisation demandeuse
            </div>
            {requester && (
              <>
                <Link
                  to={`/partenaires/${requester.id}`}
                  className="text-sm font-semibold text-[var(--accent)] hover:underline block"
                >
                  {requester.name}
                </Link>
                <div className="text-xs text-[var(--text-muted)]">
                  {requester.category} · {requester.location}
                </div>
              </>
            )}
            <div className="pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
              <strong className="font-medium text-[var(--text-primary)]">Besoin exprimé : </strong>
              {intro.needDescription}
            </div>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-4 space-y-2">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
              Organisation proposée
            </div>
            {proposed && (
              <>
                <Link
                  to={`/partenaires/${proposed.id}`}
                  className="text-sm font-semibold text-[var(--accent)] hover:underline block"
                >
                  {proposed.name}
                </Link>
                <div className="text-xs text-[var(--text-muted)]">
                  {proposed.category} · {proposed.location}
                </div>
              </>
            )}
            <div className="pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
              <strong className="font-medium text-[var(--text-primary)]">
                Motif de mise en relation :{' '}
              </strong>
              {intro.reason}
            </div>
          </div>
        </div>

        {/* Timeline + Record Outcome */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-5 space-y-4">
            <h2 className="text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wider">
              Timeline de suivi du processus
            </h2>
            <div className="space-y-3">
              {intro.timeline.map((step, idx) => {
                const author = state.team.find((m) => m.id === step.authorId);
                return (
                  <div
                    key={step.id}
                    className="flex items-start gap-3 pb-3 border-b border-[var(--border-subtle)] last:border-b-0 last:pb-0"
                  >
                    <div className="w-6 h-6 rounded-[4px] bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center text-[11px] font-semibold shrink-0 tabular-nums">
                      {idx + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <StatusTag label={step.status} />
                        <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                          {formatDateFR(step.date)} · {author?.fullName}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">{step.note}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Contacts & Related Meetings */}
            <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <h3 className="font-semibold text-[var(--text-primary)] mb-1.5">
                  Contacts impliqués ({contacts.length})
                </h3>
                {contacts.length === 0 ? (
                  <p className="text-[var(--text-muted)]">Aucun contact sélectionné.</p>
                ) : (
                  <ul className="space-y-1">
                    {contacts.map((c) => (
                      <li key={c.id}>
                        <Link to={`/contacts/${c.id}`} className="text-[var(--accent)] hover:underline">
                          {c.fullName}
                        </Link>{' '}
                        <span className="text-[var(--text-muted)]">({c.role})</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <h3 className="font-semibold text-[var(--text-primary)] mb-1.5">
                  Rendez-vous communs ({relatedMeetings.length})
                </h3>
                {relatedMeetings.length === 0 ? (
                  <p className="text-[var(--text-muted)]">Aucune rencontre commune planifiée.</p>
                ) : (
                  <ul className="space-y-1">
                    {relatedMeetings.map((m) => (
                      <li key={m.id} className="text-[var(--text-secondary)]">
                        {formatDateFR(m.date)} · {m.title}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Update Step & Outcome Form */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-5 space-y-3">
            <h2 className="text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wider">
              Enregistrer une évolution / résultat
            </h2>
            <p className="text-[11px] text-[var(--text-muted)]">
              Le résultat d’une mise en relation doit être consigné explicitement après retour des acteurs.
            </p>
            <form onSubmit={handleUpdateStep} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Nouveau statut
                </label>
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as IntroductionStatus)}
                  className="w-full px-3 py-1.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                >
                  {INTRO_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Note d’étape
                </label>
                <input
                  type="text"
                  value={stepNote}
                  onChange={(e) => setStepNote(e.target.value)}
                  placeholder="Ex. Retour positif confirmé par téléphone..."
                  className="w-full px-3 py-1.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                />
              </div>
              <div>
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Résultat constaté
                </label>
                <textarea
                  rows={3}
                  value={outcomeDraft}
                  onChange={(e) => setOutcomeDraft(e.target.value)}
                  placeholder="Ex. 6 dossiers financés, convention en cours..."
                  className="w-full px-3 py-1.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                />
              </div>
              <div>
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Prochaines actions
                </label>
                <input
                  type="text"
                  value={nextActionsDraft}
                  onChange={(e) => setNextActionsDraft(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] font-medium"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Enregistrer le suivi</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      <IntroductionFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        editingIntro={intro}
      />
    </AppLayout>
  );
};
