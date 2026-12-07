import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Edit3, Mail, MapPin, Phone, Save } from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { ContactFormModal } from '../../components/forms/ContactFormModal';
import { formatDateFR } from '../../utils/format';

export const ContactDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, saveContact } = useConnectHub();

  const contact = state.contacts.find((c) => c.id === id);
  const partner = state.partners.find((p) => p.id === contact?.partnerId);

  const [editModal, setEditModal] = useState(false);
  const [notesDraft, setNotesDraft] = useState(contact?.notes ?? '');

  useEffect(() => {
    setNotesDraft(contact?.notes ?? '');
  }, [contact?.id, contact?.notes]);

  const interactions = useMemo(
    () =>
      state.interactions
        .filter((i) => id && i.contactIds.includes(id))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [id, state.interactions]
  );

  const meetings = useMemo(
    () =>
      state.meetings
        .filter((m) => id && m.participantIds.includes(id))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [id, state.meetings]
  );

  const opportunities = useMemo(
    () => state.opportunities.filter((o) => id && o.contactIds.includes(id)),
    [id, state.opportunities]
  );

  const collaborations = useMemo(
    () => state.collaborations.filter((c) => id && c.contactIds.includes(id)),
    [id, state.collaborations]
  );

  if (!contact) {
    return (
      <AppLayout>
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-8 text-center space-y-3">
          <p className="text-sm font-medium text-[var(--text-primary)]">Contact introuvable.</p>
          <button
            type="button"
            onClick={() => navigate('/contacts')}
            className="px-4 py-2 text-xs font-medium rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)]"
          >
            Retour aux contacts
          </button>
        </div>
      </AppLayout>
    );
  }

  const handleSaveNotes = () => {
    saveContact({
      ...contact,
      notes: notesDraft,
    });
  };

  return (
    <AppLayout>
      <div className="space-y-4">
        <Link
          to="/contacts"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour à l&apos;annuaire des contacts</span>
        </Link>

        {/* Header */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-5 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-lg font-semibold text-[var(--text-primary)]">
                {contact.fullName}
              </h1>
              {contact.isPrimary && <StatusTag label="Contact principal" tone="accent" />}
              {contact.archived && <StatusTag label="Archivé" />}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {contact.role} · {contact.expertise}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                {contact.email}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="w-3.5 h-3.5" />
                {contact.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {contact.location}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[var(--border-strong)] text-xs font-medium hover:bg-[var(--bg-muted)]"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Modifier</span>
          </button>
        </div>

        {/* Linked Organization + Notes */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-4 space-y-2.5">
            <h2 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
              Organisation associée
            </h2>
            {partner ? (
              <div className="space-y-2">
                <Link
                  to={`/partenaires/${partner.id}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:underline"
                >
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span>{partner.name}</span>
                </Link>
                <div className="text-xs text-[var(--text-secondary)]">
                  {partner.category} · {partner.sector}
                </div>
                <div className="text-xs text-[var(--text-muted)]">{partner.location}</div>
              </div>
            ) : (
              <div className="text-xs text-[var(--text-secondary)]">
                <p className="font-medium text-[var(--text-primary)]">Intervenant indépendant</p>
                <p className="mt-1 text-[var(--text-muted)]">{contact.independentRelation}</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                Notes de suivi
              </h2>
              <button
                type="button"
                onClick={handleSaveNotes}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-[4px] bg-[var(--accent)] text-[var(--accent-fg)]"
              >
                <Save className="w-3 h-3" />
                <span>Enregistrer la note</span>
              </button>
            </div>
            <textarea
              rows={3}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              className="w-full p-2.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        {/* Relational Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Interactions */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                Historique des interactions ({interactions.length})
              </h3>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {interactions.length === 0 ? (
                <p className="p-4 text-xs text-[var(--text-muted)]">Aucune interaction associée.</p>
              ) : (
                interactions.map((i) => (
                  <div key={i.id} className="px-4 py-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[var(--text-primary)]">{i.title}</span>
                      <span className="text-[var(--text-muted)] tabular-nums">
                        {formatDateFR(i.date)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{i.summary}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Rencontres */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                Rencontres ({meetings.length})
              </h3>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {meetings.length === 0 ? (
                <p className="p-4 text-xs text-[var(--text-muted)]">Aucune rencontre associée.</p>
              ) : (
                meetings.map((m) => (
                  <Link
                    key={m.id}
                    to="/rencontres"
                    className="px-4 py-2.5 flex items-center justify-between gap-2 hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                        {m.title}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {formatDateFR(m.date)} · {m.time} · {m.location}
                      </div>
                    </div>
                    <StatusTag label={m.status} />
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Opportunités liées */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                Opportunités liées ({opportunities.length})
              </h3>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {opportunities.length === 0 ? (
                <p className="p-4 text-xs text-[var(--text-muted)]">Aucune opportunité liée.</p>
              ) : (
                opportunities.map((o) => (
                  <Link
                    key={o.id}
                    to="/opportunites"
                    className="px-4 py-2.5 flex items-center justify-between gap-2 hover:bg-[var(--bg-subtle)]"
                  >
                    <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                      {o.title}
                    </span>
                    <StatusTag label={o.status} />
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Collaborations concernées */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                Collaborations concernées ({collaborations.length})
              </h3>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {collaborations.length === 0 ? (
                <p className="p-4 text-xs text-[var(--text-muted)]">Aucune collaboration liée.</p>
              ) : (
                collaborations.map((col) => (
                  <Link
                    key={col.id}
                    to={`/collaborations/${col.id}`}
                    className="px-4 py-2.5 flex items-center justify-between gap-2 hover:bg-[var(--bg-subtle)]"
                  >
                    <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                      {col.name}
                    </span>
                    <StatusTag label={col.status} />
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <ContactFormModal
        open={editModal}
        onClose={() => setEditModal(false)}
        editingContact={contact}
      />
    </AppLayout>
  );
};
