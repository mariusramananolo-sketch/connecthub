import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, FileText, Info, Plus, Search, Trash2 } from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { DocumentFormModal } from '../../components/forms/DocumentFormModal';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { Modal } from '../../components/feedback/Modal';
import { DocumentCategory, DocumentItem } from '../../types';
import { formatDateFR } from '../../utils/format';

const DOC_CATEGORIES: DocumentCategory[] = [
  'Conventions',
  'Accords',
  'Comptes rendus',
  'Présentations',
  'Documents institutionnels',
  'Rapports',
  'Propositions',
  'Autres',
];

export const DocumentsPage: React.FC = () => {
  const { state, deleteDocument } = useConnectHub();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('Toutes');
  const [partnerFilter, setPartnerFilter] = useState('Tous');

  const [addOpen, setAddOpen] = useState(false);
  const [viewing, setViewing] = useState<DocumentItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.documents
      .filter((d) => {
        if (catFilter !== 'Toutes' && d.category !== catFilter) return false;
        if (partnerFilter !== 'Tous' && d.partnerId !== partnerFilter) return false;
        if (q) {
          const pName = state.partners.find((p) => p.id === d.partnerId)?.name ?? '';
          if (
            !d.name.toLowerCase().includes(q) &&
            !d.summary.toLowerCase().includes(q) &&
            !pName.toLowerCase().includes(q)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  }, [catFilter, partnerFilter, search, state.documents, state.partners]);

  return (
    <AppLayout
      contextualAction={{
        label: 'Ajouter un document',
        onClick: () => setAddOpen(true),
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
              Documents &amp; Conventions
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Base documentaire de démonstration associée aux partenaires et aux collaborations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs font-medium whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter un document</span>
          </button>
        </div>

        {/* Local Demo Notice */}
        <div className="px-3.5 py-2.5 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <Info className="w-4 h-4 text-[var(--status-info)] shrink-0" />
          <span>
            Référentiel documentaire local de démonstration (aucun stockage cloud externe ni transfert de fichiers réel).
          </span>
        </div>

        {/* Filters */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-3 flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un document, convention, partenaire..."
              className="w-full h-8 pl-8 pr-3 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
            />
          </div>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            aria-label="Filtrer par catégorie"
            className="h-8 px-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
          >
            <option value="Toutes">Toutes catégories</option>
            {DOC_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={partnerFilter}
            onChange={(e) => setPartnerFilter(e.target.value)}
            aria-label="Filtrer par partenaire"
            className="h-8 px-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] max-w-[230px]"
          >
            <option value="Tous">Tous partenaires</option>
            {state.partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Documents Table */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px] font-semibold text-[var(--text-muted)]">
                  <th className="py-2.5 px-3.5">Nom du document</th>
                  <th className="py-2.5 px-3">Catégorie</th>
                  <th className="py-2.5 px-3">Partenaire associé</th>
                  <th className="py-2.5 px-3 hidden lg:table-cell">Collaboration</th>
                  <th className="py-2.5 px-3 hidden md:table-cell">Auteur</th>
                  <th className="py-2.5 px-3">Format</th>
                  <th className="py-2.5 px-3">Date d&apos;ajout</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-[var(--text-muted)]">
                      Aucun document trouvé.
                    </td>
                  </tr>
                ) : (
                  filtered.map((doc) => {
                    const partner = state.partners.find((p) => p.id === doc.partnerId);
                    const col = state.collaborations.find((c) => c.id === doc.collaborationId);
                    const author = state.team.find((m) => m.id === doc.authorId);

                    return (
                      <tr key={doc.id} className="hover:bg-[var(--bg-subtle)]">
                        <td className="py-2.5 px-3.5 max-w-[260px]">
                          <button
                            type="button"
                            onClick={() => setViewing(doc)}
                            className="inline-flex items-center gap-2 font-medium text-[var(--text-primary)] hover:text-[var(--accent)] text-left"
                          >
                            <FileText className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                            <span className="truncate">{doc.name}</span>
                          </button>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <StatusTag label={doc.category} tone="neutral" showIcon={false} />
                        </td>
                        <td className="py-2.5 px-3 max-w-[180px]">
                          {partner ? (
                            <Link
                              to={`/partenaires/${partner.id}`}
                              className="text-[var(--text-secondary)] hover:text-[var(--accent)] truncate block"
                            >
                              {partner.name}
                            </Link>
                          ) : (
                            <span className="text-[var(--text-muted)]">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 hidden lg:table-cell max-w-[180px]">
                          {col ? (
                            <Link
                              to={`/collaborations/${col.id}`}
                              className="text-[var(--text-secondary)] hover:text-[var(--accent)] truncate block"
                            >
                              {col.name}
                            </Link>
                          ) : (
                            <span className="text-[var(--text-muted)]">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 hidden md:table-cell text-[var(--text-secondary)] whitespace-nowrap">
                          {author?.fullName}
                        </td>
                        <td className="py-2.5 px-3 font-mono-data text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                          {doc.fileType} · {doc.fileSizeLabel}
                        </td>
                        <td className="py-2.5 px-3 tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
                          {formatDateFR(doc.addedAt)}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setViewing(doc)}
                              title="Aperçu des métadonnées"
                              className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(doc)}
                              title="Supprimer"
                              className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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

      {/* Preview Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.name ?? ''}
        subtitle={viewing ? `${viewing.category} · ${viewing.fileType} (${viewing.fileSizeLabel})` : ''}
      >
        {viewing && (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] space-y-1.5">
              <div>
                <span className="text-[var(--text-muted)]">Date d&apos;ajout : </span>
                <span className="font-medium tabular-nums">{formatDateFR(viewing.addedAt)}</span>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Auteur : </span>
                <span className="font-medium">
                  {state.team.find((m) => m.id === viewing.authorId)?.fullName}
                </span>
              </div>
              {viewing.partnerId && (
                <div>
                  <span className="text-[var(--text-muted)]">Partenaire : </span>
                  <span className="font-medium">
                    {state.partners.find((p) => p.id === viewing.partnerId)?.name}
                  </span>
                </div>
              )}
            </div>
            <div>
              <div className="font-semibold text-[var(--text-primary)] mb-1">Résumé</div>
              <p className="text-[var(--text-secondary)] leading-relaxed">{viewing.summary}</p>
            </div>
          </div>
        )}
      </Modal>

      <DocumentFormModal open={addOpen} onClose={() => setAddOpen(false)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteDocument(deleteTarget.id);
        }}
        title="Supprimer ce document ?"
        description={`La référence documentaire « ${deleteTarget?.name} » sera retirée du répertoire.`}
        confirmLabel="Supprimer"
      />
    </AppLayout>
  );
};
