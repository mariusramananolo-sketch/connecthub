import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckSquare,
  Edit3,
  Plus,
  Square,
} from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { CollaborationFormModal } from '../../components/forms/CollaborationFormModal';
import { CommitmentFormModal } from '../../components/forms/CommitmentFormModal';
import { DocumentFormModal } from '../../components/forms/DocumentFormModal';
import { formatDateFR } from '../../utils/format';

export const CollaborationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    state,
    toggleCollaborationMilestone,
    addCollaborationMilestone,
    updateCommitmentStatus,
  } = useConnectHub();

  const col = state.collaborations.find((c) => c.id === id);

  const [editOpen, setEditOpen] = useState(false);
  const [commitmentOpen, setCommitmentOpen] = useState(false);
  const [documentOpen, setDocumentOpen] = useState(false);

  const [msTitle, setMsTitle] = useState('');
  const [msDate, setMsDate] = useState('2027-02-15');

  const partners = useMemo(
    () => state.partners.filter((p) => col?.partnerIds.includes(p.id)),
    [col?.partnerIds, state.partners]
  );

  const commitments = useMemo(
    () => state.commitments.filter((c) => c.collaborationId === id),
    [id, state.commitments]
  );

  const documents = useMemo(
    () => state.documents.filter((d) => d.collaborationId === id),
    [id, state.documents]
  );

  if (!col) {
    return (
      <AppLayout>
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-8 text-center space-y-3">
          <p className="text-sm font-medium">Collaboration introuvable.</p>
          <button
            type="button"
            onClick={() => navigate('/collaborations')}
            className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)]"
          >
            Retour aux collaborations
          </button>
        </div>
      </AppLayout>
    );
  }

  const owner = state.team.find((m) => m.id === col.ownerId);

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msTitle.trim()) return;
    addCollaborationMilestone(col.id, msTitle.trim(), msDate, col.ownerId);
    setMsTitle('');
  };

  return (
    <AppLayout
      contextualAction={{
        label: 'Nouvel engagement',
        onClick: () => setCommitmentOpen(true),
      }}
    >
      <div className="space-y-4">
        <Link
          to="/collaborations"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour aux collaborations</span>
        </Link>

        {/* Header */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-5 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-lg font-semibold text-[var(--text-primary)]">{col.name}</h1>
              <StatusTag label={col.status} />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
              <span>{col.domain}</span>
              <span>·</span>
              <span className="tabular-nums">
                Du {formatDateFR(col.startDate)} au {formatDateFR(col.endDate)}
              </span>
              <span>·</span>
              <span>Responsable : {owner?.fullName}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[var(--border-strong)] text-xs font-medium hover:bg-[var(--bg-muted)]"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Modifier</span>
          </button>
        </div>

        {/* Presentation & Partners */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-5 space-y-4">
            <div>
              <h2 className="text-xs font-semibold text-[var(--text-muted)] uppercase mb-1.5">
                Présentation &amp; Objectifs
              </h2>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {col.description}
              </p>
              {col.objectives.length > 0 && (
                <ul className="mt-3 space-y-1.5 text-xs text-[var(--text-primary)] list-disc list-inside">
                  {col.objectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)]">
              <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase mb-1.5">
                Résultats &amp; avancement
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                {col.results || 'Résultats en cours de consolidation.'}
              </p>
            </div>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-5 space-y-3">
            <h2 className="text-xs font-semibold text-[var(--text-muted)] uppercase">
              Partenaires impliqués ({partners.length})
            </h2>
            <div className="space-y-2">
              {partners.map((p) => (
                <Link
                  key={p.id}
                  to={`/partenaires/${p.id}`}
                  className="block p-2.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] hover:border-[var(--accent)] transition-colors"
                >
                  <div className="text-xs font-semibold text-[var(--text-primary)]">{p.name}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {p.category} · {p.location}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Milestones & Commitments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Jalons */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-4 space-y-3">
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">
              Étapes &amp; Jalons ({col.milestones.filter((m) => m.completed).length}/
              {col.milestones.length})
            </h2>

            <div className="divide-y divide-[var(--border-subtle)]">
              {col.milestones.map((ms) => (
                <div key={ms.id} className="py-2.5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleCollaborationMilestone(col.id, ms.id)}
                    className="flex items-center gap-2.5 text-left min-w-0"
                  >
                    {ms.completed ? (
                      <CheckSquare className="w-4 h-4 text-[var(--status-success)] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    )}
                    <span
                      className={`text-xs ${
                        ms.completed
                          ? 'line-through text-[var(--text-muted)]'
                          : 'text-[var(--text-primary)] font-medium'
                      }`}
                    >
                      {ms.title}
                    </span>
                  </button>
                  <span className="text-[11px] text-[var(--text-muted)] tabular-nums shrink-0">
                    {formatDateFR(ms.dueDate)}
                  </span>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddMilestone} className="pt-2 flex flex-wrap gap-2">
              <input
                type="text"
                value={msTitle}
                onChange={(e) => setMsTitle(e.target.value)}
                placeholder="Nouveau jalon..."
                className="flex-1 min-w-[160px] h-8 px-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
              />
              <input
                type="date"
                value={msDate}
                onChange={(e) => setMsDate(e.target.value)}
                className="h-8 px-2 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 h-8 px-3 rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter</span>
              </button>
            </form>
          </div>

          {/* Engagements associés */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                Engagements associés ({commitments.length})
              </h2>
              <button
                type="button"
                onClick={() => setCommitmentOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-medium"
              >
                <Plus className="w-3 h-3" />
                <span>Ajouter</span>
              </button>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {commitments.length === 0 ? (
                <p className="p-4 text-xs text-[var(--text-muted)]">
                  Aucun engagement rattaché à cette collaboration.
                </p>
              ) : (
                commitments.map((com) => (
                  <div key={com.id} className="px-4 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                        {com.title}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                        Échéance : {formatDateFR(com.dueDate)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusTag label={com.status} />
                      {com.status !== 'Terminé' && (
                        <button
                          type="button"
                          onClick={() => updateCommitmentStatus(com.id, 'Terminé')}
                          className="px-2 py-1 text-[10px] rounded-[4px] border border-[var(--border-subtle)] hover:bg-[var(--bg-muted)]"
                        >
                          Terminer
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Documents & History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                Documents associés ({documents.length})
              </h2>
              <button
                type="button"
                onClick={() => setDocumentOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] text-xs"
              >
                <Plus className="w-3 h-3" />
                <span>Ajouter</span>
              </button>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {documents.length === 0 ? (
                <p className="p-4 text-xs text-[var(--text-muted)]">Aucun document lié.</p>
              ) : (
                documents.map((doc) => (
                  <div key={doc.id} className="px-4 py-2.5 text-xs">
                    <div className="font-medium text-[var(--text-primary)]">{doc.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {doc.category} · {doc.fileType} · {formatDateFR(doc.addedAt)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-4 space-y-2.5">
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">
              Historique de la collaboration
            </h2>
            {col.history.map((h) => (
              <div key={h.id} className="flex items-start gap-2.5 text-xs">
                <span className="text-[11px] text-[var(--text-muted)] tabular-nums w-20 shrink-0">
                  {formatDateFR(h.date)}
                </span>
                <div>
                  <div className="font-medium text-[var(--text-primary)]">{h.title}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">{h.details}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <CollaborationFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        editingCol={col}
      />
      <CommitmentFormModal
        open={commitmentOpen}
        onClose={() => setCommitmentOpen(false)}
        defaultPartnerId={col.partnerIds[0]}
        defaultCollaborationId={col.id}
      />
      <DocumentFormModal
        open={documentOpen}
        onClose={() => setDocumentOpen(false)}
        defaultPartnerId={col.partnerIds[0]}
        defaultCollaborationId={col.id}
      />
    </AppLayout>
  );
};
