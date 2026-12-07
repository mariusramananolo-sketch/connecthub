import React, { useEffect, useState } from 'react';
import { Modal } from '../feedback/Modal';
import { useConnectHub } from '../../context/ConnectHubContext';
import { Collaboration, CollaborationStatus } from '../../types';
import { generateId, todayISO } from '../../utils/format';

interface CollaborationFormModalProps {
  open: boolean;
  onClose: () => void;
  editingCol?: Collaboration | null;
  defaultPartnerId?: string;
}

const COL_STATUSES: CollaborationStatus[] = [
  'En préparation',
  'En cours',
  'Suspendue',
  'Terminée',
  'Archivée',
];

export const CollaborationFormModal: React.FC<CollaborationFormModalProps> = ({
  open,
  onClose,
  editingCol,
  defaultPartnerId,
}) => {
  const { state, saveCollaboration } = useConnectHub();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [partnerIds, setPartnerIds] = useState<string[]>([]);
  const [contactIds, setContactIds] = useState<string[]>([]);
  const [startDate, setStartDate] = useState(todayISO());
  const [endDate, setEndDate] = useState('2027-12-31');
  const [objectivesText, setObjectivesText] = useState('');
  const [domain, setDomain] = useState('');
  const [ownerId, setOwnerId] = useState(state.currentUserId);
  const [status, setStatus] = useState<CollaborationStatus>('En préparation');
  const [results, setResults] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingCol) {
      setName(editingCol.name);
      setDescription(editingCol.description);
      setPartnerIds(editingCol.partnerIds);
      setContactIds(editingCol.contactIds);
      setStartDate(editingCol.startDate);
      setEndDate(editingCol.endDate);
      setObjectivesText(editingCol.objectives.join('\n'));
      setDomain(editingCol.domain);
      setOwnerId(editingCol.ownerId);
      setStatus(editingCol.status);
      setResults(editingCol.results);
    } else {
      setName('');
      setDescription('');
      setPartnerIds(defaultPartnerId ? [defaultPartnerId] : []);
      setContactIds([]);
      setStartDate(todayISO());
      setEndDate('2027-12-31');
      setObjectivesText('');
      setDomain(state.settings.collaborationDomains[0] || 'Appui institutionnel & Territoires');
      setOwnerId(state.currentUserId);
      setStatus('En préparation');
      setResults('');
    }
    setError('');
  }, [defaultPartnerId, editingCol, open, state.currentUserId, state.settings.collaborationDomains]);

  const togglePartner = (id: string) => {
    setPartnerIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || partnerIds.length === 0) {
      setError('Veuillez renseigner le nom et sélectionner au moins un partenaire.');
      return;
    }
    saveCollaboration({
      id: editingCol?.id,
      name: name.trim(),
      description: description.trim(),
      partnerIds,
      contactIds,
      startDate,
      endDate,
      objectives: objectivesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      domain: domain.trim(),
      ownerId,
      status,
      opportunityId: editingCol?.opportunityId,
      milestones: editingCol?.milestones ?? [
        {
          id: generateId('ms'),
          title: 'Lancement et signature des engagements',
          dueDate: startDate,
          completed: false,
          ownerId,
        },
      ],
      results: results.trim(),
    });
    onClose();
  };

  const inputCls =
    'w-full px-3 py-1.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]';
  const labelCls = 'block text-xs font-medium text-[var(--text-secondary)] mb-1';

  const availableContacts = state.contacts.filter(
    (c) => !c.archived && c.partnerId && partnerIds.includes(c.partnerId)
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingCol ? 'Modifier la collaboration' : 'Nouvelle collaboration'}
      subtitle="Suivi opérationnel d’un partenariat ou programme multi-acteurs"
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
            form="collab-form"
            className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)]"
          >
            {editingCol ? 'Enregistrer' : 'Créer la collaboration'}
          </button>
        </>
      }
    >
      <form id="collab-form" onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="p-2.5 rounded-[6px] bg-[var(--status-danger-bg)] text-[var(--status-danger)] text-xs">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelCls}>Nom de la collaboration *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputCls}
              required
            />
          </div>

          <div>
            <label className={labelCls}>Domaine</label>
            <select value={domain} onChange={(e) => setDomain(e.target.value)} className={inputCls}>
              {state.settings.collaborationDomains.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Statut</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as CollaborationStatus)}
              className={inputCls}
            >
              {COL_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Date de début</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Date de fin prévue</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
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
            <label className={labelCls}>Partenaires impliqués * (multi-sélection)</label>
            <div className="max-h-32 overflow-y-auto p-2 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex flex-wrap gap-1.5">
              {state.partners
                .filter((p) => p.status !== 'Archivé')
                .map((p) => {
                  const selected = partnerIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePartner(p.id)}
                      className={`px-2 py-1 text-[11px] rounded-[4px] border ${
                        selected
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {p.initials} — {p.name}
                    </button>
                  );
                })}
            </div>
          </div>

          {availableContacts.length > 0 && (
            <div className="sm:col-span-2">
              <label className={labelCls}>Contacts responsables associés</label>
              <div className="flex flex-wrap gap-1.5">
                {availableContacts.map((c) => {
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
                      className={`px-2 py-1 text-[11px] rounded-[4px] border ${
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
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Objectifs (un par ligne)</label>
            <textarea
              rows={3}
              value={objectivesText}
              onChange={(e) => setObjectivesText(e.target.value)}
              placeholder="Objectif 1&#10;Objectif 2"
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Résultats & avancées</label>
            <textarea
              rows={2}
              value={results}
              onChange={(e) => setResults(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
