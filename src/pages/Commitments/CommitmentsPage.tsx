import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Columns3,
  Edit3,
  MessageSquare,
  Plus,
  Search,
  Send,
  Table2,
  UserCheck,
} from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { CommitmentFormModal } from '../../components/forms/CommitmentFormModal';
import { Modal } from '../../components/feedback/Modal';
import { Commitment, CommitmentStatus } from '../../types';
import { formatDateFR, todayISO } from '../../utils/format';

const COM_STATUSES: CommitmentStatus[] = ['À faire', 'En cours', 'En attente', 'Terminé', 'Annulé'];

export const CommitmentsPage: React.FC = () => {
  const { state, currentUser, updateCommitmentStatus, addCommitmentComment } = useConnectHub();

  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [onlyMine, setOnlyMine] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Commitment | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  const selected = state.commitments.find((c) => c.id === detailId) ?? null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.commitments
      .filter((c) => {
        if (onlyMine && c.ownerId !== currentUser.id) return false;
        if (statusFilter !== 'Tous' && c.status !== statusFilter) return false;
        if (q) {
          const pName = state.partners.find((p) => p.id === c.partnerId)?.name ?? '';
          if (
            !c.title.toLowerCase().includes(q) &&
            !c.description.toLowerCase().includes(q) &&
            !pName.toLowerCase().includes(q)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [currentUser.id, onlyMine, search, state.commitments, state.partners, statusFilter]);

  const myOpenCount = useMemo(
    () =>
      state.commitments.filter(
        (c) => c.ownerId === currentUser.id && c.status !== 'Terminé' && c.status !== 'Annulé'
      ).length,
    [currentUser.id, state.commitments]
  );

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !commentText.trim()) return;
    addCommitmentComment(selected.id, commentText.trim());
    setCommentText('');
  };

  return (
    <AppLayout
      contextualAction={{
        label: 'Nouvel engagement',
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
              Engagements &amp; Actions de suivi
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Suivi des actions issues des réunions, interactions et collaborations.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyMine((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border text-xs font-medium transition-colors ${
                onlyMine
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Mes actions ({myOpenCount})</span>
            </button>

            <div className="inline-flex rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-[4px] ${
                  viewMode === 'table'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Tableau</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-[4px] ${
                  viewMode === 'kanban'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <Columns3 className="w-3.5 h-3.5" />
                <span>Kanban</span>
              </button>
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
              <span>Créer</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-3 flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[210px]">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un engagement, partenaire..."
              className="w-full h-8 pl-8 pr-3 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrer par statut"
            className="h-8 px-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
          >
            <option value="Tous">Tous statuts</option>
            {COM_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {viewMode === 'table' ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px] font-semibold text-[var(--text-muted)]">
                    <th className="py-2.5 px-3.5">Engagement</th>
                    <th className="py-2.5 px-3">Partenaire</th>
                    <th className="py-2.5 px-3 hidden lg:table-cell">Source / Collaboration</th>
                    <th className="py-2.5 px-3">Responsable</th>
                    <th className="py-2.5 px-3">Échéance</th>
                    <th className="py-2.5 px-3">Priorité</th>
                    <th className="py-2.5 px-3">Statut</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                  {filtered.map((com) => {
                    const partner = state.partners.find((p) => p.id === com.partnerId);
                    const owner = state.team.find((m) => m.id === com.ownerId);
                    const col = state.collaborations.find((c) => c.id === com.collaborationId);
                    const overdue =
                      com.dueDate < todayISO() &&
                      com.status !== 'Terminé' &&
                      com.status !== 'Annulé';

                    return (
                      <tr key={com.id} className="hover:bg-[var(--bg-subtle)]">
                        <td className="py-2.5 px-3.5 max-w-[260px]">
                          <button
                            type="button"
                            onClick={() => setDetailId(com.id)}
                            className="font-medium text-[var(--text-primary)] hover:text-[var(--accent)] text-left block truncate w-full"
                          >
                            {com.title}
                          </button>
                        </td>
                        <td className="py-2.5 px-3 max-w-[180px]">
                          {partner && (
                            <Link
                              to={`/partenaires/${partner.id}`}
                              className="text-[var(--text-secondary)] hover:text-[var(--accent)] truncate block"
                            >
                              {partner.name}
                            </Link>
                          )}
                        </td>
                        <td className="py-2.5 px-3 hidden lg:table-cell max-w-[200px] truncate text-[var(--text-muted)]">
                          {col ? (
                            <Link
                              to={`/collaborations/${col.id}`}
                              className="hover:text-[var(--accent)]"
                            >
                              {col.name}
                            </Link>
                          ) : com.interactionId ? (
                            'Suite à interaction'
                          ) : com.meetingId ? (
                            'Suite à rencontre'
                          ) : (
                            'Suivi direct'
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-secondary)] whitespace-nowrap">
                          {owner?.fullName}
                        </td>
                        <td
                          className={`py-2.5 px-3 tabular-nums whitespace-nowrap ${
                            overdue
                              ? 'text-[var(--status-danger)] font-semibold'
                              : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          {formatDateFR(com.dueDate)}
                        </td>
                        <td className="py-2.5 px-3">
                          <StatusTag label={com.priority} showIcon={false} />
                        </td>
                        <td className="py-2.5 px-3">
                          <select
                            value={com.status}
                            onChange={(e) =>
                              updateCommitmentStatus(com.id, e.target.value as CommitmentStatus)
                            }
                            aria-label={`Statut de ${com.title}`}
                            className="h-7 px-2 text-xs rounded-[4px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                          >
                            {COM_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setDetailId(com.id)}
                              title="Commentaires et détails"
                              className="inline-flex items-center gap-1 p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span className="text-[11px] tabular-nums">{com.comments.length}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditing(com);
                                setFormOpen(true);
                              }}
                              title="Modifier"
                              className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto pb-2">
            <div className="grid grid-flow-col auto-cols-[260px] gap-3">
              {COM_STATUSES.map((st) => {
                const items = filtered.filter((c) => c.status === st);
                return (
                  <div
                    key={st}
                    className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] flex flex-col max-h-[620px]"
                  >
                    <div className="px-3 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">{st}</span>
                      <span className="text-xs text-[var(--text-muted)] tabular-nums">
                        {items.length}
                      </span>
                    </div>
                    <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
                      {items.map((com) => {
                        const partner = state.partners.find((p) => p.id === com.partnerId);
                        const owner = state.team.find((m) => m.id === com.ownerId);
                        return (
                          <div
                            key={com.id}
                            className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] space-y-2"
                          >
                            <button
                              type="button"
                              onClick={() => setDetailId(com.id)}
                              className="text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] text-left"
                            >
                              {com.title}
                            </button>
                            <div className="text-[11px] text-[var(--text-muted)] truncate">
                              {partner?.name}
                            </div>
                            <div className="flex items-center justify-between text-[11px]">
                              <StatusTag label={com.priority} showIcon={false} />
                              <span className="tabular-nums text-[var(--text-secondary)]">
                                {formatDateFR(com.dueDate)}
                              </span>
                            </div>
                            <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                              <span className="text-[10px] text-[var(--text-muted)] truncate">
                                {owner?.fullName}
                              </span>
                              <select
                                value={com.status}
                                onChange={(e) =>
                                  updateCommitmentStatus(com.id, e.target.value as CommitmentStatus)
                                }
                                className="h-6 px-1.5 text-[10px] rounded-[4px] bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                              >
                                {COM_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Details & Comments Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setDetailId(null)}
        title={selected?.title ?? ''}
        subtitle={
          selected
            ? `${state.partners.find((p) => p.id === selected.partnerId)?.name ?? ''} · Échéance ${formatDateFR(selected.dueDate)}`
            : ''
        }
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <StatusTag label={selected.status} />
              <StatusTag label={`Priorité ${selected.priority}`} showIcon={false} />
            </div>
            <p className="text-[var(--text-secondary)]">{selected.description}</p>

            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
              <h3 className="font-semibold text-[var(--text-primary)]">
                Commentaires ({selected.comments.length})
              </h3>
              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Ajouter un commentaire de suivi..."
                  className="flex-1 h-8 px-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3 h-8 rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)] font-medium"
                >
                  <Send className="w-3 h-3" />
                  <span>Envoyer</span>
                </button>
              </form>
              <div className="space-y-2">
                {selected.comments.map((cc) => {
                  const author = state.team.find((m) => m.id === cc.authorId);
                  return (
                    <div
                      key={cc.id}
                      className="p-2.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                    >
                      <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                        <span>{author?.fullName}</span>
                        <span className="tabular-nums">{formatDateFR(cc.date)}</span>
                      </div>
                      <p className="mt-1 text-[var(--text-primary)]">{cc.content}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <CommitmentFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingCommitment={editing}
      />
    </AppLayout>
  );
};
