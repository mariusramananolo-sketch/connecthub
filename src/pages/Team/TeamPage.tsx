import React, { useState } from 'react';
import { Mail, Phone, Plus, UserCheck } from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { Modal } from '../../components/feedback/Modal';
import { TeamRole } from '../../types';

const ROLES: TeamRole[] = [
  'Responsable des partenariats',
  'Chargé de relations institutionnelles',
  'Coordinateur',
  'Responsable de programme',
  'Administrateur',
];

export const TeamPage: React.FC = () => {
  const { state, currentUser, setCurrentUser, addTeamMember } = useConnectHub();

  const [modalOpen, setModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<TeamRole>('Chargé de relations institutionnelles');
  const [department, setDepartment] = useState('Relations Institutionnelles');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    addTeamMember({
      fullName: fullName.trim(),
      role,
      department: department.trim(),
      email: email.trim(),
      phone: phone.trim() || '+261 34 00 000 00',
    });
    setFullName('');
    setEmail('');
    setPhone('');
    setModalOpen(false);
  };

  return (
    <AppLayout
      contextualAction={{
        label: 'Ajouter un membre',
        onClick: () => setModalOpen(true),
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
              Équipe interne
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Membres habilités au suivi des partenaires, opportunités et collaborations (gestion illustrative des rôles).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs font-medium whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter un membre</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.team.map((member) => {
            const partnerCount = state.partners.filter((p) => p.ownerId === member.id).length;
            const oppCount = state.opportunities.filter((o) => o.ownerId === member.id).length;
            const colCount = state.collaborations.filter((c) => c.ownerId === member.id).length;
            const isCurrent = member.id === currentUser.id;

            return (
              <div
                key={member.id}
                className={`bg-[var(--bg-surface)] border rounded-[8px] p-4 flex flex-col justify-between gap-4 ${
                  isCurrent ? 'border-[var(--accent)]' : 'border-[var(--border-subtle)]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {member.avatarUrl ? (
                        <img
                          src={member.avatarUrl}
                          alt={member.fullName}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-[8px] object-cover border border-[var(--border-strong)] shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-[8px] bg-[var(--bg-beige)] border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-center text-xs font-semibold shrink-0">
                          {member.initials}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                          {member.fullName}
                        </div>
                        <div className="text-xs text-[var(--accent)] font-medium truncate">
                          {member.role}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">
                          {member.department}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-[var(--text-secondary)]">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                      <span className="truncate">{member.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                      <span className="tabular-nums">{member.phone}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 border border-[var(--border-subtle)] rounded-[6px] bg-[var(--bg-subtle)] divide-x divide-[var(--border-subtle)] text-center py-2">
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                        {partnerCount}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">Partenaires</div>
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                        {oppCount}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">Opportunités</div>
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                        {colCount}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">Collaborations</div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                  {isCurrent ? (
                    <StatusTag label="Session active" tone="success" />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCurrentUser(member.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Basculer sur ce profil</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Ajouter un membre à l’équipe"
        subtitle="Attribution illustrative pour la répartition des portefeuilles"
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-3.5 py-2 text-xs font-medium rounded-[6px] border border-[var(--border-strong)] text-[var(--text-secondary)]"
            >
              Annuler
            </button>
            <button
              type="submit"
              form="team-form"
              className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)]"
            >
              Ajouter
            </button>
          </>
        }
      >
        <form id="team-form" onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-medium text-[var(--text-secondary)] mb-1">
              Nom complet *
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-1.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
              required
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)] mb-1">Fonction</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as TeamRole)}
              className="w-full px-3 py-1.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)] mb-1">
              Direction / Pôle
            </label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-1.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)] mb-1">Email *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-1.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
              required
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)] mb-1">
              Téléphone
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-1.5 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
            />
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
};
