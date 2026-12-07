import React, { useEffect, useState } from 'react';
import { Monitor, Moon, RotateCcw, Save, Sun } from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { ThemePreference } from '../../types';

export const SettingsPage: React.FC = () => {
  const { state, updateSettings, setTheme, resetDemoData } = useConnectHub();

  const [orgName, setOrgName] = useState(state.settings.organizationName);
  const [orgSubtitle, setOrgSubtitle] = useState(state.settings.organizationSubtitle);
  const [orgCity, setOrgCity] = useState(state.settings.organizationCity);
  const [orgEmail, setOrgEmail] = useState(state.settings.organizationEmail);

  const [partnerCats, setPartnerCats] = useState(state.settings.partnerCategories.join('\n'));
  const [interactionTypes, setInteractionTypes] = useState(
    state.settings.interactionTypes.join('\n')
  );
  const [opportunityCats, setOpportunityCats] = useState(
    state.settings.opportunityCategories.join('\n')
  );
  const [collabDomains, setCollabDomains] = useState(
    state.settings.collaborationDomains.join('\n')
  );

  useEffect(() => {
    setOrgName(state.settings.organizationName);
    setOrgSubtitle(state.settings.organizationSubtitle);
    setOrgCity(state.settings.organizationCity);
    setOrgEmail(state.settings.organizationEmail);
    setPartnerCats(state.settings.partnerCategories.join('\n'));
    setInteractionTypes(state.settings.interactionTypes.join('\n'));
    setOpportunityCats(state.settings.opportunityCategories.join('\n'));
    setCollabDomains(state.settings.collaborationDomains.join('\n'));
  }, [state.settings]);

  const [resetConfirm, setResetConfirm] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = (txt: string) =>
      txt
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

    updateSettings({
      organizationName: orgName.trim() || state.settings.organizationName,
      organizationSubtitle: orgSubtitle.trim(),
      organizationCity: orgCity.trim(),
      organizationEmail: orgEmail.trim(),
      partnerCategories: clean(partnerCats),
      interactionTypes: clean(interactionTypes),
      opportunityCategories: clean(opportunityCats),
      collaborationDomains: clean(collabDomains),
    });
  };

  const inputCls =
    'w-full px-3 py-1.5 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]';

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
              Paramètres &amp; Référentiels
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Configuration de l’organisation fictive, des listes de référence et des préférences d’affichage.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setResetConfirm(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[var(--border-strong)] text-xs font-medium text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Réinitialiser les données de démo</span>
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Theme & Display */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-5 space-y-3">
            <h2 className="text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wider">
              Apparence &amp; Thème
            </h2>
            <div className="flex flex-wrap items-center gap-2.5">
              {(
                [
                  { value: 'light', label: 'Mode clair', icon: Sun },
                  { value: 'dark', label: 'Mode sombre', icon: Moon },
                  { value: 'system', label: 'Système', icon: Monitor },
                ] as {
                  value: ThemePreference;
                  label: string;
                  icon: React.ComponentType<{ className?: string }>;
                }[]
              ).map((opt) => {
                const Icon = opt.icon;
                const active = state.settings.theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTheme(opt.value)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[6px] border text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                        : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Organization Info */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-5 space-y-3">
            <h2 className="text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wider">
              Informations de l&apos;organisation
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Nom de l’organisation
                </label>
                <input
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Sous-titre / Cellule
                </label>
                <input
                  type="text"
                  value={orgSubtitle}
                  onChange={(e) => setOrgSubtitle(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Localisation
                </label>
                <input
                  type="text"
                  value={orgCity}
                  onChange={(e) => setOrgCity(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Email de coordination
                </label>
                <input
                  type="email"
                  value={orgEmail}
                  onChange={(e) => setOrgEmail(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Taxonomies */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-4 space-y-2">
              <label className="block text-xs font-semibold text-[var(--text-primary)]">
                Catégories de partenaires (une par ligne)
              </label>
              <textarea
                rows={6}
                value={partnerCats}
                onChange={(e) => setPartnerCats(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-4 space-y-2">
              <label className="block text-xs font-semibold text-[var(--text-primary)]">
                Types d&apos;interactions (un par ligne)
              </label>
              <textarea
                rows={6}
                value={interactionTypes}
                onChange={(e) => setInteractionTypes(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-4 space-y-2">
              <label className="block text-xs font-semibold text-[var(--text-primary)]">
                Types d&apos;opportunités (un par ligne)
              </label>
              <textarea
                rows={6}
                value={opportunityCats}
                onChange={(e) => setOpportunityCats(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] p-4 space-y-2">
              <label className="block text-xs font-semibold text-[var(--text-primary)]">
                Domaines de collaboration (un par ligne)
              </label>
              <textarea
                rows={6}
                value={collabDomains}
                onChange={(e) => setCollabDomains(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs font-medium"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Enregistrer les paramètres</span>
            </button>
          </div>
        </form>
      </div>

      <ConfirmDialog
        open={resetConfirm}
        onClose={() => setResetConfirm(false)}
        onConfirm={resetDemoData}
        title="Réinitialiser les données de démonstration ?"
        description="Toutes les modifications enregistrées localement dans votre navigateur seront remplacées par le jeu de données initial de ConnectHub."
        confirmLabel="Réinitialiser"
      />
    </AppLayout>
  );
};
