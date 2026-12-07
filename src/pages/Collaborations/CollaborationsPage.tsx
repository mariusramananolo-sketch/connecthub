import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Edit3, Eye, Plus, Search } from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { CollaborationFormModal } from '../../components/forms/CollaborationFormModal';
import { Collaboration, CollaborationStatus } from '../../types';
import { formatDateFR } from '../../utils/format';

const COL_STATUSES: CollaborationStatus[] = [
  'En préparation',
  'En cours',
  'Suspendue',
  'Terminée',
  'Archivée',
];

export const CollaborationsPage: React.FC = () => {
  const { state, updateCollaborationStatus } = useConnectHub();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Collaboration | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.collaborations.filter((c) => {
      if (statusFilter !== 'Tous' && c.status !== statusFilter) return false;
      if (q) {
        const partnerNames = c.partnerIds
          .map((id) => state.partners.find((p) => p.id === id)?.name ?? '')
          .join(' ')
          .toLowerCase();
        if (
          !c.name.toLowerCase().includes(q) &&
          !c.domain.toLowerCase().includes(q) &&
          !partnerNames.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [search, state.collaborations, state.partners, statusFilter]);

  return (
    <AppLayout
      contextualAction={{
        label: 'Nouvelle collaboration',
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
              Collaborations &amp; Partenariats
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Suivi des accords actifs, programmes multi-partenaires, jalons et résultats opérationnels.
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
            <span>Nouvelle collaboration</span>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-3 flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom, domaine, partenaire..."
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
            {COL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Collaborations Table */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px] font-semibold text-[var(--text-muted)]">
                  <th className="py-2.5 px-3.5">Collaboration</th>
                  <th className="py-2.5 px-3">Partenaires impliqués</th>
                  <th className="py-2.5 px-3 hidden lg:table-cell">Domaine</th>
                  <th className="py-2.5 px-3 hidden md:table-cell">Période</th>
                  <th className="py-2.5 px-3 hidden sm:table-cell">Jalons</th>
                  <th className="py-2.5 px-3">Statut</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-[var(--text-muted)]">
                      Aucune collaboration trouvée.
                    </td>
                  </tr>
                ) : (
                  filtered.map((col) => {
                    const doneMilestones = col.milestones.filter((m) => m.completed).length;
                    const partnersList = col.partnerIds
                      .map((id) => state.partners.find((p) => p.id === id))
                      .filter(Boolean);

                    return (
                      <tr key={col.id} className="hover:bg-[var(--bg-subtle)]">
                        <td className="py-2.5 px-3.5 max-w-[260px]">
                          <Link
                            to={`/collaborations/${col.id}`}
                            className="font-medium text-[var(--text-primary)] hover:text-[var(--accent)] block truncate"
                          >
                            {col.name}
                          </Link>
                        </td>
                        <td className="py-2.5 px-3 max-w-[220px]">
                          <div className="text-[var(--text-secondary)] truncate">
                            {partnersList.map((p) => p?.initials).join(' · ')}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                            {partnersList.length} partenaire{partnersList.length > 1 ? 's' : ''}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-muted)] hidden lg:table-cell">
                          {col.domain}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-secondary)] hidden md:table-cell tabular-nums whitespace-nowrap">
                          {formatDateFR(col.startDate)} → {formatDateFR(col.endDate)}
                        </td>
                        <td className="py-2.5 px-3 hidden sm:table-cell tabular-nums text-[var(--text-secondary)]">
                          {doneMilestones} / {col.milestones.length}
                        </td>
                        <td className="py-2.5 px-3">
                          <select
                            value={col.status}
                            onChange={(e) =>
                              updateCollaborationStatus(
                                col.id,
                                e.target.value as CollaborationStatus
                              )
                            }
                            aria-label={`Statut de ${col.name}`}
                            className="h-7 px-2 text-xs rounded-[4px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                          >
                            {COL_STATUSES.map((s) => (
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
                              onClick={() => navigate(`/collaborations/${col.id}`)}
                              title="Ouvrir la fiche"
                              className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditing(col);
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
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <CollaborationFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingCol={editing}
      />
    </AppLayout>
  );
};
