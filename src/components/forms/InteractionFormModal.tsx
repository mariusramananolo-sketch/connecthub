import React, { useEffect, useState } from 'react';
import { Modal } from '../feedback/Modal';
import { useConnectHub } from '../../context/ConnectHubContext';
import { Interaction, InteractionType } from '../../types';
import { todayISO } from '../../utils/format';

interface InteractionFormModalProps {
  open: boolean;
  onClose: () => void;
  editingInteraction?: Interaction | null;
  defaultPartnerId?: string;
}

export const InteractionFormModal: React.FC<InteractionFormModalProps> = ({
  open,
  onClose,
  editingInteraction,
  defaultPartnerId,
}) => {
  const { state, saveInteraction } = useConnectHub();

  const [title, setTitle] = useState('');
  const [type, setType] = useState<InteractionType>('Réunion');
  const [date, setDate] = useState(todayISO());
  const [partnerId, setPartnerId] = useState('');
  const [contactIds, setContactIds] = useState<string[]>([]);
  const [ownerId, setOwnerId] = useState(state.currentUserId);
  const [subject, setSubject] = useState('');
  const [summary, setSummary] = useState('');
  const [decisions, setDecisions] = useState('');
  const [followUpActions, setFollowUpActions] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingInteraction) {
      setTitle(editingInteraction.title);
      setType(editingInteraction.type);
      setDate(editingInteraction.date);
      setPartnerId(editingInteraction.partnerId);
      setContactIds(editingInteraction.contactIds);
      setOwnerId(editingInteraction.ownerId);
      setSubject(editingInteraction.subject);
      setSummary(editingInteraction.summary);
      setDecisions(editingInteraction.decisions);
      setFollowUpActions(editingInteraction.followUpActions);
      setFollowUpDate(editingInteraction.followUpDate || '');
    } else {
      setTitle('');
      setType('Réunion');
      setDate(todayISO());
      setPartnerId(defaultPartnerId || state.partners[0]?.id || '');
      setContactIds([]);
      setOwnerId(state.currentUserId);
      setSubject('');
      setSummary('');
      setDecisions('');
      setFollowUpActions('');
      setFollowUpDate('');
    }
    setError('');
  }, [defaultPartnerId, editingInteraction, open, state.currentUserId, state.partners]);

  const partnerContacts = state.contacts.filter((c) => c.partnerId === partnerId && !c.archived);

  const toggleContact = (id: string) => {
    setContactIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !partnerId || !subject.trim()) {
      setError('Veuillez saisir le titre, le partenaire concerné et le sujet.');
      return;
    }
    saveInteraction({
      id: editingInteraction?.id,
      title: title.trim(),
      type,
      date,
      partnerId,
      contactIds,
      ownerId,
      subject: subject.trim(),
      summary: summary.trim(),
      decisions: decisions.trim(),
      followUpActions: followUpActions.trim(),
      followUpDate: followUpDate || undefined,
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
      title={editingInteraction ? 'Modifier l’interaction' : 'Enregistrer une interaction'}
      subtitle="Journalisation manuelle d’une réunion, d’un appel, d’un email ou d’une visite"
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
            form="interaction-form"
            className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)]"
          >
            {editingInteraction ? 'Enregistrer' : 'Ajouter à l’historique'}
          </button>
        </>
      }
    >
      <form id="interaction-form" onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="p-2.5 rounded-[6px] bg-[var(--status-danger-bg)] text-[var(--status-danger)] text-xs">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelCls}>Titre de l’interaction *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Comité de suivi semestriel..."
              className={inputCls}
              required
            />
          </div>

          <div>
            <label className={labelCls}>Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as InteractionType)}
              className={inputCls}
            >
              {state.settings.interactionTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputCls}
              required
            />
          </div>

          <div>
            <label className={labelCls}>Partenaire *</label>
            <select
              value={partnerId}
              onChange={(e) => {
                setPartnerId(e.target.value);
                setContactIds([]);
              }}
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
            <label className={labelCls}>Responsable interne</label>
            <select value={ownerId} onChange={(e) => setOwnerId(e.target.value)} className={inputCls}>
              {state.team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fullName}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Contacts associés</label>
            {partnerContacts.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                Aucun contact rattaché à ce partenaire pour le moment.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {partnerContacts.map((c) => {
                  const selected = contactIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleContact(c.id)}
                      className={`px-2.5 py-1 text-xs rounded-[4px] border transition-colors ${
                        selected
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                          : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {c.fullName}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Sujet principal *</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className={inputCls}
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Résumé des échanges</label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Décisions prises</label>
            <textarea
              rows={2}
              value={decisions}
              onChange={(e) => setDecisions(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Actions à suivre</label>
            <textarea
              rows={2}
              value={followUpActions}
              onChange={(e) => setFollowUpActions(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Date de suivi éventuelle</label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
