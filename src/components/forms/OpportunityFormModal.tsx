import React, { useEffect, useState } from 'react';
import { Modal } from '../feedback/Modal';
import { useConnectHub } from '../../context/ConnectHubContext';
import {
  Opportunity,
  OpportunityCategory,
  OpportunityStatus,
  PriorityLevel,
} from '../../types';

interface OpportunityFormModalProps {
  open: boolean;
  onClose: () => void;
  editingOpportunity?: Opportunity | null;
  defaultPartnerId?: string;
}

const OPP_STATUSES: OpportunityStatus[] = [
  'Identifiée',
  'À étudier',
  'En discussion',
  'En négociation',
  'Validée',
  'Refusée',
  'Clôturée',
];

export const OpportunityFormModal: React.FC<OpportunityFormModalProps> = ({
  open,
  onClose,
  editingOpportunity,
  defaultPartnerId,
}) => {
  const { state, saveOpportunity } = useConnectHub();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [partnerId, setPartnerId] = useState('');
  const [contactIds, setContactIds] = useState<string[]>([]);
  const [category, setCategory] = useState<OpportunityCategory>('Proposition de partenariat');
  const [ownerId, setOwnerId] = useState<string>('');
  const [dueDate, setDueDate] = useState('2027-01-31');
  const [priority, setPriority] = useState<PriorityLevel>('Moyenne');
  const [estimatedValueMGA, setEstimatedValueMGA] = useState('');
  const [status, setStatus] = useState<OpportunityStatus>('Identifiée');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingOpportunity) {
      setTitle(editingOpportunity.title);
      setDescription(editingOpportunity.description);
      setPartnerId(editingOpportunity.partnerId);
      setContactIds(editingOpportunity.contactIds);
      setCategory(editingOpportunity.category);
      setOwnerId(editingOpportunity.ownerId || '');
      setDueDate(editingOpportunity.dueDate);
      setPriority(editingOpportunity.priority);
      setEstimatedValueMGA(
        editingOpportunity.estimatedValueMGA ? String(editingOpportunity.estimatedValueMGA) : ''
      );
      setStatus(editingOpportunity.status);
    } else {
      setTitle('');
      setDescription('');
      setPartnerId(defaultPartnerId || state.partners[0]?.id || '');
      setContactIds([]);
      setCategory('Proposition de partenariat');
      setOwnerId(state.currentUserId);
      setDueDate('2027-01-31');
      setPriority('Moyenne');
      setEstimatedValueMGA('');
      setStatus('Identifiée');
    }
    setError('');
  }, [defaultPartnerId, editingOpportunity, open, state.currentUserId, state.partners]);

  const partnerContacts = state.contacts.filter((c) => c.partnerId === partnerId && !c.archived);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !partnerId) {
      setError('Veuillez saisir l’intitulé et sélectionner un partenaire.');
      return;
    }
    const parsedVal = estimatedValueMGA.trim() ? Number(estimatedValueMGA) : undefined;
    saveOpportunity({
      id: editingOpportunity?.id,
      title: title.trim(),
      description: description.trim(),
      partnerId,
      contactIds,
      category,
      ownerId: ownerId || undefined,
      dueDate,
      priority,
      estimatedValueMGA: parsedVal && !Number.isNaN(parsedVal) ? parsedVal : undefined,
      status,
      convertedCollaborationId: editingOpportunity?.convertedCollaborationId,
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
      title={editingOpportunity ? 'Modifier l’opportunité' : 'Nouvelle opportunité'}
      subtitle="Suivi d’une proposition de partenariat, financement ou projet potentiel"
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
            form="opportunity-form"
            className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)]"
          >
            {editingOpportunity ? 'Enregistrer' : 'Créer l’opportunité'}
          </button>
        </>
      }
    >
      <form id="opportunity-form" onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="p-2.5 rounded-[6px] bg-[var(--status-danger-bg)] text-[var(--status-danger)] text-xs">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelCls}>Intitulé *</label>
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
            <label className={labelCls}>Catégorie</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as OpportunityCategory)}
              className={inputCls}
            >
              {state.settings.opportunityCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Responsable interne</label>
            <select value={ownerId} onChange={(e) => setOwnerId(e.target.value)} className={inputCls}>
              <option value="">Non affecté</option>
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
              onChange={(e) => setStatus(e.target.value as OpportunityStatus)}
              className={inputCls}
            >
              {OPP_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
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

          <div>
            <label className={labelCls}>Date d’échéance</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Valeur estimée facultative (MGA)</label>
            <input
              type="number"
              min="0"
              step="100000"
              value={estimatedValueMGA}
              onChange={(e) => setEstimatedValueMGA(e.target.value)}
              placeholder="Ex. 120000000"
              className={inputCls}
            />
          </div>

          {partnerContacts.length > 0 && (
            <div className="sm:col-span-2">
              <label className={labelCls}>Contacts associés</label>
              <div className="flex flex-wrap gap-2">
                {partnerContacts.map((c) => {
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
          )}

          <div className="sm:col-span-2">
            <label className={labelCls}>Description</label>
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
