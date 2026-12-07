import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Edit3, Eye, Plus, Search, Trash2, RotateCcw } from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { InteractionFormModal } from '../../components/forms/InteractionFormModal';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { Modal } from '../../components/feedback/Modal';
import { DataPagination } from '../../components/tables/DataPagination';
import { Interaction } from '../../types';
import { formatDateFR } from '../../utils/format';

export const InteractionsPage: React.FC = () => {
  const { state, deleteInteraction } = useConnectHub();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('Tous');
  const [partnerFilter, setPartnerFilter] = useState('Tous');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Interaction | null>(null);
  const [viewing, setViewing] = useState<Interaction | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Interaction | null>(null);

  useEffect(() => {
    const focusId = searchParams.get('focus');
    if (focusId) {
      const found = state.interactions.find((i) => i.id === focusId);
      if (found) setViewing(found);
    }
  }, [searchParams, state.interactions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.interactions
      .filter((i) => {
        if (typeFilter !== 'Tous' && i.type !== typeFilter) return false;
        if (partnerFilter !== 'Tous' && i.partnerId !== partnerFilter) return false;
        if (q) {
          const pName = state.partners.find((p) => p.id === i.partnerId)?.name ?? '';
          const match =
            i.title.toLowerCase().includes(q) ||
            i.subject.toLowerCase().includes(q) ||
            i.summary.toLowerCase().includes(q) ||
            pName.toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [partnerFilter, search, state.interactions, state.partners, typeFilter]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  return (
    <AppLayout
      contextualAction={{
        label: 'Nouvelle interaction',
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
              Interactions &amp; Historique relationnel
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Suivi chronologique des réunions, appels, emails enregistrés manuellement, visites et échanges institutionnels.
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
            <span>Enregistrer une interaction</span>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-3 flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[210px]">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Rechercher par titre, sujet, partenaire..."
              className="w-full h-8 pl-8 pr-3 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filtrer par type d'interaction"
            className="h-8 px-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
          >
            <option value="Tous">Tous types</option>
            {state.settings.interactionTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={partnerFilter}
            onChange={(e) => {
              setPartnerFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filtrer par partenaire"
            className="h-8 px-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] max-w-[230px]"
          >
            <option value="Tous">Tous partenaires</option>
            {state.partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {(search || typeFilter !== 'Tous' || partnerFilter !== 'Tous') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setTypeFilter('Tous');
                setPartnerFilter('Tous');
                setPage(1);
              }}
              className="inline-flex items-center gap-1 h-8 px-2.5 text-xs rounded-[6px] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Réinitialiser</span>
            </button>
          )}
        </div>

        {/* Chronological List */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
          <div className="divide-y divide-[var(--border-subtle)]">
            {paginated.length === 0 ? (
              <div className="py-10 text-center text-xs text-[var(--text-muted)]">
                Aucune interaction ne correspond aux filtres sélectionnés.
              </div>
            ) : (
              paginated.map((intItem) => {
                const partner = state.partners.find((p) => p.id === intItem.partnerId);
                const owner = state.team.find((m) => m.id === intItem.ownerId);
                const linkedContacts = state.contacts.filter((c) =>
                  intItem.contactIds.includes(c.id)
                );

                return (
                  <div
                    key={intItem.id}
                    className="p-4 hover:bg-[var(--bg-subtle)] transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                          {formatDateFR(intItem.date)}
                        </span>
                        <StatusTag label={intItem.type} tone="info" showIcon={false} />
                        <button
                          type="button"
                          onClick={() => setViewing(intItem)}
                          className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] text-left"
                        >
                          {intItem.title}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                        {partner && (
                          <Link
                            to={`/partenaires/${partner.id}`}
                            className="font-medium text-[var(--accent)] hover:underline"
                          >
                            {partner.name}
                          </Link>
                        )}
                        {linkedContacts.length > 0 && (
                          <>
                            <span>·</span>
                            <span className="text-[var(--text-muted)]">
                              Contacts : {linkedContacts.map((c) => c.fullName).join(', ')}
                            </span>
                          </>
                        )}
                        <span>·</span>
                        <span className="text-[var(--text-muted)]">
                          Suivi : {owner?.fullName ?? 'Équipe'}
                        </span>
                      </div>

                      <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                        {intItem.summary || intItem.subject}
                      </p>

                      {intItem.decisions && (
                        <p className="text-[11px] text-[var(--status-success)]">
                          Décisions : {intItem.decisions}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setViewing(intItem)}
                        title="Consulter"
                        className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(intItem);
                          setFormOpen(true);
                        }}
                        title="Modifier"
                        className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(intItem)}
                        title="Supprimer"
                        className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <DataPagination
            page={page}
            pageSize={pageSize}
            totalItems={filtered.length}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* View Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.title ?? ''}
        subtitle={
          viewing
            ? `${viewing.type} · ${formatDateFR(viewing.date)} · ${
                state.partners.find((p) => p.id === viewing.partnerId)?.name ?? ''
              }`
            : ''
        }
        footer={
          viewing && (
            <>
              <button
                type="button"
                onClick={() => {
                  const target = viewing;
                  setViewing(null);
                  setEditing(target);
                  setFormOpen(true);
                }}
                className="px-3.5 py-2 text-xs font-medium rounded-[6px] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
              >
                Modifier
              </button>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)]"
              >
                Fermer
              </button>
            </>
          )
        }
      >
        {viewing && (
          <div className="space-y-3.5 text-xs">
            <div>
              <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase mb-1">
                Sujet
              </div>
              <p className="text-[var(--text-primary)] font-medium">{viewing.subject}</p>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase mb-1">
                Résumé
              </div>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                {viewing.summary || 'Aucun résumé saisi.'}
              </p>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase mb-1">
                Décisions prises
              </div>
              <p className="text-[var(--text-secondary)]">
                {viewing.decisions || 'Aucune décision formelle enregistrée.'}
              </p>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase mb-1">
                Actions à suivre
              </div>
              <p className="text-[var(--text-secondary)]">
                {viewing.followUpActions || 'Aucune action de suivi spécifiée.'}
              </p>
              {viewing.followUpDate && (
                <p className="text-[11px] text-[var(--accent)] mt-1 tabular-nums">
                  Échéance de suivi : {formatDateFR(viewing.followUpDate)}
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>

      <InteractionFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingInteraction={editing}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteInteraction(deleteTarget.id);
        }}
        title="Supprimer cette interaction ?"
        description={`L’interaction « ${deleteTarget?.title} » sera supprimée définitivement de l’historique relationnel.`}
        confirmLabel="Supprimer"
      />
    </AppLayout>
  );
};
