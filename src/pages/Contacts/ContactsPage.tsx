import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Archive, Edit3, Eye, Plus, RotateCcw, Search } from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { DataPagination } from '../../components/tables/DataPagination';
import { ContactFormModal } from '../../components/forms/ContactFormModal';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { Contact } from '../../types';

export const ContactsPage: React.FC = () => {
  const { state, archiveContact } = useConnectHub();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [orgFilter, setOrgFilter] = useState('Toutes');
  const [roleFilter, setRoleFilter] = useState('Toutes');
  const [expertiseFilter, setExpertiseFilter] = useState('Tous');
  const [showArchived, setShowArchived] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Contact | null>(null);

  const uniqueRoles = useMemo(
    () => Array.from(new Set(state.contacts.map((c) => c.role))).sort((a, b) => a.localeCompare(b, 'fr')),
    [state.contacts]
  );

  const uniqueExpertises = useMemo(
    () =>
      Array.from(new Set(state.contacts.map((c) => c.expertise))).sort((a, b) =>
        a.localeCompare(b, 'fr')
      ),
    [state.contacts]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.contacts.filter((c) => {
      if (!showArchived && c.archived) return false;
      if (orgFilter === 'INDEPENDENT' && c.partnerId) return false;
      if (orgFilter !== 'Toutes' && orgFilter !== 'INDEPENDENT' && c.partnerId !== orgFilter)
        return false;
      if (roleFilter !== 'Toutes' && c.role !== roleFilter) return false;
      if (expertiseFilter !== 'Tous' && c.expertise !== expertiseFilter) return false;
      if (q) {
        const org = state.partners.find((p) => p.id === c.partnerId)?.name ?? '';
        const match =
          c.fullName.toLowerCase().includes(q) ||
          c.role.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.expertise.toLowerCase().includes(q) ||
          org.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [expertiseFilter, orgFilter, roleFilter, search, showArchived, state.contacts, state.partners]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  return (
    <AppLayout
      contextualAction={{
        label: 'Nouveau contact',
        onClick: () => {
          setEditingContact(null);
          setModalOpen(true);
        },
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
              Contacts
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Annuaire centralisé des interlocuteurs rattachés aux partenaires et experts indépendants.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingContact(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs font-medium whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter un contact</span>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-3 flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Rechercher un nom, email, fonction, organisation..."
              className="w-full h-8 pl-8 pr-3 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <select
            value={orgFilter}
            onChange={(e) => {
              setOrgFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filtrer par organisation"
            className="h-8 px-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] max-w-[210px]"
          >
            <option value="Toutes">Toutes organisations</option>
            <option value="INDEPENDENT">Contacts indépendants</option>
            {state.partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filtrer par fonction"
            className="h-8 px-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] max-w-[180px]"
          >
            <option value="Toutes">Toutes fonctions</option>
            {uniqueRoles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={expertiseFilter}
            onChange={(e) => {
              setExpertiseFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filtrer par domaine"
            className="h-8 px-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] max-w-[190px]"
          >
            <option value="Tous">Tous domaines</option>
            {uniqueExpertises.map((ex) => (
              <option key={ex} value={ex}>
                {ex}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] px-1 cursor-pointer">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => {
                setShowArchived(e.target.checked);
                setPage(1);
              }}
            />
            <span>Inclure archivés</span>
          </label>

          {(search || orgFilter !== 'Toutes' || roleFilter !== 'Toutes' || expertiseFilter !== 'Tous') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setOrgFilter('Toutes');
                setRoleFilter('Toutes');
                setExpertiseFilter('Tous');
                setPage(1);
              }}
              className="inline-flex items-center gap-1 h-8 px-2.5 text-xs rounded-[6px] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Réinitialiser</span>
            </button>
          )}
        </div>

        {/* Table */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px] font-semibold text-[var(--text-muted)]">
                  <th className="py-2.5 px-3.5">Nom complet</th>
                  <th className="py-2.5 px-3">Fonction</th>
                  <th className="py-2.5 px-3">Organisation / Relation</th>
                  <th className="py-2.5 px-3 hidden lg:table-cell">Domaine d&apos;expertise</th>
                  <th className="py-2.5 px-3 hidden md:table-cell">Coordonnées</th>
                  <th className="py-2.5 px-3 hidden sm:table-cell">Localisation</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-[var(--text-muted)]">
                      Aucun contact trouvé.
                    </td>
                  </tr>
                ) : (
                  paginated.map((c) => {
                    const org = state.partners.find((p) => p.id === c.partnerId);
                    return (
                      <tr key={c.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                        <td className="py-2.5 px-3.5">
                          <div className="flex items-center gap-2">
                            <Link
                              to={`/contacts/${c.id}`}
                              className="font-medium text-[var(--text-primary)] hover:text-[var(--accent)]"
                            >
                              {c.fullName}
                            </Link>
                            {c.isPrimary && <StatusTag label="Principal" tone="accent" showIcon={false} />}
                            {c.archived && <StatusTag label="Archivé" showIcon={false} />}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-secondary)] max-w-[180px] truncate">
                          {c.role}
                        </td>
                        <td className="py-2.5 px-3 max-w-[220px]">
                          {org ? (
                            <Link
                              to={`/partenaires/${org.id}`}
                              className="text-[var(--text-secondary)] hover:text-[var(--accent)] truncate block"
                            >
                              {org.name}
                            </Link>
                          ) : (
                            <span className="text-[var(--text-muted)] truncate block">
                              {c.independentRelation || 'Contact indépendant'}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-muted)] hidden lg:table-cell max-w-[180px] truncate">
                          {c.expertise}
                        </td>
                        <td className="py-2.5 px-3 hidden md:table-cell">
                          <div className="text-[var(--text-secondary)] truncate max-w-[190px]">
                            {c.email}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                            {c.phone}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-secondary)] hidden sm:table-cell whitespace-nowrap">
                          {c.location}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => navigate(`/contacts/${c.id}`)}
                              title="Consulter"
                              className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingContact(c);
                                setModalOpen(true);
                              }}
                              title="Modifier"
                              className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {!c.archived && (
                              <button
                                type="button"
                                onClick={() => setArchiveTarget(c)}
                                title="Archiver"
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

      <ContactFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editingContact={editingContact}
      />

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (archiveTarget) archiveContact(archiveTarget.id, true);
        }}
        title="Archiver ce contact ?"
        description={`Le contact « ${archiveTarget?.fullName} » sera archivé et masqué des sélections actives tout en restant consultable dans l’historique.`}
        confirmLabel="Archiver"
      />
    </AppLayout>
  );
};
