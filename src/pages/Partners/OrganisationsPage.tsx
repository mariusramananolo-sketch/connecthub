import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, MapPin, Users, Handshake, Plus } from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { PartnerFormModal } from '../../components/forms/PartnerFormModal';

export const OrganisationsPage: React.FC = () => {
  const { state } = useConnectHub();
  const [groupBy, setGroupBy] = useState<'category' | 'location'>('category');
  const [modalOpen, setModalOpen] = useState(false);

  const groups = useMemo(() => {
    const map = new Map<string, typeof state.partners>();
    for (const p of state.partners) {
      if (p.status === 'Archivé') continue;
      const key = groupBy === 'category' ? p.category : p.location;
      const list = map.get(key) ?? [];
      list.push(p);
      map.set(key, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [groupBy, state.partners]);

  return (
    <AppLayout
      contextualAction={{
        label: 'Nouvelle organisation',
        onClick: () => setModalOpen(true),
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
              Organisations de l&apos;écosystème
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Cartographie institutionnelle et territoriale des acteurs actifs par typologie ou implantation.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setGroupBy('category')}
                className={`px-3 py-1 text-xs rounded-[4px] transition-colors ${
                  groupBy === 'category'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Par catégorie
              </button>
              <button
                type="button"
                onClick={() => setGroupBy('location')}
                className={`px-3 py-1 text-xs rounded-[4px] transition-colors ${
                  groupBy === 'location'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Par territoire
              </button>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs font-medium whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Ajouter</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map(([groupName, orgs]) => (
            <div
              key={groupName}
              className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden"
            >
              <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {groupBy === 'category' ? (
                    <Building2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                  ) : (
                    <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" />
                  )}
                  <h2 className="text-xs font-semibold text-[var(--text-primary)]">{groupName}</h2>
                </div>
                <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
                  {orgs.length} organisation{orgs.length > 1 ? 's' : ''}
                </span>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {orgs.map((p) => {
                  const contactCount = state.contacts.filter(
                    (c) => c.partnerId === p.id && !c.archived
                  ).length;
                  const collabCount = state.collaborations.filter((col) =>
                    col.partnerIds.includes(p.id)
                  ).length;

                  return (
                    <Link
                      key={p.id}
                      to={`/partenaires/${p.id}`}
                      className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[var(--bg-subtle)] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                          {p.name}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)] mt-0.5">
                          <span>{groupBy === 'category' ? p.location : p.category}</span>
                          <span>·</span>
                          <span>{p.sector}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)] tabular-nums">
                          <Users className="w-3 h-3 text-[var(--text-muted)]" />
                          {contactCount}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)] tabular-nums">
                          <Handshake className="w-3 h-3 text-[var(--text-muted)]" />
                          {collabCount}
                        </span>
                        <StatusTag label={p.status} showIcon={false} />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <PartnerFormModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </AppLayout>
  );
};
