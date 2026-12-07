import React, { useEffect, useState } from 'react';
import { Modal } from '../feedback/Modal';
import { useConnectHub } from '../../context/ConnectHubContext';
import { Introduction, IntroductionStatus } from '../../types';

interface IntroductionFormModalProps {
  open: boolean;
  onClose: () => void;
  editingIntro?: Introduction | null;
}

const INTRO_STATUSES: IntroductionStatus[] = [
  'À préparer',
  'À proposer',
  'En attente de réponse',
  'Acceptée',
  'Rencontre organisée',
  'Réalisée',
  'Sans suite',
];

export const IntroductionFormModal: React.FC<IntroductionFormModalProps> = ({
  open,
  onClose,
  editingIntro,
}) => {
  const { state, saveIntroduction } = useConnectHub();

  const [title, setTitle] = useState('');
  const [requesterPartnerId, setRequesterPartnerId] = useState('');
  const [proposedPartnerId, setProposedPartnerId] = useState('');
  const [contactIds, setContactIds] = useState<string[]>([]);
  const [needDescription, setNeedDescription] = useState('');
  const [reason, setReason] = useState('');
  const [ownerId, setOwnerId] = useState(state.currentUserId);
  const [status, setStatus] = useState<IntroductionStatus>('À préparer');
  const [outcome, setOutcome] = useState('');
  const [nextActions, setNextActions] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingIntro) {
      setTitle(editingIntro.title);
      setRequesterPartnerId(editingIntro.requesterPartnerId);
      setProposedPartnerId(editingIntro.proposedPartnerId);
      setContactIds(editingIntro.contactIds);
      setNeedDescription(editingIntro.needDescription);
      setReason(editingIntro.reason);
      setOwnerId(editingIntro.ownerId);
      setStatus(editingIntro.status);
      setOutcome(editingIntro.outcome);
      setNextActions(editingIntro.nextActions);
    } else {
      setTitle('');
      setRequesterPartnerId(state.partners[0]?.id || '');
      setProposedPartnerId(state.partners[1]?.id || '');
      setContactIds([]);
      setNeedDescription('');
      setReason('');
      setOwnerId(state.currentUserId);
      setStatus('À préparer');
      setOutcome('');
      setNextActions('');
    }
    setError('');
  }, [editingIntro, open, state.currentUserId, state.partners]);

  const relevantContacts = state.contacts.filter(
    (c) =>
      !c.archived &&
      (c.partnerId === requesterPartnerId || c.partnerId === proposedPartnerId)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !requesterPartnerId || !proposedPartnerId) {
      setError('Veuillez renseigner le titre et les deux organisations concernées.');
      return;
    }
    if (requesterPartnerId === proposedPartnerId) {
      setError('Les deux organisations de la mise en relation doivent être distinctes.');
      return;
    }
    saveIntroduction({
      id: editingIntro?.id,
      title: title.trim(),
      requesterPartnerId,
      proposedPartnerId,
      contactIds,
      needDescription: needDescription.trim(),
      reason: reason.trim(),
      ownerId,
      status,
      outcome: outcome.trim(),
      nextActions: nextActions.trim(),
    });
    onClose();
  };

  const inputCls =
    'w-full px-3 py-1.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]';
  const labelCls = 'block text-xs font-medium text-[var(--text-secondary)] mb-1';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingIntro ? 'Modifier la mise en relation' : 'Nouvelle mise en relation'}
      subtitle="Connecter deux acteurs complémentaires de l’écosystème et suivre le résultat"
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium rounded-[6px] border border-[var(--border-strong)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
          >
            Annuler
          </button>
          <button
            type="submit"
            form="intro-form"
            className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)]"
          >
            {editingIntro ? 'Enregistrer' : 'Créer la mise en relation'}
          </button>
        </>
      }
    >
      <form id="intro-form" onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="p-2.5 rounded-[6px] bg-[var(--status-danger-bg)] text-[var(--status-danger)] text-xs">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelCls}>Titre de la mise en relation *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Entreprise X × Organisme de financement Y"
              className={inputCls}
              required
            />
          </div>

          <div>
            <label className={labelCls}>Organisation demandeuse *</label>
            <select
              value={requesterPartnerId}
              onChange={(e) => setRequesterPartnerId(e.target.value)}
              className={inputCls}
            >
              {state.partners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Organisation proposée *</label>
            <select
              value={proposedPartnerId}
              onChange={(e) => setProposedPartnerId(e.target.value)}
              className={inputCls}
            >
              {state.partners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Responsable du suivi</label>
            <select value={ownerId} onChange={(e) => setOwnerId(e.target.value)} className={inputCls}>
              {state.team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fullName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Statut</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as IntroductionStatus)}
              className={inputCls}
            >
              {INTRO_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Contacts impliqués</label>
            <div className="flex flex-wrap gap-1.5">
              {relevantContacts.map((c) => {
                const active = contactIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      setContactIds((prev) =>
                        prev.includes(c.id) ? prev.filter((x) => x !== c.id) : [...prev, c.id]
                      )
                    }
                    className={`px-2.5 py-1 text-xs rounded-[4px] border ${
                      active
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                        : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {c.fullName}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Description du besoin</label>
            <textarea
              rows={2}
              value={needDescription}
              onChange={(e) => setNeedDescription(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Motif de la mise en relation</label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Résultat observé</label>
            <input
              type="text"
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              placeholder="À renseigner par l’équipe après échange..."
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Prochaines actions</label>
            <input
              type="text"
              value={nextActions}
              onChange={(e) => setNextActions(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
