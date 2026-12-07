import React, { useState } from 'react';
import { Sidebar } from '../navigation/Sidebar';
import { Topbar } from '../navigation/Topbar';
import { ToastContainer } from '../feedback/ToastContainer';
import { Modal } from '../feedback/Modal';
import { useConnectHub } from '../../context/ConnectHubContext';
import { LogIn, Mail, Phone, Building, ShieldAlert } from 'lucide-react';

interface AppLayoutProps {
  children: React.ReactNode;
  contextualAction?: {
    label: string;
    onClick: () => void;
  };
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children, contextualAction }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { currentUser, state, simulatedLoggedOut, setSimulatedLoggedOut } = useConnectHub();

  if (simulatedLoggedOut) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-[8px] p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center font-semibold text-sm">
              CH
            </div>
            <div>
              <h1 className="text-base font-semibold text-[var(--text-primary)]">
                Session simulée clôturée
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                ConnectHub — Environnement de démonstration
              </p>
            </div>
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Vous avez simulé la déconnexion de <strong>{currentUser.fullName}</strong>. Aucune authentification serveur réelle n’est active dans cette démonstration frontend ; vos modifications restent conservées dans le navigateur.
          </p>
          <button
            type="button"
            onClick={() => setSimulatedLoggedOut(false)}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs font-semibold transition-colors"
          >
            <LogIn className="w-4 h-4" />
            <span>Reprendre la session de démonstration</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenProfileModal={() => setProfileOpen(true)}
      />

      {/* Directly adjacent main container with tight proximity to sidebar and topbar */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenProfileModal={() => setProfileOpen(true)}
          contextualAction={contextualAction}
        />

        <main className="flex-1 px-2 py-2 md:px-3 md:py-2.5 min-w-0">
          <div className="max-w-[1600px] w-full">{children}</div>
        </main>

        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 md:px-4 py-2 text-xs text-[var(--text-muted)] flex flex-wrap items-center justify-between gap-2">
          <span>{state.settings.organizationName} · {state.settings.organizationCity}</span>
          <span>Démonstration interactive — Données fictives — Environnement de présentation</span>
        </footer>
      </div>

      {/* Profile Modal */}
      <Modal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title="Mon profil"
        subtitle="Compte utilisateur simulé pour la démonstration"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3.5 pb-4 border-b border-[var(--border-subtle)]">
            <img
              src={
                currentUser.avatarUrl ||
                '/src/assets/images/avatar_claire_razafindrakoto_1796422969973.jpg'
              }
              alt={currentUser.fullName}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-[8px] object-cover border border-[var(--border-strong)]"
            />
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {currentUser.fullName}
              </h3>
              <p className="text-xs text-[var(--accent)] font-medium">{currentUser.role}</p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">{currentUser.department}</p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
              <Mail className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
              <span>{currentUser.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
              <Phone className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
              <span className="tabular-nums">{currentUser.phone}</span>
            </div>
            <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
              <Building className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
              <span>{state.settings.organizationName}</span>
            </div>
          </div>

          <div className="p-3 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-start gap-2.5 text-[11px] text-[var(--text-muted)]">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[var(--status-info)]" />
            <span>
              Démonstration interactive — Données fictives — Environnement de présentation. Vous pouvez changer de profil actif depuis le module Équipe.
            </span>
          </div>
        </div>
      </Modal>

      <ToastContainer />
    </div>
  );
};
