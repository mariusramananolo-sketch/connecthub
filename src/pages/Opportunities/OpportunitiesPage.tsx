import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRightCircle,
  Columns3,
  Edit3,
  Eye,
  Plus,
  Search,
  Table2,
  Send,
} from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { OpportunityFormModal } from '../../components/forms/OpportunityFormModal';
import { Modal } from '../../components/feedback/Modal';
import { Opportunity, OpportunityStatus } from '../../types';
import { formatDateFR, formatMGA } from '../../utils/format';

const OPP_STATUSES: OpportunityStatus[] = [
  'Identifiée',
  'À étudier',
  'En discussion',
  'En négociation',
  'Validée',
  'Refusée',
  'Clôturée',
];

export const OpportunitiesPage: React.FC = () => {
  const {
    state,
    updateOpportunityStatus,
    addOpportunityNote,
    convertOpportunityToCollaboration,
  } = useConnectHub();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Opportunity | null>(null);
  const [selectedOppId, setSelectedOppId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    const focusId = searchParams.get('focus');
    if (focusId && state.opportunities.some((o) => o.id === focusId)) {
      setSelectedOppId(focusId);
    }
  }, [searchParams, state.opportunities]);

  const selectedOpp = state.opportunities.find((o) => o.id === selectedOppId) ?? null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.opportunities.filter((o) => {
      if (statusFilter !== 'Tous' && o.status !== statusFilter) return false;
      if (q) {
        const pName = state.partners.find((p) => p.id === o.partnerId)?.name ?? '';
        const match =
          o.title.toLowerCase().includes(q) ||
          o.category.toLowerCase().includes(q) ||
          pName.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [search, state.opportunities, state.partners, statusFilter]);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOpp || !noteText.trim()) return;
    addOpportunityNote(selectedOpp.id, noteText.trim());
    setNoteText('');
  };

  return (
    <AppLayout
      contextualAction={{
        label: 'Nouvelle opportunité',
        onClick: () => {
          setEditing(null);
          setFormOpen(true);
        },
      }}
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
              Opportunités de collaboration
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Suivi des propositions de partenariats, financements, initiatives et projets potentiels.
            </p>
          </div>
          <div className="flex items-center gap-2">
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
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par intitulé, partenaire, catégorie..."
              className="w-full h-8 pl-8 pr-3 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrer par statut"
            className="h-8 px-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
          >
            <option value="Tous">Tous statuts</option>
            {OPP_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Table View */}
        {viewMode === 'table' ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px] font-semibold text-[var(--text-muted)]">
                    <th className="py-2.5 px-3.5">Intitulé</th>
                    <th className="py-2.5 px-3">Partenaire</th>
                    <th className="py-2.5 px-3 hidden lg:table-cell">Catégorie</th>
                    <th className="py-2.5 px-3">Responsable</th>
                    <th className="py-2.5 px-3 hidden md:table-cell">Échéance</th>
                    <th className="py-2.5 px-3 hidden xl:table-cell text-right">Valeur estimée</th>
                    <th className="py-2.5 px-3">Priorité</th>
                    <th className="py-2.5 px-3">Statut</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                  {filtered.map((opp) => {
                    const partner = state.partners.find((p) => p.id === opp.partnerId);
                    const owner = state.team.find((m) => m.id === opp.ownerId);

                    return (
                      <tr key={opp.id} className="hover:bg-[var(--bg-subtle)]">
                        <td className="py-2.5 px-3.5 max-w-[260px]">
                          <button
                            type="button"
                            onClick={() => setSelectedOppId(opp.id)}
                            className="font-medium text-[var(--text-primary)] hover:text-[var(--accent)] text-left truncate block w-full"
                          >
                            {opp.title}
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
                        <td className="py-2.5 px-3 text-[var(--text-muted)] hidden lg:table-cell">
                          {opp.category}
                        </td>
                        <td className="py-2.5 px-3">
                          {owner ? (
                            <span className="text-[var(--text-secondary)]">{owner.fullName}</span>
                          ) : (
                            <span className="text-[var(--status-warning)] font-medium">
                              Non affecté
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-secondary)] hidden md:table-cell tabular-nums">
                          {formatDateFR(opp.dueDate)}
                        </td>
                        <td className="py-2.5 px-3 text-right hidden xl:table-cell tabular-nums text-[var(--text-primary)]">
                          {formatMGA(opp.estimatedValueMGA)}
                        </td>
                        <td className="py-2.5 px-3">
                          <StatusTag label={opp.priority} showIcon={false} />
                        </td>
                        <td className="py-2.5 px-3">
                          <select
                            value={opp.status}
                            onChange={(e) =>
                              updateOpportunityStatus(opp.id, e.target.value as OpportunityStatus)
                            }
                            aria-label={`Statut de ${opp.title}`}
                            className="h-7 px-2 text-xs rounded-[4px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                          >
                            {OPP_STATUSES.map((s) => (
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
                              onClick={() => setSelectedOppId(opp.id)}
                              title="Détails, notes et historique"
                              className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditing(opp);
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
          /* Kanban View */
          <div className="overflow-x-auto pb-2">
            <div className="grid grid-flow-col auto-cols-[260px] gap-3">
              {OPP_STATUSES.map((colStatus) => {
                const items = filtered.filter((o) => o.status === colStatus);
                return (
                  <div
                    key={colStatus}
                    className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] flex flex-col max-h-[650px]"
                  >
                    <div className="px-3 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {colStatus}
                      </span>
                      <span className="text-xs text-[var(--text-muted)] tabular-nums">
                        {items.length}
                      </span>
                    </div>
                    <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
                      {items.length === 0 ? (
                        <p className="text-[11px] text-[var(--text-muted)] text-center py-6">
                          Aucune opportunité
                        </p>
                      ) : (
                        items.map((opp) => {
                          const partner = state.partners.find((p) => p.id === opp.partnerId);
                          const owner = state.team.find((m) => m.id === opp.ownerId);
                          return (
                            <div
                              key={opp.id}
                              className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] space-y-2"
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedOppId(opp.id)}
                                className="text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] text-left leading-snug"
                              >
                                {opp.title}
                              </button>
                              <div className="text-[11px] text-[var(--text-muted)] truncate">
                                {partner?.name}
                              </div>
                              <div className="flex items-center justify-between text-[11px]">
                                <StatusTag label={opp.priority} showIcon={false} />
                                <span className="text-[var(--text-secondary)] tabular-nums">
                                  {formatMGA(opp.estimatedValueMGA)}
                                </span>
                              </div>
                              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                                <span className="text-[10px] text-[var(--text-muted)] truncate">
                                  {owner?.fullName ?? 'Non affecté'}
                                </span>
                                <select
                                  value={opp.status}
                                  onChange={(e) =>
                                    updateOpportunityStatus(
                                      opp.id,
                                      e.target.value as OpportunityStatus
                                    )
                                  }
                                  aria-label={`Changer statut ${opp.title}`}
                                  className="h-6 px-1.5 text-[10px] rounded-[4px] bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                                >
                                  {OPP_STATUSES.map((s) => (
                                    <option key={s} value={s}>
                                      {s}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Opportunity Detail / Notes / History / Convert Modal */}
      <Modal
        open={Boolean(selectedOpp)}
        onClose={() => setSelectedOppId(null)}
        title={selectedOpp?.title ?? ''}
        subtitle={
          selectedOpp
            ? `${selectedOpp.category} · ${
                state.partners.find((p) => p.id === selectedOpp.partnerId)?.name ?? ''
              }`
            : ''
        }
        maxWidthClass="max-w-2xl"
        footer={
          selectedOpp && (
            <>
              {selectedOpp.convertedCollaborationId ? (
                <button
                  type="button"
                  onClick={() => {
                    const colId = selectedOpp.convertedCollaborationId!;
                    setSelectedOppId(null);
                    navigate(`/collaborations/${colId}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[6px] bg-[var(--status-success)] text-white"
                >
                  <ArrowRightCircle className="w-3.5 h-3.5" />
                  <span>Voir la collaboration associée</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const col = convertOpportunityToCollaboration(selectedOpp.id);
                    if (col) {
                      setSelectedOppId(null);
                      navigate(`/collaborations/${col.id}`);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)]"
                >
                  <ArrowRightCircle className="w-3.5 h-3.5" />
                  <span>Convertir en collaboration</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedOppId(null)}
                className="px-3.5 py-2 text-xs font-medium rounded-[6px] border border-[var(--border-strong)] text-[var(--text-secondary)]"
              >
                Fermer
              </button>
            </>
          )
        }
      >
        {selectedOpp && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <StatusTag label={selectedOpp.status} />
              <StatusTag label={`Priorité ${selectedOpp.priority}`} showIcon={false} />
              <span className="text-[var(--text-muted)] tabular-nums">
                Échéance : {formatDateFR(selectedOpp.dueDate)}
              </span>
              {selectedOpp.estimatedValueMGA && (
                <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                  · {formatMGA(selectedOpp.estimatedValueMGA)}
                </span>
              )}
            </div>

            <p className="text-[var(--text-secondary)] leading-relaxed">
              {selectedOpp.description}
            </p>

            {/* Notes */}
            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
              <h3 className="font-semibold text-[var(--text-primary)]">Notes de suivi</h3>
              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Ajouter une note de suivi..."
                  className="flex-1 h-8 px-3 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3 h-8 rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)] font-medium"
                >
                  <Send className="w-3 h-3" />
                  <span>Ajouter</span>
                </button>
              </form>

              <div className="space-y-2">
                {selectedOpp.notes.length === 0 ? (
                  <p className="text-[var(--text-muted)]">Aucune note enregistrée.</p>
                ) : (
                  selectedOpp.notes.map((n) => {
                    const author = state.team.find((m) => m.id === n.authorId);
                    return (
                      <div
                        key={n.id}
                        className="p-2.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                      >
                        <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                          <span>{author?.fullName}</span>
                          <span className="tabular-nums">{formatDateFR(n.date)}</span>
                        </div>
                        <p className="mt-1 text-[var(--text-primary)]">{n.content}</p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* History */}
            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
              <h3 className="font-semibold text-[var(--text-primary)]">Historique</h3>
              {selectedOpp.history.map((h) => (
                <div key={h.id} className="flex items-start gap-2.5 text-[11px]">
                  <span className="text-[var(--text-muted)] tabular-nums w-20 shrink-0">
                    {formatDateFR(h.date)}
                  </span>
                  <div>
                    <span className="font-medium text-[var(--text-primary)]">{h.title}</span>
                    <span className="text-[var(--text-muted)]"> — {h.details}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <OpportunityFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingOpportunity={editing}
      />
    </AppLayout>
  );
};
