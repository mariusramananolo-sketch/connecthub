import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpDown,
  Archive,
  Edit3,
  Eye,
  Plus,
  Search,
  RotateCcw,
} from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { DataPagination } from '../../components/tables/DataPagination';
import { PartnerFormModal } from '../../components/forms/PartnerFormModal';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { Partner } from '../../types';

type SortField = 'name' | 'category' | 'location' | 'collaborationLevel' | 'status';

export const PartnersPage: React.FC = () => {
  const { state, archivePartner } = useConnectHub();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Toutes');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [relationFilter, setRelationFilter] = useState('Toutes');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Partner | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.partners
      .filter((p) => {
        if (categoryFilter !== 'Toutes' && p.category !== categoryFilter) return false;
        if (statusFilter !== 'Tous' && p.status !== statusFilter) return false;
        if (relationFilter !== 'Toutes' && p.relationType !== relationFilter) return false;
        if (q) {
          const primaryContact = state.contacts.find((c) => c.id === p.primaryContactId);
          const match =
            p.name.toLowerCase().includes(q) ||
            p.sector.toLowerCase().includes(q) ||
            p.location.toLowerCase().includes(q) ||
            (primaryContact?.fullName.toLowerCase().includes(q) ?? false);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const av = a[sortField] ?? '';
        const bv = b[sortField] ?? '';
        const cmp = av.localeCompare(bv, 'fr');
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [categoryFilter, relationFilter, search, sortDir, sortField, state.contacts, state.partners, statusFilter]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
    setPage(1);
  };

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('Toutes');
    setStatusFilter('Tous');
    setRelationFilter('Toutes');
    setPage(1);
  };

  return (
    <AppLayout
      contextualAction={{
        label: 'Nouveau partenaire',
        onClick: () => {
          setEditingPartner(null);
          setModalOpen(true);
        },
      }}
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
              Partenaires
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Répertoire opérationnel des institutions, entreprises, ONG, bailleurs et partenaires techniques.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingPartner(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs font-medium whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter un partenaire</span>
          </button>
        </div>

        {/* Filters Bar */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-3 flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Rechercher par nom, secteur, ville, contact..."
              className="w-full h-8 pl-8 pr-3 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filtrer par catégorie"
            className="h-8 px-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
          >
            <option value="Toutes">Toutes catégories</option>
            {state.settings.partnerCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={relationFilter}
            onChange={(e) => {
              setRelationFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filtrer par type de relation"
            className="h-8 px-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
          >
            <option value="Toutes">Toutes relations</option>
            <option value="Institutionnelle">Institutionnelle</option>
            <option value="Technique">Technique</option>
            <option value="Financière">Financière</option>
            <option value="Académique">Académique</option>
            <option value="Commerciale">Commerciale</option>
            <option value="Mixte">Mixte</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filtrer par statut"
            className="h-8 px-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
          >
            <option value="Tous">Tous statuts</option>
            <option value="Actif">Actif</option>
            <option value="En prospection">En prospection</option>
            <option value="En pause">En pause</option>
            <option value="Archivé">Archivé</option>
          </select>

          {(search || categoryFilter !== 'Toutes' || statusFilter !== 'Tous' || relationFilter !== 'Toutes') && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 h-8 px-2.5 text-xs rounded-[6px] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Réinitialiser</span>
            </button>
          )}
        </div>

        {/* Partners Table */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px] font-semibold text-[var(--text-muted)]">
                  <th className="py-2.5 px-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort('name')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                    >
                      <span>Organisation</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => handleSort('category')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                    >
                      <span>Catégorie</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3 hidden xl:table-cell">Secteur</th>
                  <th className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => handleSort('location')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                    >
                      <span>Localisation</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3 hidden lg:table-cell">Contact principal</th>
                  <th className="py-2.5 px-3 hidden md:table-cell">Relation</th>
                  <th className="py-2.5 px-3 hidden sm:table-cell">
                    <button
                      type="button"
                      onClick={() => handleSort('collaborationLevel')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                    >
                      <span>Niveau</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => handleSort('status')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                    >
                      <span>Statut</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-[var(--text-muted)]">
                      Aucun partenaire ne correspond aux critères sélectionnés.
                    </td>
                  </tr>
                ) : (
                  paginated.map((partner) => {
                    const primaryContact =
                      state.contacts.find((c) => c.id === partner.primaryContactId) ??
                      state.contacts.find((c) => c.partnerId === partner.id && c.isPrimary);

                    return (
                      <tr
                        key={partner.id}
                        className="hover:bg-[var(--bg-subtle)] transition-colors"
                      >
                        <td className="py-2.5 px-3.5 max-w-[260px]">
                          <Link
                            to={`/partenaires/${partner.id}`}
                            className="flex items-center gap-2.5 group"
                          >
                            <span className="w-7 h-7 rounded-[4px] bg-[var(--bg-beige)] text-[var(--text-primary)] border border-[var(--border-subtle)] flex items-center justify-center text-[10px] font-semibold shrink-0">
                              {partner.initials.slice(0, 4)}
                            </span>
                            <span className="font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] truncate">
                              {partner.name}
                            </span>
                          </Link>
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-secondary)] whitespace-nowrap">
                          {partner.category}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-muted)] hidden xl:table-cell max-w-[180px] truncate">
                          {partner.sector}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-secondary)] whitespace-nowrap">
                          {partner.location}
                        </td>
                        <td className="py-2.5 px-3 hidden lg:table-cell">
                          {primaryContact ? (
                            <Link
                              to={`/contacts/${primaryContact.id}`}
                              className="text-[var(--text-secondary)] hover:text-[var(--accent)] truncate block max-w-[170px]"
                            >
                              {primaryContact.fullName}
                            </Link>
                          ) : (
                            <span className="text-[var(--text-muted)]">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-secondary)] hidden md:table-cell whitespace-nowrap">
                          {partner.relationType}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-secondary)] hidden sm:table-cell whitespace-nowrap">
                          {partner.collaborationLevel}
                        </td>
                        <td className="py-2.5 px-3">
                          <StatusTag label={partner.status} />
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => navigate(`/partenaires/${partner.id}`)}
                              title="Consulter la fiche"
                              aria-label={`Consulter ${partner.name}`}
                              className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPartner(partner);
                                setModalOpen(true);
                              }}
                              title="Modifier"
                              aria-label={`Modifier ${partner.name}`}
                              className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {partner.status !== 'Archivé' && (
                              <button
                                type="button"
                                onClick={() => setArchiveTarget(partner)}
                                title="Archiver"
                                aria-label={`Archiver ${partner.name}`}
                                className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]"
                              >
                                <Archive className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <DataPagination
            page={page}
            pageSize={pageSize}
            totalItems={filtered.length}
            onPageChange={setPage}
          />
        </div>
      </div>

      <PartnerFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editingPartner={editingPartner}
      />

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (archiveTarget) archivePartner(archiveTarget.id, 'Archivé');
        }}
        title="Archiver ce partenaire ?"
        description={`Le partenaire « ${archiveTarget?.name} » passera au statut Archivé. Ses contacts, interactions et documents associés seront conservés pour consultation.`}
        confirmLabel="Archiver"
      />
    </AppLayout>
  );
};
