import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  Clock,
  Edit3,
  FileText,
  MapPin,
  Plus,
  Search,
  XCircle,
} from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { MeetingFormModal } from '../../components/forms/MeetingFormModal';
import { Modal } from '../../components/feedback/Modal';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { Meeting, PriorityLevel } from '../../types';
import { formatDateFR } from '../../utils/format';

interface MeetingsPageProps {
  eventsOnly?: boolean;
}

const EVENT_TYPES = ['Atelier', 'Événement de réseautage', 'Conférence', 'Visite'];

export const MeetingsPage: React.FC<MeetingsPageProps> = ({ eventsOnly = false }) => {
  const { state, updateMeetingStatus, addMeetingCommitment } = useConnectHub();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Meeting | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Meeting | null>(null);

  const selected = state.meetings.find((m) => m.id === selectedId) ?? null;

  const [minutesDraft, setMinutesDraft] = useState('');
  const [newComTitle, setNewComTitle] = useState('');
  const [newComDueDate, setNewComDueDate] = useState('2026-12-22');
  const [newComPriority, setNewComPriority] = useState<PriorityLevel>('Moyenne');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.meetings
      .filter((m) => {
        if (eventsOnly && !EVENT_TYPES.includes(m.type)) return false;
        if (statusFilter !== 'Tous' && m.status !== statusFilter) return false;
        if (q) {
          const partnerNames = m.partnerIds
            .map((pid) => state.partners.find((p) => p.id === pid)?.name ?? '')
            .join(' ')
            .toLowerCase();
          if (
            !m.title.toLowerCase().includes(q) &&
            !m.location.toLowerCase().includes(q) &&
            !partnerNames.includes(q)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  }, [eventsOnly, search, state.meetings, state.partners, statusFilter]);

  const openDetail = (mtg: Meeting) => {
    setSelectedId(mtg.id);
    setMinutesDraft(mtg.minutes);
    setNewComTitle('');
  };

  const handleSaveMinutes = () => {
    if (!selected) return;
    updateMeetingStatus(selected.id, 'Réalisée', minutesDraft);
  };

  const handleCreateCommitmentFromMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !newComTitle.trim()) return;
    addMeetingCommitment(selected.id, {
      title: newComTitle.trim(),
      description: `Engagement issu de la rencontre : ${selected.title}`,
      partnerId: selected.partnerIds[0] || state.partners[0].id,
      ownerId: selected.ownerId,
      dueDate: newComDueDate,
      priority: newComPriority,
      status: 'À faire',
    });
    setNewComTitle('');
  };

  return (
    <AppLayout
      contextualAction={{
        label: eventsOnly ? 'Planifier un événement' : 'Planifier une rencontre',
        onClick: () => {
          setEditing(null);
          setFormOpen(true);
        },
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
              {eventsOnly ? 'Événements & Ateliers' : 'Rencontres'}
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {eventsOnly
                ? 'Ateliers, conférences, visites de terrain et événements de réseautage avec vos partenaires.'
                : 'Planification des réunions institutionnelles, rendez-vous de partenariat, comptes rendus et engagements générés.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs font-medium whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{eventsOnly ? 'Nouvel événement' : 'Planifier une rencontre'}</span>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-3 flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[210px]">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par titre, lieu, partenaire..."
              className="w-full h-8 pl-8 pr-3 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrer par statut"
            className="h-8 px-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
          >
            <option value="Tous">Tous statuts</option>
            <option value="Planifiée">Planifiée</option>
            <option value="Réalisée">Réalisée</option>
            <option value="Annulée">Annulée</option>
          </select>
        </div>

        {/* Meetings List */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] divide-y divide-[var(--border-subtle)]">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--text-muted)]">
              Aucune rencontre trouvée.
            </div>
          ) : (
            filtered.map((mtg) => {
              const partners = mtg.partnerIds
                .map((pid) => state.partners.find((p) => p.id === pid)?.name)
                .filter(Boolean);
              const owner = state.team.find((m) => m.id === mtg.ownerId);

              return (
                <div
                  key={mtg.id}
                  className="p-4 hover:bg-[var(--bg-subtle)] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--accent)] tabular-nums">
                        {formatDateFR(mtg.date)} · {mtg.time}
                      </span>
                      <StatusTag label={mtg.status} />
                      <StatusTag label={mtg.type} tone="neutral" showIcon={false} />
                    </div>

                    <button
                      type="button"
                      onClick={() => openDetail(mtg)}
                      className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] text-left block"
                    >
                      {mtg.title}
                    </button>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {mtg.location}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        {mtg.durationMinutes} min
                      </span>
                      <span>Organisateur : {owner?.fullName}</span>
                    </div>

                    <div className="text-xs text-[var(--text-secondary)]">
                      Partenaires : {partners.join(' · ')}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openDetail(mtg)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[var(--border-strong)] text-xs font-medium hover:bg-[var(--bg-muted)]"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Compte rendu &amp; actions</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(mtg);
                        setFormOpen(true);
                      }}
                      title="Modifier"
                      className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {mtg.status === 'Planifiée' && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(mtg)}
                        title="Annuler la rencontre"
                        className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Meeting Detail + Minutes + Generate Commitments Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.title ?? ''}
        subtitle={
          selected
            ? `${selected.type} · ${formatDateFR(selected.date)} à ${selected.time} · ${selected.location}`
            : ''
        }
        maxWidthClass="max-w-2xl"
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <StatusTag label={selected.status} />
              <span className="text-[var(--text-muted)]">
                Objectif : {selected.objectives || 'Non précisé'}
              </span>
            </div>

            {selected.agenda && (
              <div className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <div className="font-semibold text-[var(--text-primary)] mb-1">Ordre du jour</div>
                <pre className="whitespace-pre-wrap font-sans text-[var(--text-secondary)]">
                  {selected.agenda}
                </pre>
              </div>
            )}

            {/* Minutes */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-[var(--text-primary)]">
                  Compte rendu de la rencontre
                </label>
                <button
                  type="button"
                  onClick={handleSaveMinutes}
                  className="px-3 py-1 rounded-[4px] bg-[var(--accent)] text-[var(--accent-fg)] font-medium"
                >
                  Enregistrer le compte rendu
                </button>
              </div>
              <textarea
                rows={4}
                value={minutesDraft}
                onChange={(e) => setMinutesDraft(e.target.value)}
                placeholder="Saisissez les conclusions et décisions..."
                className="w-full p-2.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
              />
            </div>

            {/* Generate Commitment */}
            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
              <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Créer un engagement issu de cette rencontre</span>
              </div>
              <form onSubmit={handleCreateCommitmentFromMeeting} className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={newComTitle}
                  onChange={(e) => setNewComTitle(e.target.value)}
                  placeholder="Action convenue..."
                  className="flex-1 min-w-[190px] h-8 px-2.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                />
                <input
                  type="date"
                  value={newComDueDate}
                  onChange={(e) => setNewComDueDate(e.target.value)}
                  className="h-8 px-2 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                />
                <select
                  value={newComPriority}
                  onChange={(e) => setNewComPriority(e.target.value as PriorityLevel)}
                  className="h-8 px-2 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                >
                  <option value="Haute">Haute</option>
                  <option value="Moyenne">Moyenne</option>
                  <option value="Basse">Basse</option>
                </select>
                <button
                  type="submit"
                  className="px-3 h-8 rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)] font-medium"
                >
                  Ajouter
                </button>
              </form>

              {selected.generatedCommitmentIds.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {state.commitments
                    .filter((c) => selected.generatedCommitmentIds.includes(c.id))
                    .map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between px-3 py-2 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                      >
                        <span className="font-medium text-[var(--text-primary)]">{c.title}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                            {formatDateFR(c.dueDate)}
                          </span>
                          <StatusTag label={c.status} />
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <MeetingFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingMeeting={editing}
        defaultType={eventsOnly ? 'Atelier' : 'Réunion institutionnelle'}
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) updateMeetingStatus(cancelTarget.id, 'Annulée');
        }}
        title="Annuler cette rencontre ?"
        description={`La rencontre « ${cancelTarget?.title} » sera marquée comme Annulée dans le calendrier.`}
        confirmLabel="Annuler la rencontre"
      />
    </AppLayout>
  );
};
