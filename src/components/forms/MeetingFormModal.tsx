import React, { useEffect, useState } from 'react';
import { Modal } from '../feedback/Modal';
import { useConnectHub } from '../../context/ConnectHubContext';
import { Meeting, MeetingStatus, MeetingType } from '../../types';

interface MeetingFormModalProps {
  open: boolean;
  onClose: () => void;
  editingMeeting?: Meeting | null;
  defaultType?: MeetingType;
  defaultDate?: string;
}

const MEETING_TYPES: MeetingType[] = [
  'Réunion institutionnelle',
  'Rendez-vous professionnel',
  'Rencontre de partenariat',
  'Atelier',
  'Événement de réseautage',
  'Conférence',
  'Visite',
];

export const MeetingFormModal: React.FC<MeetingFormModalProps> = ({
  open,
  onClose,
  editingMeeting,
  defaultType,
  defaultDate,
}) => {
  const { state, saveMeeting } = useConnectHub();

  const [title, setTitle] = useState('');
  const [type, setType] = useState<MeetingType>('Réunion institutionnelle');
  const [date, setDate] = useState('2026-12-11');
  const [time, setTime] = useState('10:00');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [location, setLocation] = useState('');
  const [partnerIds, setPartnerIds] = useState<string[]>([]);
  const [participantIds, setParticipantIds] = useState<string[]>([]);
  const [ownerId, setOwnerId] = useState(state.currentUserId);
  const [objectives, setObjectives] = useState('');
  const [agenda, setAgenda] = useState('');
  const [notes, setNotes] = useState('');
  const [minutes, setMinutes] = useState('');
  const [status, setStatus] = useState<MeetingStatus>('Planifiée');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingMeeting) {
      setTitle(editingMeeting.title);
      setType(editingMeeting.type);
      setDate(editingMeeting.date);
      setTime(editingMeeting.time);
      setDurationMinutes(editingMeeting.durationMinutes);
      setLocation(editingMeeting.location);
      setPartnerIds(editingMeeting.partnerIds);
      setParticipantIds(editingMeeting.participantIds);
      setOwnerId(editingMeeting.ownerId);
      setObjectives(editingMeeting.objectives);
      setAgenda(editingMeeting.agenda);
      setNotes(editingMeeting.notes);
      setMinutes(editingMeeting.minutes);
      setStatus(editingMeeting.status);
    } else {
      setTitle('');
      setType(defaultType || 'Réunion institutionnelle');
      setDate(defaultDate || '2026-12-11');
      setTime('10:00');
      setDurationMinutes(60);
      setLocation('Antananarivo');
      setPartnerIds([]);
      setParticipantIds([]);
      setOwnerId(state.currentUserId);
      setObjectives('');
      setAgenda('');
      setNotes('');
      setMinutes('');
      setStatus('Planifiée');
    }
    setError('');
  }, [defaultDate, defaultType, editingMeeting, open, state.currentUserId]);

  const availableContacts = state.contacts.filter(
    (c) => !c.archived && (!partnerIds.length || (c.partnerId && partnerIds.includes(c.partnerId)))
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim() || partnerIds.length === 0) {
      setError('Veuillez saisir le titre, le lieu et sélectionner au moins un partenaire.');
      return;
    }
    saveMeeting({
      id: editingMeeting?.id,
      title: title.trim(),
      type,
      date,
      time,
      durationMinutes,
      location: location.trim(),
      partnerIds,
      participantIds,
      ownerId,
      objectives: objectives.trim(),
      agenda: agenda.trim(),
      notes: notes.trim(),
      minutes: minutes.trim(),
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
      title={editingMeeting ? 'Modifier la rencontre' : 'Planifier une rencontre'}
      subtitle="Planification synchronisée avec le calendrier et les engagements"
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
            form="meeting-form"
            className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)]"
          >
            {editingMeeting ? 'Enregistrer' : 'Planifier'}
          </button>
        </>
      }
    >
      <form id="meeting-form" onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="p-2.5 rounded-[6px] bg-[var(--status-danger-bg)] text-[var(--status-danger)] text-xs">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelCls}>Titre *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputCls}
              required
            />
          </div>

          <div>
            <label className={labelCls}>Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as MeetingType)}
              className={inputCls}
            >
              {MEETING_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Statut</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as MeetingStatus)}
              className={inputCls}
            >
              <option value="Planifiée">Planifiée</option>
              <option value="Réalisée">Réalisée</option>
              <option value="Annulée">Annulée</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:col-span-2">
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
              <label className={labelCls}>Heure</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Durée (min)</label>
              <input
                type="number"
                min={15}
                step={15}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Lieu *</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={inputCls}
              required
            />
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
            <label className={labelCls}>Partenaires concernés *</label>
            <div className="max-h-28 overflow-y-auto p-2 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex flex-wrap gap-1.5">
              {state.partners
                .filter((p) => p.status !== 'Archivé')
                .map((p) => {
                  const selected = partnerIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        setPartnerIds((prev) =>
                          prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]
                        )
                      }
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
              <label className={labelCls}>Participants externes</label>
              <div className="max-h-24 overflow-y-auto flex flex-wrap gap-1.5">
                {availableContacts.slice(0, 20).map((c) => {
                  const active = participantIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() =>
                        setParticipantIds((prev) =>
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
            <label className={labelCls}>Objectifs</label>
            <input
              type="text"
              value={objectives}
              onChange={(e) => setObjectives(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Ordre du jour</label>
            <textarea
              rows={2}
              value={agenda}
              onChange={(e) => setAgenda(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Notes préparatoires</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputCls}
            />
          </div>

          {status === 'Réalisée' && (
            <div className="sm:col-span-2">
              <label className={labelCls}>Compte rendu</label>
              <textarea
                rows={3}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                className={inputCls}
              />
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
};
