import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  Menu,
  Monitor,
  Moon,
  Plus,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useConnectHub } from '../../context/ConnectHubContext';
import { ThemePreference } from '../../types';
import { formatDateFR } from '../../utils/format';

interface TopbarProps {
  onOpenMobileMenu: () => void;
  onOpenProfileModal: () => void;
  contextualAction?: {
    label: string;
    onClick: () => void;
  };
}

interface SearchResultItem {
  id: string;
  type: 'Partenaire' | 'Contact' | 'Interaction' | 'Opportunité' | 'Collaboration' | 'Mise en relation';
  title: string;
  subtitle: string;
  route: string;
}

const ROUTE_LABELS: Record<string, string> = {
  '': "Vue d'ensemble",
  partenaires: 'Partenaires',
  organisations: 'Organisations',
  contacts: 'Contacts',
  interactions: 'Interactions',
  opportunites: 'Opportunités',
  'mises-en-relation': 'Mises en relation',
  collaborations: 'Collaborations',
  engagements: 'Engagements',
  rencontres: 'Rencontres',
  evenements: 'Événements',
  calendrier: 'Calendrier',
  documents: 'Documents',
  rapports: 'Rapports',
  equipe: 'Équipe',
  parametres: 'Paramètres',
};

export const Topbar: React.FC<TopbarProps> = ({
  onOpenMobileMenu,
  onOpenProfileModal,
  contextualAction,
}) => {
  const { state, currentUser, setTheme, markNotificationRead, markAllNotificationsRead } =
    useConnectHub();
  const location = useLocation();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (themeRef.current && !themeRef.current.contains(e.target as Node)) {
        setThemeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const breadcrumbs = useMemo(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    if (segments.length === 0) {
      return [{ label: "Vue d'ensemble", to: '/' }];
    }
    const items: { label: string; to: string }[] = [{ label: 'Accueil', to: '/' }];
    const first = segments[0];
    items.push({
      label: ROUTE_LABELS[first] ?? first,
      to: `/${first}`,
    });

    if (segments[1]) {
      let detailLabel = segments[1];
      if (first === 'partenaires') {
        detailLabel = state.partners.find((p) => p.id === segments[1])?.name ?? 'Fiche partenaire';
      } else if (first === 'contacts') {
        detailLabel = state.contacts.find((c) => c.id === segments[1])?.fullName ?? 'Fiche contact';
      } else if (first === 'collaborations') {
        detailLabel =
          state.collaborations.find((c) => c.id === segments[1])?.name ?? 'Fiche collaboration';
      } else if (first === 'mises-en-relation') {
        detailLabel =
          state.introductions.find((i) => i.id === segments[1])?.title ?? 'Dossier mise en relation';
      }
      items.push({ label: detailLabel, to: location.pathname });
    }
    return items;
  }, [location.pathname, state.collaborations, state.contacts, state.introductions, state.partners]);

  const searchResults = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const results: SearchResultItem[] = [];

    for (const p of state.partners) {
      if (
        p.name.toLowerCase().includes(q) ||
        p.sector.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      ) {
        results.push({
          id: p.id,
          type: 'Partenaire',
          title: p.name,
          subtitle: `${p.category} · ${p.location}`,
          route: `/partenaires/${p.id}`,
        });
      }
    }

    for (const c of state.contacts) {
      if (
        c.fullName.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.expertise.toLowerCase().includes(q)
      ) {
        const org = state.partners.find((p) => p.id === c.partnerId)?.name ?? 'Indépendant';
        results.push({
          id: c.id,
          type: 'Contact',
          title: c.fullName,
          subtitle: `${c.role} · ${org}`,
          route: `/contacts/${c.id}`,
        });
      }
    }

    for (const i of state.interactions) {
      if (i.title.toLowerCase().includes(q) || i.subject.toLowerCase().includes(q)) {
        const org = state.partners.find((p) => p.id === i.partnerId)?.name ?? '';
        results.push({
          id: i.id,
          type: 'Interaction',
          title: i.title,
          subtitle: `${i.type} · ${formatDateFR(i.date)} · ${org}`,
          route: `/interactions?focus=${i.id}`,
        });
      }
    }

    for (const o of state.opportunities) {
      if (o.title.toLowerCase().includes(q) || o.description.toLowerCase().includes(q)) {
        results.push({
          id: o.id,
          type: 'Opportunité',
          title: o.title,
          subtitle: `${o.status} · ${o.category}`,
          route: `/opportunites?focus=${o.id}`,
        });
      }
    }

    for (const col of state.collaborations) {
      if (col.name.toLowerCase().includes(q) || col.domain.toLowerCase().includes(q)) {
        results.push({
          id: col.id,
          type: 'Collaboration',
          title: col.name,
          subtitle: `${col.status} · ${col.domain}`,
          route: `/collaborations/${col.id}`,
        });
      }
    }

    for (const intro of state.introductions) {
      if (intro.title.toLowerCase().includes(q) || intro.reason.toLowerCase().includes(q)) {
        results.push({
          id: intro.id,
          type: 'Mise en relation',
          title: intro.title,
          subtitle: `${intro.status}`,
          route: `/mises-en-relation/${intro.id}`,
        });
      }
    }

    return results.slice(0, 10);
  }, [query, state]);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const themeOptions: { value: ThemePreference; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { value: 'light', label: 'Clair', icon: Sun },
    { value: 'dark', label: 'Sombre', icon: Moon },
    { value: 'system', label: 'Système', icon: Monitor },
  ];

  const ActiveThemeIcon =
    state.settings.theme === 'dark' ? Moon : state.settings.theme === 'system' ? Monitor : Sun;

  return (
    <header className="sticky top-0 z-30 h-14 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] px-3 md:px-4 flex items-center justify-between gap-3">
      {/* Left: Mobile trigger + Breadcrumbs */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Ouvrir le menu de navigation"
          className="lg:hidden p-1.5 rounded-[6px] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
        >
          <Menu className="w-4 h-4" />
        </button>

        <nav className="flex items-center gap-1.5 text-[13px] min-w-0" aria-label="Fil d'Ariane">
          {breadcrumbs.map((bc, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={`${bc.to}-${idx}`}>
                {idx > 0 && (
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                )}
                {isLast ? (
                  <span className="font-semibold text-[var(--text-primary)] truncate max-w-[180px] sm:max-w-[320px]">
                    {bc.label}
                  </span>
                ) : (
                  <Link
                    to={bc.to}
                    className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
                  >
                    {bc.label}
                  </Link>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* Right: Global Search + Contextual Action + Notifications + Theme + Avatar */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Global Search */}
        <div ref={searchRef} className="relative hidden md:block w-64 lg:w-80">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 pointer-events-none" />
            <input
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Rechercher partenaire, contact, dossier..."
              aria-label="Recherche globale"
              className="w-full h-8 pl-8 pr-7 text-xs rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Effacer la recherche"
                className="absolute right-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {searchFocused && query.trim().length >= 2 && (
            <div className="absolute right-0 mt-1.5 w-96 max-h-96 overflow-y-auto bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-[6px] py-1 z-50">
              {searchResults.length === 0 ? (
                <div className="px-3.5 py-4 text-xs text-[var(--text-muted)] text-center">
                  Aucun résultat pour « {query} »
                </div>
              ) : (
                searchResults.map((item) => (
                  <button
                    key={`${item.type}-${item.id}`}
                    type="button"
                    onClick={() => {
                      setSearchFocused(false);
                      setQuery('');
                      navigate(item.route);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-[var(--bg-muted)] border-b border-[var(--border-subtle)] last:border-b-0 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                        {item.title}
                      </span>
                      <span className="text-[11px] font-medium text-[var(--accent)] shrink-0">
                        {item.type}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                      {item.subtitle}
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Contextual Action */}
        {contextualAction && (
          <button
            type="button"
            onClick={contextualAction.onClick}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{contextualAction.label}</span>
          </button>
        )}

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Notifications"
            className="relative h-8 w-8 flex items-center justify-center rounded-[6px] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-[4px] bg-[var(--accent)] text-[var(--accent-fg)] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-1.5 w-80 bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-[6px] z-50">
              <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[var(--border-subtle)]">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-[11px] font-medium text-[var(--accent)] hover:underline"
                  >
                    Tout marquer comme lu
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border-subtle)]">
                {state.notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id);
                      setNotifOpen(false);
                      navigate(n.route);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 hover:bg-[var(--bg-muted)] transition-colors ${
                      !n.read ? 'bg-[var(--accent-soft)]/40' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                        {n.title}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)] tabular-nums shrink-0">
                        {formatDateFR(n.date)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 line-clamp-2">
                      {n.message}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Theme Switcher */}
        <div ref={themeRef} className="relative">
          <button
            type="button"
            onClick={() => setThemeOpen((o) => !o)}
            aria-label="Sélectionner le thème"
            title="Thème d’affichage"
            className="h-8 px-2.5 flex items-center gap-1.5 rounded-[6px] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] transition-colors text-xs"
          >
            <ActiveThemeIcon className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">
              {state.settings.theme === 'dark'
                ? 'Sombre'
                : state.settings.theme === 'system'
                ? 'Système'
                : 'Clair'}
            </span>
          </button>

          {themeOpen && (
            <div className="absolute right-0 mt-1.5 w-36 bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-[6px] py-1 z-50">
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const active = state.settings.theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setTheme(opt.value);
                      setThemeOpen(false);
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs text-left ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Topbar User Photo & Name */}
        <button
          type="button"
          onClick={onOpenProfileModal}
          title={`${currentUser.fullName} — ${currentUser.role}`}
          className="inline-flex items-center gap-2 pl-1 pr-2 py-0.5 rounded-[8px] border border-[var(--border-subtle)] hover:border-[var(--accent)] bg-[var(--bg-subtle)] transition-colors shrink-0"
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
              className="w-7 h-7 rounded-[6px] object-cover border border-[var(--border-strong)] shrink-0"
            />
          ) : (
            <div className="w-7 h-7 rounded-[6px] bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center text-xs font-semibold">
              {currentUser.initials}
            </div>
          )}
          <span className="hidden lg:inline text-xs font-medium text-[var(--text-primary)] whitespace-nowrap max-w-[140px] truncate">
            {currentUser.fullName}
          </span>
        </button>
      </div>
    </header>
  );
};
