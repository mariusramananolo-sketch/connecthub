import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Edit3, Eye, Plus, Search } from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { IntroductionFormModal } from '../../components/forms/IntroductionFormModal';
import { Introduction, IntroductionStatus } from '../../types';
import { formatDateFR } from '../../utils/format';

const INTRO_STATUSES: IntroductionStatus[] = [
  'À préparer',
  'À proposer',
  'En attente de réponse',
  'Acceptée',
  'Rencontre organisée',
  'Réalisée',
  'Sans suite',
];

export const IntroductionsPage: React.FC = () => {
  const { state } = useConnectHub();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Introduction | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.introductions.filter((it) => {
      if (statusFilter !== 'Tous' && it.status !== statusFilter) return false;
      if (q) {
        const req = state.partners.find((p) => p.id === it.requesterPartnerId)?.name ?? '';
        const prop = state.partners.find((p) => p.id === it.proposedPartnerId)?.name ?? '';
        if (
          !it.title.toLowerCase().includes(q) &&
          !it.needDescription.toLowerCase().includes(q) &&
          !req.toLowerCase().includes(q) &&
          !prop.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [search, state.introductions, state.partners, statusFilter]);

  return (
    <AppLayout
      contextualAction={{
        label: 'Nouvelle mise en relation',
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
              Mises en relation
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Connectez les acteurs de l’écosystème, suivez les étapes et enregistrez les résultats obtenus.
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
            <span>Proposer une mise en relation</span>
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
              placeholder="Rechercher par titre, besoin, organisation..."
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
            {INTRO_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Cards / List */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] divide-y divide-[var(--border-subtle)]">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--text-muted)]">
              Aucune mise en relation trouvée.
            </div>
          ) : (
            filtered.map((intro) => {
              const req = state.partners.find((p) => p.id === intro.requesterPartnerId);
              const prop = state.partners.find((p) => p.id === intro.proposedPartnerId);
              const owner = state.team.find((m) => m.id === intro.ownerId);

              return (
                <div
                  key={intro.id}
                  className="p-4 hover:bg-[var(--bg-subtle)] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/mises-en-relation/${intro.id}`}
                        className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                      >
                        {intro.title}
                      </Link>
                      <StatusTag label={intro.status} />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <span className="font-medium">{req?.name ?? 'Demandeur'}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                      <span className="font-medium">{prop?.name ?? 'Proposé'}</span>
                      <span className="text-[var(--text-muted)]">·</span>
                      <span className="text-[var(--text-muted)] tabular-nums">
                        Créée le {formatDateFR(intro.createdAt)}
                      </span>
                      <span className="text-[var(--text-muted)]">·</span>
                      <span className="text-[var(--text-muted)]">Suivi : {owner?.fullName}</span>
                    </div>

                    <p className="text-xs text-[var(--text-muted)] line-clamp-2">
                      {intro.needDescription}
                    </p>

                    {intro.outcome && (
                      <p className="text-xs text-[var(--text-secondary)]">
                        <strong className="font-medium">Résultat :</strong> {intro.outcome}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigate(`/mises-en-relation/${intro.id}`)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Ouvrir le suivi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(intro);
                        setFormOpen(true);
                      }}
                      title="Modifier"
                      className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <IntroductionFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingIntro={editing}
      />
    </AppLayout>
  );
};
