import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Landmark,
  Users,
  MessageSquareText,
  Lightbulb,
  GitMerge,
  Handshake,
  CheckSquare,
  CalendarClock,
  Sparkles,
  CalendarDays,
  FolderOpen,
  BarChart3,
  UserCog,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronUp,
  User,
  SlidersHorizontal,
  LogOut,
  X,
} from 'lucide-react';
import { useConnectHub } from '../../context/ConnectHubContext';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenProfileModal: () => void;
}

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'PILOTAGE',
    items: [
      { label: "Vue d'ensemble", to: '/', icon: LayoutDashboard },
      { label: 'Partenaires', to: '/partenaires', icon: Building2 },
      { label: 'Organisations', to: '/organisations', icon: Landmark },
    ],
  },
  {
    title: 'RELATIONS',
    items: [
      { label: 'Contacts', to: '/contacts', icon: Users },
      { label: 'Interactions', to: '/interactions', icon: MessageSquareText },
      { label: 'Opportunités', to: '/opportunites', icon: Lightbulb },
    ],
  },
  {
    title: 'COLLABORATION',
    items: [
      { label: 'Mises en relation', to: '/mises-en-relation', icon: GitMerge },
      { label: 'Collaborations', to: '/collaborations', icon: Handshake },
      { label: 'Engagements', to: '/engagements', icon: CheckSquare },
    ],
  },
  {
    title: 'ACTIVITÉS',
    items: [
      { label: 'Rencontres', to: '/rencontres', icon: CalendarClock },
      { label: 'Événements', to: '/evenements', icon: Sparkles },
      { label: 'Calendrier', to: '/calendrier', icon: CalendarDays },
    ],
  },
  {
    title: 'ADMINISTRATION',
    items: [
      { label: 'Documents', to: '/documents', icon: FolderOpen },
      { label: 'Rapports', to: '/rapports', icon: BarChart3 },
      { label: 'Équipe', to: '/equipe', icon: UserCog },
      { label: 'Paramètres', to: '/parametres', icon: Settings },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenProfileModal,
}) => {
  const { currentUser, setSimulatedLoggedOut } = useConnectHub();
  const [menuOpen, setMenuOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const sidebarContent = (isMobile: boolean) => {
    const isCompact = collapsed && !isMobile;

    return (
      <div className="flex flex-col h-full bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] select-none">
        {/* Brand Header */}
        <div
          className={`flex items-center justify-between gap-2 px-3 py-3 border-b border-[var(--border-subtle)] ${
            isCompact ? 'justify-center px-2' : ''
          }`}
        >
          <NavLink
            to="/"
            onClick={isMobile ? onCloseMobile : undefined}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="w-8 h-8 rounded-[6px] bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <circle cx="7" cy="12" r="3" />
                <circle cx="17" cy="7" r="3" />
                <circle cx="17" cy="17" r="3" />
                <path d="M9.8 10.6 14.2 8.4" />
                <path d="M9.8 13.4 14.2 15.6" />
              </svg>
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <div className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight truncate">
                  ConnectHub
                </div>
                <div className="text-[11px] text-[var(--text-muted)] leading-tight truncate mt-0.5">
                  Partnership &amp; Relationship Management
                </div>
              </div>
            )}
          </NavLink>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Fermer le menu"
              className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            !isCompact && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Rétracter la barre latérale"
                aria-label="Rétracter la barre latérale"
                className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {isCompact && !isMobile && (
          <div className="flex justify-center py-2 border-b border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Déplier la barre latérale"
              aria-label="Déplier la barre latérale"
              className="p-1.5 rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-2 py-2.5 space-y-3.5" aria-label="Navigation principale">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              {!isCompact ? (
                <div className="px-2.5 mb-1 text-[11px] font-semibold tracking-[0.06em] text-[var(--text-muted)]">
                  {group.title}
                </div>
              ) : (
                <div className="mx-2 mb-1.5 border-t border-[var(--border-subtle)]" />
              )}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/'}
                        onClick={isMobile ? onCloseMobile : undefined}
                        title={isCompact ? item.label : undefined}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-2.5 py-1.5 text-[13.5px] rounded-[6px] transition-colors whitespace-nowrap border ${
                            isCompact ? 'justify-center px-2' : ''
                          } ${
                            isActive
                              ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/25 font-semibold'
                              : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {!isCompact && <span className="truncate">{item.label}</span>}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* User Profile Footer */}
        <div
          ref={menuRef}
          className="relative border-t border-[var(--border-subtle)] p-2 bg-[var(--bg-subtle)]"
        >
          {menuOpen && (
            <div
              className={`absolute bottom-full mb-1.5 bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-[6px] py-1 z-40 ${
                isCompact ? 'left-2 w-56' : 'left-2 right-2'
              }`}
              role="menu"
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenProfileModal();
                  if (isMobile) onCloseMobile();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] text-left"
                role="menuitem"
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span>Mon profil</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/parametres?tab=preferences');
                  if (isMobile) onCloseMobile();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] text-left"
                role="menuitem"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                <span>Préférences</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/parametres');
                  if (isMobile) onCloseMobile();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] text-left"
                role="menuitem"
              >
                <Settings className="w-3.5 h-3.5 shrink-0" />
                <span>Paramètres</span>
              </button>
              <div className="my-1 border-t border-[var(--border-subtle)]" />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setSimulatedLoggedOut(true);
                  if (isMobile) onCloseMobile();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)] text-left"
                role="menuitem"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Déconnexion simulée</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className={`w-full flex items-center gap-2.5 p-1.5 rounded-[6px] hover:bg-[var(--bg-muted)] transition-colors text-left ${
              isCompact ? 'justify-center' : ''
            }`}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            {!imgError ? (
              <img
                src={
                  currentUser.avatarUrl ||
                  '/src/assets/images/avatar_claire_razafindrakoto_1796422969973.jpg'
                }
                alt={currentUser.fullName}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-9 h-9 rounded-[8px] object-cover border border-[var(--border-strong)] shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-[8px] bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/25 flex items-center justify-center text-xs font-semibold shrink-0">
                {currentUser.initials}
              </div>
            )}

            {!isCompact && (
              <>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                    {currentUser.fullName}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate">
                    {currentUser.role}
                  </div>
                </div>
                <ChevronUp
                  className={`w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 transition-transform ${
                    menuOpen ? 'rotate-180' : ''
                  }`}
                />
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop persistent sidebar directly flush to content */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-150 ${
          collapsed ? 'w-[62px]' : 'w-[238px]'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile / Tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[264px] max-w-[85vw] h-full z-10">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
