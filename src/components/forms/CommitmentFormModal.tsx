import React, { useEffect, useState } from 'react';
import { Modal } from '../feedback/Modal';
import { useConnectHub } from '../../context/ConnectHubContext';
import { Commitment, CommitmentStatus, PriorityLevel } from '../../types';

interface CommitmentFormModalProps {
  open: boolean;
  onClose: () => void;
  editingCommitment?: Commitment | null;
  defaultPartnerId?: string;
  defaultCollaborationId?: string;
}

const COM_STATUSES: CommitmentStatus[] = ['À faire', 'En cours', 'En attente', 'Terminé', 'Annulé'];

export const CommitmentFormModal: React.FC<CommitmentFormModalProps> = ({
  open,
  onClose,
  editingCommitment,
  defaultPartnerId,
  defaultCollaborationId,
}) => {
  const { state, saveCommitment } = useConnectHub();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [partnerId, setPartnerId] = useState('');
  const [collaborationId, setCollaborationId] = useState('');
  const [interactionId, setInteractionId] = useState('');
  const [ownerId, setOwnerId] = useState(state.currentUserId);
  const [dueDate, setDueDate] = useState('2026-12-18');
  const [priority, setPriority] = useState<PriorityLevel>('Moyenne');
  const [status, setStatus] = useState<CommitmentStatus>('À faire');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingCommitment) {
      setTitle(editingCommitment.title);
      setDescription(editingCommitment.description);
      setPartnerId(editingCommitment.partnerId);
      setCollaborationId(editingCommitment.collaborationId || '');
      setInteractionId(editingCommitment.interactionId || '');
      setOwnerId(editingCommitment.ownerId);
      setDueDate(editingCommitment.dueDate);
      setPriority(editingCommitment.priority);
      setStatus(editingCommitment.status);
    } else {
      setTitle('');
      setDescription('');
      setPartnerId(defaultPartnerId || state.partners[0]?.id || '');
      setCollaborationId(defaultCollaborationId || '');
      setInteractionId('');
      setOwnerId(state.currentUserId);
      setDueDate('2026-12-18');
      setPriority('Moyenne');
      setStatus('À faire');
    }
    setError('');
  }, [defaultCollaborationId, defaultPartnerId, editingCommitment, open, state.currentUserId, state.partners]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !partnerId) {
      setError('Veuillez saisir l’intitulé et sélectionner un partenaire.');
      return;
    }
    saveCommitment({
      id: editingCommitment?.id,
      title: title.trim(),
      description: description.trim(),
      partnerId,
      collaborationId: collaborationId || undefined,
      interactionId: interactionId || undefined,
      meetingId: editingCommitment?.meetingId,
      ownerId,
      dueDate,
      priority,
      status,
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
      title={editingCommitment ? 'Modifier l’engagement' : 'Nouvel engagement'}
      subtitle="Action de suivi reliée aux partenaires, interactions et collaborations"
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
            form="commitment-form"
            className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)]"
          >
            {editingCommitment ? 'Enregistrer' : 'Créer l’engagement'}
          </button>
        </>
      }
    >
      <form id="commitment-form" onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="p-2.5 rounded-[6px] bg-[var(--status-danger-bg)] text-[var(--status-danger)] text-xs">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelCls}>Intitulé de l’action *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputCls}
              required
            />
          </div>

          <div>
            <label className={labelCls}>Partenaire concerné *</label>
            <select
              value={partnerId}
              onChange={(e) => setPartnerId(e.target.value)}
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
            <label className={labelCls}>Responsable</label>
            <select value={ownerId} onChange={(e) => setOwnerId(e.target.value)} className={inputCls}>
              {state.team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fullName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Collaboration associée</label>
            <select
              value={collaborationId}
              onChange={(e) => setCollaborationId(e.target.value)}
              className={inputCls}
            >
              <option value="">Aucune</option>
              {state.collaborations.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Interaction source</label>
            <select
              value={interactionId}
              onChange={(e) => setInteractionId(e.target.value)}
              className={inputCls}
            >
              <option value="">Aucune</option>
              {state.interactions
                .filter((i) => !partnerId || i.partnerId === partnerId)
                .map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.title}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Date limite</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Priorité</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as PriorityLevel)}
              className={inputCls}
            >
              <option value="Haute">Haute</option>
              <option value="Moyenne">Moyenne</option>
              <option value="Basse">Basse</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Statut</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as CommitmentStatus)}
              className={inputCls}
            >
              {COM_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Description détaillée</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
