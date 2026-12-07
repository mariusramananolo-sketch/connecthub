import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import {
  ArrowRight,
  CalendarClock,
  AlertCircle,
  UserX,
  Clock,
  FileCheck2,
  Plus,
} from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { PartnerFormModal } from '../../components/forms/PartnerFormModal';
import { InteractionFormModal } from '../../components/forms/InteractionFormModal';
import { formatDateFR, getDaysDifference, todayISO } from '../../utils/format';

export const OverviewPage: React.FC = () => {
  const { state } = useConnectHub();
  const navigate = useNavigate();

  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [interactionModalOpen, setInteractionModalOpen] = useState(false);

  const metrics = useMemo(() => {
    const activePartners = state.partners.filter((p) => p.status === 'Actif').length;
    const activeContacts = state.contacts.filter((c) => !c.archived).length;
    const activeCollaborations = state.collaborations.filter((c) => c.status === 'En cours').length;
    const openOpportunities = state.opportunities.filter(
      (o) => !['Validée', 'Refusée', 'Clôturée'].includes(o.status)
    ).length;
    const scheduledMeetings = state.meetings.filter((m) => m.status === 'Planifiée').length;

    return [
      { label: 'Partenaires actifs', value: activePartners, to: '/partenaires' },
      { label: 'Contacts enregistrés', value: activeContacts, to: '/contacts' },
      { label: 'Collaborations en cours', value: activeCollaborations, to: '/collaborations' },
      { label: 'Opportunités ouvertes', value: openOpportunities, to: '/opportunites' },
      { label: 'Rencontres programmées', value: scheduledMeetings, to: '/rencontres' },
    ];
  }, [state]);

  // 1. Évolution des interactions par mois
  const interactionsByMonth = useMemo(() => {
    const months = [
      { key: '2026-06', label: 'Juin' },
      { key: '2026-07', label: 'Juil.' },
      { key: '2026-08', label: 'Août' },
      { key: '2026-09', label: 'Sept.' },
      { key: '2026-10', label: 'Oct.' },
      { key: '2026-11', label: 'Nov.' },
      { key: '2026-12', label: 'Déc.' },
    ];
    return months.map((m) => ({
      mois: m.label,
      total: state.interactions.filter((i) => i.date.startsWith(m.key)).length,
    }));
  }, [state.interactions]);

  // 2. Répartition des partenaires par catégorie
  const partnersByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of state.partners) {
      if (p.status === 'Archivé') continue;
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({
        name: name.length > 26 ? `${name.slice(0, 24)}…` : name,
        fullName: name,
        total: count,
      }))
      .sort((a, b) => b.total - a.total);
  }, [state.partners]);

  // 3. État des collaborations
  const collaborationsByStatus = useMemo(() => {
    const order = ['En cours', 'En préparation', 'Suspendue', 'Terminée', 'Archivée'];
    const palette: Record<string, string> = {
      'En cours': '#4F7F63',
      'En préparation': '#B98245',
      Suspendue: '#6B88A2',
      Terminée: '#368FC4',
      Archivée: '#7D92A6',
    };
    return order
      .map((st) => ({
        name: st,
        value: state.collaborations.filter((c) => c.status === st).length,
        color: palette[st],
      }))
      .filter((d) => d.value > 0);
  }, [state.collaborations]);

  // 4. Évolution des opportunités par statut
  const opportunitiesPipeline = useMemo(() => {
    const stages = [
      'Identifiée',
      'À étudier',
      'En discussion',
      'En négociation',
      'Validée',
      'Refusée',
      'Clôturée',
    ];
    return stages.map((st) => ({
      statut: st,
      total: state.opportunities.filter((o) => o.status === st).length,
    }));
  }, [state.opportunities]);

  // Suivis prioritaires
  const partnersWithoutRecentInteraction = useMemo(() => {
    const refDate = todayISO();
    return state.partners
      .filter((p) => p.status === 'Actif' || p.status === 'En prospection')
      .map((p) => {
        const pInts = state.interactions
          .filter((i) => i.partnerId === p.id)
          .sort((a, b) => b.date.localeCompare(a.date));
        const lastDate = pInts[0]?.date ?? p.createdAt;
        const days = getDaysDifference(lastDate, refDate);
        return { partner: p, lastDate, days };
      })
      .filter((item) => item.days >= 45)
      .sort((a, b) => b.days - a.days)
      .slice(0, 5);
  }, [state.interactions, state.partners]);

  const dueCommitments = useMemo(() => {
    return state.commitments
      .filter((c) => c.status !== 'Terminé' && c.status !== 'Annulé')
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 5);
  }, [state.commitments]);

  const unassignedOpportunities = useMemo(() => {
    return state.opportunities.filter(
      (o) => !o.ownerId && !['Refusée', 'Clôturée'].includes(o.status)
    );
  }, [state.opportunities]);

  const pendingCollaborations = useMemo(() => {
    return state.collaborations.filter((c) => c.status === 'En préparation');
  }, [state.collaborations]);

  // Activité récente
  const recentActivities = useMemo(() => {
    const items: { id: string; date: string; kind: string; title: string; subtitle: string; to: string }[] = [];

    for (const p of state.partners.slice(0, 5)) {
      items.push({
        id: `act-p-${p.id}`,
        date: p.createdAt,
        kind: 'Partenaire',
        title: p.name,
        subtitle: `${p.category} · ${p.location}`,
        to: `/partenaires/${p.id}`,
      });
    }
    for (const m of state.meetings.filter((x) => x.status !== 'Annulée').slice(0, 5)) {
      items.push({
        id: `act-m-${m.id}`,
        date: m.date,
        kind: 'Rencontre',
        title: m.title,
        subtitle: `${m.type} · ${m.location}`,
        to: '/rencontres',
      });
    }
    for (const o of state.opportunities.slice(0, 5)) {
      items.push({
        id: `act-o-${o.id}`,
        date: o.createdAt,
        kind: 'Opportunité',
        title: o.title,
        subtitle: `${o.status} · ${o.category}`,
        to: '/opportunites',
      });
    }
    for (const c of state.collaborations.slice(0, 5)) {
      items.push({
        id: `act-c-${c.id}`,
        date: c.startDate,
        kind: 'Collaboration',
        title: c.name,
        subtitle: `${c.status} · ${c.domain}`,
        to: `/collaborations/${c.id}`,
      });
    }

    return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
  }, [state.collaborations, state.meetings, state.opportunities, state.partners]);

  const upcomingMeetings = useMemo(() => {
    return state.meetings
      .filter((m) => m.status === 'Planifiée' && m.date >= todayISO())
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
      .slice(0, 5);
  }, [state.meetings]);

  return (
    <AppLayout
      contextualAction={{
        label: 'Nouvelle interaction',
        onClick: () => setInteractionModalOpen(true),
      }}
    >
      <div className="space-y-4">
        {/* Page Header */}
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
              Vue d&apos;ensemble
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Pilotez vos relations et suivez vos collaborations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPartnerModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Ajouter un partenaire</span>
            </button>
          </div>
        </div>

        {/* Key Calculated Indicators Strip */}
        <section aria-label="Indicateurs clés" className="surface-panel grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)] overflow-hidden">
          {metrics.map((m) => (
            <Link
              key={m.label}
              to={m.to}
              className="px-4 py-3.5 hover:bg-[var(--bg-subtle)] transition-colors flex flex-col justify-between"
            >
              <span className="text-xs text-[var(--text-muted)]">{m.label}</span>
              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <span className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
                  {m.value}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              </div>
            </Link>
          ))}
        </section>

        {/* Priority Follow-ups Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Suivis prioritaires
            </h2>
            <span className="text-[11px] text-[var(--text-muted)]">
              Points d&apos;attention opérationnels calculés en temps réel
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 1. Partenaires sans interaction récente */}
            <div className="surface-panel overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[var(--status-warning)]" />
                  <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                    Partenaires sans interaction récente (&ge; 45 j)
                  </h3>
                </div>
                <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
                  {partnersWithoutRecentInteraction.length}
                </span>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {partnersWithoutRecentInteraction.length === 0 ? (
                  <p className="px-4 py-5 text-xs text-[var(--text-muted)]">
                    Tous les partenaires actifs ont fait l’objet d’un suivi récent.
                  </p>
                ) : (
                  partnersWithoutRecentInteraction.map(({ partner, lastDate, days }) => (
                    <Link
                      key={partner.id}
                      to={`/partenaires/${partner.id}`}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[var(--bg-subtle)] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                          {partner.name}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">
                          {partner.category} · Dernier contact le {formatDateFR(lastDate)}
                        </div>
                      </div>
                      <span className="text-xs font-medium text-[var(--status-warning)] tabular-nums shrink-0">
                        {days} j
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </div>

            {/* 2. Engagements arrivant à échéance */}
            <div className="surface-panel overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-[var(--status-danger)]" />
                  <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                    Engagements arrivant à échéance
                  </h3>
                </div>
                <Link to="/engagements" className="text-[11px] text-[var(--accent)] hover:underline">
                  Tout voir
                </Link>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {dueCommitments.map((com) => {
                  const partner = state.partners.find((p) => p.id === com.partnerId);
                  const overdue = com.dueDate < todayISO();
                  return (
                    <div
                      key={com.id}
                      onClick={() => navigate('/engagements')}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                          {com.title}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">
                          {partner?.name ?? 'Partenaire'} · Échéance {formatDateFR(com.dueDate)}
                        </div>
                      </div>
                      <StatusTag
                        label={overdue ? 'En retard' : com.status}
                        tone={overdue ? 'danger' : undefined}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Opportunités sans responsable */}
            <div className="surface-panel overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserX className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                    Opportunités sans responsable
                  </h3>
                </div>
                <Link to="/opportunites" className="text-[11px] text-[var(--accent)] hover:underline">
                  Affecter
                </Link>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {unassignedOpportunities.length === 0 ? (
                  <p className="px-4 py-5 text-xs text-[var(--text-muted)]">
                    Toutes les opportunités actives ont un responsable interne assigné.
                  </p>
                ) : (
                  unassignedOpportunities.map((opp) => {
                    const partner = state.partners.find((p) => p.id === opp.partnerId);
                    return (
                      <Link
                        key={opp.id}
                        to="/opportunites"
                        className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[var(--bg-subtle)] transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                            {opp.title}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] truncate">
                            {partner?.name} · {opp.category}
                          </div>
                        </div>
                        <StatusTag label={opp.status} />
                      </Link>
                    );
                  })
                )}
              </div>
            </div>

            {/* 4. Collaborations en attente de validation */}
            <div className="surface-panel overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="w-3.5 h-3.5 text-[var(--status-info)]" />
                  <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                    Collaborations en attente de validation
                  </h3>
                </div>
                <Link to="/collaborations" className="text-[11px] text-[var(--accent)] hover:underline">
                  Ouvrir
                </Link>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {pendingCollaborations.length === 0 ? (
                  <p className="px-4 py-5 text-xs text-[var(--text-muted)]">
                    Aucune collaboration en attente de validation.
                  </p>
                ) : (
                  pendingCollaborations.map((col) => (
                    <Link
                      key={col.id}
                      to={`/collaborations/${col.id}`}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[var(--bg-subtle)] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                          {col.name}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">
                          {col.partnerIds.length} partenaires · {col.domain}
                        </div>
                      </div>
                      <StatusTag label={col.status} />
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 4 Analytical Charts */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Chart 1: Interactions par mois */}
          <div className="surface-panel p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                Évolution des interactions par mois
              </h3>
              <span className="text-[11px] text-[var(--text-muted)]">2e semestre 2026</span>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={interactionsByMonth} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis dataKey="mois" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-strong)',
                      borderRadius: 6,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="total" name="Interactions" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Répartition des partenaires par catégorie */}
          <div className="surface-panel p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                Répartition des partenaires par catégorie
              </h3>
              <span className="text-[11px] text-[var(--text-muted)]">Hors archivés</span>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={partnersByCategory}
                  layout="vertical"
                  margin={{ top: 2, right: 16, left: 8, bottom: 2 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={150}
                    tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val: unknown) => [String(val), 'Partenaires']}
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-strong)',
                      borderRadius: 6,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="total" fill="#4E88B4" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: État des collaborations */}
          <div className="surface-panel p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                État des collaborations
              </h3>
              <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                {state.collaborations.length} dossiers
              </span>
            </div>
            <div className="h-56 flex items-center">
              <div className="w-1/2 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={collaborationsByStatus}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={44}
                      outerRadius={76}
                      paddingAngle={2}
                    >
                      {collaborationsByStatus.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-strong)',
                        borderRadius: 6,
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-1/2 space-y-2 pl-2">
                {collaborationsByStatus.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-[var(--text-secondary)] truncate">{item.name}</span>
                    </div>
                    <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chart 4: Évolution des opportunités */}
          <div className="surface-panel p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                Évolution des opportunités par stade
              </h3>
              <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                {state.opportunities.length} opportunités
              </span>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={opportunitiesPipeline} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis dataKey="statut" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-strong)',
                      borderRadius: 6,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="total" name="Opportunités" fill="#5FAAD6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Recent Activity & Upcoming Meetings */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Activité récente */}
          <div className="surface-panel overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">Activité récente</h3>
              <span className="text-[11px] text-[var(--text-muted)]">Mouvements récents</span>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {recentActivities.map((act) => (
                <Link
                  key={act.id}
                  to={act.to}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[var(--bg-subtle)] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-medium text-[var(--accent)] shrink-0">{act.kind}</span>
                      <span className="text-[var(--text-muted)]">·</span>
                      <span className="font-medium text-[var(--text-primary)] truncate">
                        {act.title}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                      {act.subtitle}
                    </div>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)] tabular-nums shrink-0">
                    {formatDateFR(act.date)}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Prochaines rencontres */}
          <div className="surface-panel overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-3.5 h-3.5 text-[var(--accent)]" />
                <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                  Prochaines rencontres
                </h3>
              </div>
              <Link to="/rencontres" className="text-[11px] text-[var(--accent)] hover:underline">
                Agenda complet
              </Link>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {upcomingMeetings.length === 0 ? (
                <p className="px-4 py-5 text-xs text-[var(--text-muted)]">
                  Aucune rencontre programmée à venir.
                </p>
              ) : (
                upcomingMeetings.map((mtg) => {
                  const partnerNames = mtg.partnerIds
                    .map((pid) => state.partners.find((p) => p.id === pid)?.initials)
                    .filter(Boolean)
                    .join(', ');
                  return (
                    <Link
                      key={mtg.id}
                      to="/rencontres"
                      className="flex items-start justify-between gap-3 px-4 py-2.5 hover:bg-[var(--bg-subtle)] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                          {mtg.title}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                          {mtg.type} · {mtg.location} · {partnerNames}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                          {formatDateFR(mtg.date)}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                          {mtg.time}
                        </div>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </section>
      </div>

      <PartnerFormModal open={partnerModalOpen} onClose={() => setPartnerModalOpen(false)} />
      <InteractionFormModal
        open={interactionModalOpen}
        onClose={() => setInteractionModalOpen(false)}
      />
    </AppLayout>
  );
};
