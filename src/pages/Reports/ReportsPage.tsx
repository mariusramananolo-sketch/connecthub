import React, { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { formatDateFR, formatMGA, todayISO } from '../../utils/format';

type ReportType =
  | 'partners_directory'
  | 'relation_evolution'
  | 'interactions_history'
  | 'open_opportunities'
  | 'completed_introductions'
  | 'active_collaborations'
  | 'overdue_commitments'
  | 'periodic_activities';

const REPORT_LIST: { id: ReportType; title: string; description: string }[] = [
  {
    id: 'partners_directory',
    title: 'Répertoire des partenaires',
    description: 'Liste structurée des organisations, catégories, secteurs et contacts principaux.',
  },
  {
    id: 'relation_evolution',
    title: 'Évolution des relations',
    description: 'Synthèse par partenaire du niveau de collaboration, statut et volume d’interactions.',
  },
  {
    id: 'interactions_history',
    title: 'Historique des interactions',
    description: 'Relevé chronologique des réunions, appels, visites et échanges institutionnels.',
  },
  {
    id: 'open_opportunities',
    title: 'Opportunités ouvertes',
    description: 'Portefeuille des opportunités actives avec montants estimés en MGA et échéances.',
  },
  {
    id: 'completed_introductions',
    title: 'Mises en relation réalisées',
    description: 'Bilan des mises en relation abouties et résultats enregistrés.',
  },
  {
    id: 'active_collaborations',
    title: 'Collaborations en cours',
    description: 'Suivi des accords actifs, partenaires impliqués et taux d’avancement des jalons.',
  },
  {
    id: 'overdue_commitments',
    title: 'Engagements en retard',
    description: 'Actions non clôturées ayant dépassé la date limite prévue.',
  },
  {
    id: 'periodic_activities',
    title: 'Activités relationnelles par période',
    description: 'Vue consolidée des interactions, rencontres et nouveaux dossiers sur la période filtrée.',
  },
];

export const ReportsPage: React.FC = () => {
  const { state, notify } = useConnectHub();

  const [reportType, setReportType] = useState<ReportType>('partners_directory');
  const [dateFrom, setDateFrom] = useState('2026-01-01');
  const [dateTo, setDateTo] = useState('2026-12-31');
  const [categoryFilter, setCategoryFilter] = useState('Toutes');
  const [ownerFilter, setOwnerFilter] = useState('Tous');
  const [domainFilter, setDomainFilter] = useState('Tous');
  const [statusFilter, setStatusFilter] = useState('Tous');

  const reportData = useMemo(() => {
    const partnerMatches = (partnerId?: string) => {
      if (!partnerId) return categoryFilter === 'Toutes';
      const p = state.partners.find((x) => x.id === partnerId);
      if (!p) return false;
      if (categoryFilter !== 'Toutes' && p.category !== categoryFilter) return false;
      return true;
    };

    switch (reportType) {
      case 'partners_directory': {
        const rows = state.partners
          .filter((p) => {
            if (categoryFilter !== 'Toutes' && p.category !== categoryFilter) return false;
            if (ownerFilter !== 'Tous' && p.ownerId !== ownerFilter) return false;
            if (statusFilter !== 'Tous' && p.status !== statusFilter) return false;
            return true;
          })
          .map((p) => {
            const owner = state.team.find((m) => m.id === p.ownerId)?.fullName ?? '—';
            return [p.name, p.category, p.location, p.relationType, p.status, owner];
          });
        return {
          columns: ['Organisation', 'Catégorie', 'Localisation', 'Relation', 'Statut', 'Responsable'],
          rows,
        };
      }

      case 'relation_evolution': {
        const rows = state.partners
          .filter((p) => {
            if (categoryFilter !== 'Toutes' && p.category !== categoryFilter) return false;
            if (ownerFilter !== 'Tous' && p.ownerId !== ownerFilter) return false;
            if (statusFilter !== 'Tous' && p.status !== statusFilter) return false;
            return true;
          })
          .map((p) => {
            const intCount = state.interactions.filter(
              (i) => i.partnerId === p.id && i.date >= dateFrom && i.date <= dateTo
            ).length;
            const colCount = state.collaborations.filter((c) => c.partnerIds.includes(p.id)).length;
            return [
              p.name,
              p.collaborationLevel,
              p.status,
              String(intCount),
              String(colCount),
              formatDateFR(p.updatedAt),
            ];
          });
        return {
          columns: [
            'Partenaire',
            'Niveau',
            'Statut',
            'Interactions période',
            'Collaborations',
            'Dernière MAJ',
          ],
          rows,
        };
      }

      case 'interactions_history': {
        const rows = state.interactions
          .filter((i) => {
            if (i.date < dateFrom || i.date > dateTo) return false;
            if (!partnerMatches(i.partnerId)) return false;
            if (ownerFilter !== 'Tous' && i.ownerId !== ownerFilter) return false;
            return true;
          })
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((i) => [
            formatDateFR(i.date),
            i.type,
            i.title,
            state.partners.find((p) => p.id === i.partnerId)?.name ?? '—',
            state.team.find((m) => m.id === i.ownerId)?.fullName ?? '—',
          ]);
        return {
          columns: ['Date', 'Type', 'Titre', 'Partenaire', 'Responsable'],
          rows,
        };
      }

      case 'open_opportunities': {
        const rows = state.opportunities
          .filter((o) => {
            if (['Validée', 'Refusée', 'Clôturée'].includes(o.status)) return false;
            if (!partnerMatches(o.partnerId)) return false;
            if (ownerFilter !== 'Tous' && o.ownerId !== ownerFilter) return false;
            if (statusFilter !== 'Tous' && o.status !== statusFilter) return false;
            return true;
          })
          .map((o) => [
            o.title,
            state.partners.find((p) => p.id === o.partnerId)?.name ?? '—',
            o.status,
            o.priority,
            formatDateFR(o.dueDate),
            formatMGA(o.estimatedValueMGA),
          ]);
        return {
          columns: ['Opportunité', 'Partenaire', 'Statut', 'Priorité', 'Échéance', 'Valeur estimée'],
          rows,
        };
      }

      case 'completed_introductions': {
        const rows = state.introductions
          .filter((it) => {
            if (statusFilter !== 'Tous' && it.status !== statusFilter) return false;
            if (statusFilter === 'Tous' && it.status !== 'Réalisée') return false;
            if (ownerFilter !== 'Tous' && it.ownerId !== ownerFilter) return false;
            return true;
          })
          .map((it) => [
            it.title,
            state.partners.find((p) => p.id === it.requesterPartnerId)?.initials ?? '—',
            state.partners.find((p) => p.id === it.proposedPartnerId)?.initials ?? '—',
            it.status,
            it.outcome || '—',
          ]);
        return {
          columns: ['Mise en relation', 'Demandeur', 'Proposé', 'Statut', 'Résultat'],
          rows,
        };
      }

      case 'active_collaborations': {
        const rows = state.collaborations
          .filter((c) => {
            if (statusFilter !== 'Tous' && c.status !== statusFilter) return false;
            if (statusFilter === 'Tous' && c.status !== 'En cours') return false;
            if (domainFilter !== 'Tous' && c.domain !== domainFilter) return false;
            if (ownerFilter !== 'Tous' && c.ownerId !== ownerFilter) return false;
            return true;
          })
          .map((c) => {
            const done = c.milestones.filter((m) => m.completed).length;
            const pNames = c.partnerIds
              .map((pid) => state.partners.find((p) => p.id === pid)?.initials)
              .join(', ');
            return [
              c.name,
              c.domain,
              pNames,
              `${done}/${c.milestones.length}`,
              formatDateFR(c.endDate),
              c.status,
            ];
          });
        return {
          columns: ['Collaboration', 'Domaine', 'Partenaires', 'Jalons', 'Fin prévue', 'Statut'],
          rows,
        };
      }

      case 'overdue_commitments': {
        const today = todayISO();
        const rows = state.commitments
          .filter((com) => {
            if (com.status === 'Terminé' || com.status === 'Annulé') return false;
            if (com.dueDate >= today) return false;
            if (!partnerMatches(com.partnerId)) return false;
            if (ownerFilter !== 'Tous' && com.ownerId !== ownerFilter) return false;
            return true;
          })
          .map((com) => [
            com.title,
            state.partners.find((p) => p.id === com.partnerId)?.name ?? '—',
            state.team.find((m) => m.id === com.ownerId)?.fullName ?? '—',
            formatDateFR(com.dueDate),
            com.priority,
            com.status,
          ]);
        return {
          columns: ['Engagement', 'Partenaire', 'Responsable', 'Date limite', 'Priorité', 'Statut'],
          rows,
        };
      }

      case 'periodic_activities': {
        const items: string[][] = [];
        for (const i of state.interactions) {
          if (i.date >= dateFrom && i.date <= dateTo && partnerMatches(i.partnerId)) {
            items.push([
              formatDateFR(i.date),
              'Interaction',
              i.title,
              state.partners.find((p) => p.id === i.partnerId)?.name ?? '—',
            ]);
          }
        }
        for (const m of state.meetings) {
          if (m.date >= dateFrom && m.date <= dateTo) {
            items.push([
              formatDateFR(m.date),
              'Rencontre',
              m.title,
              m.location,
            ]);
          }
        }
        return {
          columns: ['Date', 'Catégorie activité', 'Intitulé', 'Contexte / Lieu'],
          rows: items,
        };
      }
    }
  }, [
    categoryFilter,
    dateFrom,
    dateTo,
    domainFilter,
    ownerFilter,
    reportType,
    state,
    statusFilter,
  ]);

  const currentMeta = REPORT_LIST.find((r) => r.id === reportType)!;

  const exportCSV = () => {
    const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const csvLines = [
      reportData.columns.map(escape).join(';'),
      ...reportData.rows.map((row) => row.map(escape).join(';')),
    ];
    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `connecthub_${reportType}_${todayISO()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify('Export CSV téléchargé');
  };

  const exportPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    doc.setFontSize(14);
    doc.text(`ConnectHub — ${currentMeta.title}`, 14, 16);
    doc.setFontSize(9);
    doc.setTextColor(90);
    doc.text(
      `${state.settings.organizationName} · Généré le ${formatDateFR(todayISO())} · Période ${formatDateFR(dateFrom)} au ${formatDateFR(dateTo)}`,
      14,
      22
    );

    let y = 30;
    const colWidth = Math.floor(268 / reportData.columns.length);

    doc.setFontSize(8.5);
    doc.setTextColor(40);
    doc.setFillColor(238, 244, 250);
    doc.rect(14, y - 5, 268, 7, 'F');
    reportData.columns.forEach((col, i) => {
      doc.text(col.slice(0, 24), 16 + i * colWidth, y);
    });
    y += 7;

    reportData.rows.forEach((row) => {
      if (y > 192) {
        doc.addPage();
        y = 18;
      }
      row.forEach((cell, i) => {
        doc.text(String(cell).slice(0, 30), 16 + i * colWidth, y);
      });
      y += 6;
    });

    doc.save(`connecthub_${reportType}_${todayISO()}.pdf`);
    notify('Export PDF généré et téléchargé');
  };

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
              Rapports &amp; Extractions
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Consultation et export CSV / PDF à partir des données opérationnelles de ConnectHub.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)] text-xs font-medium text-[var(--text-primary)]"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--status-success)]" />
              <span>Exporter CSV</span>
            </button>
            <button
              type="button"
              onClick={exportPDF}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exporter PDF</span>
            </button>
          </div>
        </div>

        {/* Report Selector Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {REPORT_LIST.map((r) => {
            const active = reportType === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setReportType(r.id);
                  setStatusFilter('Tous');
                }}
                className={`text-left p-3 rounded-[6px] border transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <FileText
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                    }`}
                  />
                  <span className="truncate">{r.title}</span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-1 line-clamp-2">
                  {r.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
          <div>
            <label className="block text-[11px] text-[var(--text-muted)] mb-1">Du</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full h-8 px-2 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[var(--text-muted)] mb-1">Au</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full h-8 px-2 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[var(--text-muted)] mb-1">
              Catégorie partenaire
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full h-8 px-2 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
            >
              <option value="Toutes">Toutes</option>
              {state.settings.partnerCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[var(--text-muted)] mb-1">Responsable</label>
            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              className="w-full h-8 px-2 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
            >
              <option value="Tous">Tous</option>
              {state.team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fullName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[var(--text-muted)] mb-1">
              Domaine collaboration
            </label>
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="w-full h-8 px-2 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
            >
              <option value="Tous">Tous</option>
              {state.settings.collaborationDomains.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[var(--text-muted)] mb-1">Statut</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-8 px-2 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
            >
              <option value="Tous">Par défaut / Tous</option>
              <option value="Actif">Actif</option>
              <option value="En cours">En cours</option>
              <option value="En préparation">En préparation</option>
              <option value="Réalisée">Réalisée</option>
              <option value="En discussion">En discussion</option>
              <option value="En négociation">En négociation</option>
            </select>
          </div>
        </div>

        {/* Report Table Output */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              {currentMeta.title}
            </span>
            <span className="text-xs text-[var(--text-muted)] tabular-nums">
              {reportData.rows.length} ligne{reportData.rows.length > 1 ? 's' : ''}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px] font-semibold text-[var(--text-muted)]">
                  {reportData.columns.map((col) => (
                    <th key={col} className="py-2.5 px-3.5 whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                {reportData.rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={reportData.columns.length}
                      className="py-10 text-center text-[var(--text-muted)]"
                    >
                      Aucune donnée ne correspond aux filtres sélectionnés pour ce rapport.
                    </td>
                  </tr>
                ) : (
                  reportData.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-[var(--bg-subtle)]">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="py-2.5 px-3.5 text-[var(--text-secondary)] tabular-nums"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
