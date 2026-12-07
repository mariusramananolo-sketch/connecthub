import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Edit3,
  Globe,
  Mail,
  MapPin,
  Phone,
  Plus,
  UserCheck,
  Archive,
} from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { PartnerFormModal } from '../../components/forms/PartnerFormModal';
import { ContactFormModal } from '../../components/forms/ContactFormModal';
import { InteractionFormModal } from '../../components/forms/InteractionFormModal';
import { CollaborationFormModal } from '../../components/forms/CollaborationFormModal';
import { CommitmentFormModal } from '../../components/forms/CommitmentFormModal';
import { DocumentFormModal } from '../../components/forms/DocumentFormModal';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { formatDateFR } from '../../utils/format';

type PartnerTab =
  | 'presentation'
  | 'contacts'
  | 'interactions'
  | 'collaborations'
  | 'engagements'
  | 'documents'
  | 'historique';

export const PartnerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, archivePartner, updateCommitmentStatus } = useConnectHub();

  const [tab, setTab] = useState<PartnerTab>('presentation');
  const [editModal, setEditModal] = useState(false);
  const [contactModal, setContactModal] = useState(false);
  const [interactionModal, setInteractionModal] = useState(false);
  const [collabModal, setCollabModal] = useState(false);
  const [commitmentModal, setCommitmentModal] = useState(false);
  const [documentModal, setDocumentModal] = useState(false);
  const [archiveConfirm, setArchiveConfirm] = useState(false);

  const partner = state.partners.find((p) => p.id === id);

  const partnerContacts = useMemo(
    () => state.contacts.filter((c) => c.partnerId === id && !c.archived),
    [id, state.contacts]
  );

  const partnerInteractions = useMemo(
    () =>
      state.interactions
        .filter((i) => i.partnerId === id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [id, state.interactions]
  );

  const partnerCollaborations = useMemo(
    () => state.collaborations.filter((c) => id && c.partnerIds.includes(id)),
    [id, state.collaborations]
  );

  const partnerCommitments = useMemo(
    () =>
      state.commitments
        .filter((c) => c.partnerId === id)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [id, state.commitments]
  );

  const partnerDocuments = useMemo(
    () => state.documents.filter((d) => d.partnerId === id),
    [id, state.documents]
  );

  const owner = state.team.find((m) => m.id === partner?.ownerId);

  if (!partner) {
    return (
      <AppLayout>
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-8 text-center space-y-3">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Partenaire introuvable.
          </p>
          <button
            type="button"
            onClick={() => navigate('/partenaires')}
            className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)]"
          >
            Retour aux partenaires
          </button>
        </div>
      </AppLayout>
    );
  }

  const tabs: { key: PartnerTab; label: string; count?: number }[] = [
    { key: 'presentation', label: 'Présentation' },
    { key: 'contacts', label: 'Contacts', count: partnerContacts.length },
    { key: 'interactions', label: 'Interactions', count: partnerInteractions.length },
    { key: 'collaborations', label: 'Collaborations', count: partnerCollaborations.length },
    { key: 'engagements', label: 'Engagements', count: partnerCommitments.length },
    { key: 'documents', label: 'Documents', count: partnerDocuments.length },
    { key: 'historique', label: 'Historique', count: partner.history.length },
  ];

  return (
    <AppLayout
      contextualAction={{
        label: 'Nouvelle interaction',
        onClick: () => setInteractionModal(true),
      }}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/partenaires"
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour à la liste des partenaires</span>
          </Link>
        </div>

        {/* Partner Header Panel */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-[6px] bg-[var(--bg-beige)] border border-[var(--border-strong)] text-[var(--text-primary)] flex items-center justify-center font-semibold text-sm shrink-0">
                {partner.initials}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-lg font-semibold text-[var(--text-primary)]">
                    {partner.name}
                  </h1>
                  <StatusTag label={partner.status} />
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] mt-1">
                  <span>{partner.category}</span>
                  <span>·</span>
                  <span>{partner.sector}</span>
                  <span>·</span>
                  <span>{partner.location}</span>
                  <span>·</span>
                  <span>Relation {partner.relationType.toLowerCase()}</span>
                  <span>·</span>
                  <span>Niveau {partner.collaborationLevel.toLowerCase()}</span>
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <UserCheck className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>
                    Responsable interne :{' '}
                    <strong className="font-medium text-[var(--text-primary)]">
                      {owner?.fullName ?? 'Non assigné'}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)] text-xs font-medium text-[var(--text-primary)]"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Modifier</span>
              </button>
              {partner.status !== 'Archivé' && (
                <button
                  type="button"
                  onClick={() => setArchiveConfirm(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[var(--border-subtle)] text-xs font-medium text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>Archiver</span>
                </button>
              )}
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="mt-5 pt-3 border-t border-[var(--border-subtle)] flex items-center gap-1 overflow-x-auto">
            {tabs.map((t) => {
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`px-3 py-1.5 text-xs rounded-[6px] whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.label}
                  {t.count !== undefined && (
                    <span className="ml-1.5 text-[11px] opacity-75 tabular-nums">({t.count})</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Contents */}
        {tab === 'presentation' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-5 space-y-4">
              <div>
                <h2 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1.5">
                  Description de l&apos;organisation
                </h2>
                <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                  {partner.description}
                </p>
              </div>
              <div className="pt-4 border-t border-[var(--border-subtle)]">
                <h2 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1.5">
                  Mission &amp; finalité
                </h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {partner.mission}
                </p>
              </div>
              <div className="pt-4 border-t border-[var(--border-subtle)]">
                <h2 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                  Domaines d&apos;intervention
                </h2>
                <div className="flex flex-wrap gap-2">
                  {partner.interventionDomains.map((dom) => (
                    <span
                      key={dom}
                      className="px-2.5 py-1 text-xs rounded-[4px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                    >
                      {dom}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-5 space-y-3">
              <h2 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                Coordonnées &amp; Repères
              </h2>
              <div className="space-y-2.5 text-xs text-[var(--text-secondary)]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 mt-0.5" />
                  <span>{partner.address || partner.location}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  <span className="tabular-nums">{partner.phone || 'Non renseigné'}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  <span className="truncate">{partner.email || 'Non renseigné'}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Globe className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  <span className="truncate text-[var(--text-muted)]">
                    {partner.website || '—'}
                  </span>
                </div>
              </div>
              <div className="pt-3 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] space-y-1">
                <div>Créée le : {formatDateFR(partner.createdAt)}</div>
                <div>Dernière actualisation : {formatDateFR(partner.updatedAt)}</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'contacts' && (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                Contacts associés ({partnerContacts.length})
              </h2>
              <button
                type="button"
                onClick={() => setContactModal(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter un contact</span>
              </button>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {partnerContacts.length === 0 ? (
                <p className="p-6 text-xs text-[var(--text-muted)] text-center">
                  Aucun contact associé pour cette organisation.
                </p>
              ) : (
                partnerContacts.map((c) => (
                  <div
                    key={c.id}
                    className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-[var(--bg-subtle)]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/contacts/${c.id}`}
                          className="text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                        >
                          {c.fullName}
                        </Link>
                        {c.isPrimary && <StatusTag label="Contact principal" tone="accent" />}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        {c.role} · {c.expertise}
                      </div>
                    </div>
                    <div className="text-right text-xs text-[var(--text-secondary)]">
                      <div>{c.email}</div>
                      <div className="text-[11px] text-[var(--text-muted)] tabular-nums">{c.phone}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'interactions' && (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                Historique des interactions ({partnerInteractions.length})
              </h2>
              <button
                type="button"
                onClick={() => setInteractionModal(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Enregistrer une interaction</span>
              </button>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {partnerInteractions.length === 0 ? (
                <p className="p-6 text-xs text-[var(--text-muted)] text-center">
                  Aucune interaction enregistrée avec ce partenaire.
                </p>
              ) : (
                partnerInteractions.map((i) => {
                  const intOwner = state.team.find((m) => m.id === i.ownerId);
                  return (
                    <div key={i.id} className="p-4 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <StatusTag label={i.type} tone="info" showIcon={false} />
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            {i.title}
                          </span>
                        </div>
                        <span className="text-xs text-[var(--text-muted)] tabular-nums">
                          {formatDateFR(i.date)} · {intOwner?.fullName}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">{i.summary}</p>
                      {i.decisions && (
                        <p className="text-[11px] text-[var(--status-success)]">
                          Décision : {i.decisions}
                        </p>
                      )}
                      {i.followUpActions && (
                        <p className="text-[11px] text-[var(--text-muted)]">
                          Suivi : {i.followUpActions}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {tab === 'collaborations' && (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                Collaborations &amp; Accords ({partnerCollaborations.length})
              </h2>
              <button
                type="button"
                onClick={() => setCollabModal(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nouvelle collaboration</span>
              </button>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {partnerCollaborations.length === 0 ? (
                <p className="p-6 text-xs text-[var(--text-muted)] text-center">
                  Aucune collaboration rattachée à ce partenaire.
                </p>
              ) : (
                partnerCollaborations.map((col) => (
                  <Link
                    key={col.id}
                    to={`/collaborations/${col.id}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {col.name}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        {col.domain} · Du {formatDateFR(col.startDate)} au {formatDateFR(col.endDate)}
                      </div>
                    </div>
                    <StatusTag label={col.status} />
                  </Link>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'engagements' && (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                Engagements convenus ({partnerCommitments.length})
              </h2>
              <button
                type="button"
                onClick={() => setCommitmentModal(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nouvel engagement</span>
              </button>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {partnerCommitments.length === 0 ? (
                <p className="p-6 text-xs text-[var(--text-muted)] text-center">
                  Aucun engagement enregistré pour ce partenaire.
                </p>
              ) : (
                partnerCommitments.map((com) => {
                  const comOwner = state.team.find((m) => m.id === com.ownerId);
                  return (
                    <div
                      key={com.id}
                      className="px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--text-primary)]">
                          {com.title}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          Responsable : {comOwner?.fullName} · Échéance : {formatDateFR(com.dueDate)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusTag label={com.status} />
                        {com.status !== 'Terminé' && (
                          <button
                            type="button"
                            onClick={() => updateCommitmentStatus(com.id, 'Terminé')}
                            className="px-2 py-1 text-[11px] rounded-[4px] border border-[var(--border-subtle)] hover:bg-[var(--bg-muted)] text-[var(--text-secondary)]"
                          >
                            Marquer terminé
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {tab === 'documents' && (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                Documents associés ({partnerDocuments.length})
              </h2>
              <button
                type="button"
                onClick={() => setDocumentModal(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter un document</span>
              </button>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {partnerDocuments.length === 0 ? (
                <p className="p-6 text-xs text-[var(--text-muted)] text-center">
                  Aucun document rattaché à ce partenaire.
                </p>
              ) : (
                partnerDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {doc.name}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        {doc.category} · {doc.fileType} ({doc.fileSizeLabel}) · Ajouté le{' '}
                        {formatDateFR(doc.addedAt)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'historique' && (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-5">
            <h2 className="text-xs font-semibold text-[var(--text-primary)] mb-4">
              Historique d&apos;évolution de la relation
            </h2>
            <div className="space-y-4">
              {partner.history.map((h) => {
                const author = state.team.find((m) => m.id === h.authorId);
                return (
                  <div
                    key={h.id}
                    className="flex items-start gap-3 pb-3 border-b border-[var(--border-subtle)] last:border-b-0 last:pb-0"
                  >
                    <span className="text-[11px] text-[var(--text-muted)] tabular-nums w-20 shrink-0 pt-0.5">
                      {formatDateFR(h.date)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[var(--text-primary)]">
                        {h.title}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5">{h.details}</div>
                      <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        Par {author?.fullName ?? 'Équipe ConnectHub'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <PartnerFormModal
        open={editModal}
        onClose={() => setEditModal(false)}
        editingPartner={partner}
      />
      <ContactFormModal
        open={contactModal}
        onClose={() => setContactModal(false)}
        defaultPartnerId={partner.id}
      />
      <InteractionFormModal
        open={interactionModal}
        onClose={() => setInteractionModal(false)}
        defaultPartnerId={partner.id}
      />
      <CollaborationFormModal
        open={collabModal}
        onClose={() => setCollabModal(false)}
        defaultPartnerId={partner.id}
      />
      <CommitmentFormModal
        open={commitmentModal}
        onClose={() => setCommitmentModal(false)}
        defaultPartnerId={partner.id}
      />
      <DocumentFormModal
        open={documentModal}
        onClose={() => setDocumentModal(false)}
        defaultPartnerId={partner.id}
      />
      <ConfirmDialog
        open={archiveConfirm}
        onClose={() => setArchiveConfirm(false)}
        onConfirm={() => archivePartner(partner.id, 'Archivé')}
        title="Archiver ce partenaire ?"
        description={`Le partenaire « ${partner.name} » passera au statut Archivé.`}
        confirmLabel="Archiver"
      />
    </AppLayout>
  );
};
