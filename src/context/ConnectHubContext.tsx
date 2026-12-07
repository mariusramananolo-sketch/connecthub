import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AppSettings,
  Collaboration,
  CollaborationStatus,
  Commitment,
  CommitmentStatus,
  ConnectHubState,
  Contact,
  DocumentItem,
  Interaction,
  Introduction,
  IntroductionStatus,
  Meeting,
  MeetingStatus,
  Opportunity,
  OpportunityStatus,
  Partner,
  PartnerStatus,
  TeamMember,
  ThemePreference,
} from '../types';
import { loadConnectHubState, resetConnectHubState, saveConnectHubState } from '../services/storage';
import { generateId, getInitials, todayISO } from '../utils/format';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

interface ConnectHubContextValue {
  state: ConnectHubState;
  currentUser: TeamMember;
  toasts: ToastMessage[];
  simulatedLoggedOut: boolean;
  setSimulatedLoggedOut: (val: boolean) => void;
  notify: (text: string, tone?: 'success' | 'info' | 'warning') => void;
  dismissToast: (id: string) => void;
  setTheme: (theme: ThemePreference) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  setCurrentUser: (userId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;

  // Partners
  savePartner: (partner: Omit<Partner, 'id' | 'createdAt' | 'updatedAt' | 'history' | 'initials'> & { id?: string; initials?: string }) => Partner;
  archivePartner: (id: string, status?: PartnerStatus) => void;

  // Contacts
  saveContact: (contact: Omit<Contact, 'id' | 'createdAt'> & { id?: string }) => Contact;
  archiveContact: (id: string, archived?: boolean) => void;

  // Interactions
  saveInteraction: (interaction: Omit<Interaction, 'id' | 'createdAt'> & { id?: string }) => Interaction;
  deleteInteraction: (id: string) => void;

  // Opportunities
  saveOpportunity: (opp: Omit<Opportunity, 'id' | 'createdAt' | 'notes' | 'history'> & { id?: string }) => Opportunity;
  updateOpportunityStatus: (id: string, status: OpportunityStatus) => void;
  addOpportunityNote: (id: string, content: string) => void;
  convertOpportunityToCollaboration: (id: string) => Collaboration | null;

  // Introductions
  saveIntroduction: (intro: Omit<Introduction, 'id' | 'createdAt' | 'timeline'> & { id?: string }) => Introduction;
  updateIntroductionStep: (id: string, status: IntroductionStatus, note: string, outcome?: string, nextActions?: string) => void;

  // Collaborations
  saveCollaboration: (col: Omit<Collaboration, 'id' | 'history'> & { id?: string }) => Collaboration;
  updateCollaborationStatus: (id: string, status: CollaborationStatus) => void;
  toggleCollaborationMilestone: (colId: string, milestoneId: string) => void;
  addCollaborationMilestone: (colId: string, title: string, dueDate: string, ownerId: string) => void;

  // Commitments
  saveCommitment: (com: Omit<Commitment, 'id' | 'createdAt' | 'comments'> & { id?: string }) => Commitment;
  updateCommitmentStatus: (id: string, status: CommitmentStatus) => void;
  addCommitmentComment: (id: string, content: string) => void;

  // Meetings
  saveMeeting: (mtg: Omit<Meeting, 'id' | 'generatedCommitmentIds'> & { id?: string }) => Meeting;
  updateMeetingStatus: (id: string, status: MeetingStatus, minutes?: string) => void;
  addMeetingCommitment: (meetingId: string, commitmentData: Omit<Commitment, 'id' | 'createdAt' | 'comments' | 'meetingId'>) => Commitment;

  // Documents
  addDocument: (doc: Omit<DocumentItem, 'id' | 'addedAt'>) => DocumentItem;
  deleteDocument: (id: string) => void;

  // Team
  addTeamMember: (member: Omit<TeamMember, 'id' | 'initials'>) => TeamMember;
}

const ConnectHubContext = createContext<ConnectHubContextValue | null>(null);

export const ConnectHubProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ConnectHubState>(() => loadConnectHubState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [simulatedLoggedOut, setSimulatedLoggedOut] = useState(false);

  useEffect(() => {
    saveConnectHubState(state);
  }, [state]);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    const apply = (mode: 'light' | 'dark') => {
      if (mode === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    if (state.settings.theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      apply(mq.matches ? 'dark' : 'light');
      const listener = (e: MediaQueryListEvent) => apply(e.matches ? 'dark' : 'light');
      mq.addEventListener('change', listener);
      return () => mq.removeEventListener('change', listener);
    } else {
      apply(state.settings.theme);
    }
  }, [state.settings.theme]);

  const notify = useCallback((text: string, tone: 'success' | 'info' | 'warning' = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const currentUser = state.team.find((m) => m.id === state.currentUserId) ?? state.team[0];

  const setTheme = useCallback((theme: ThemePreference) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, theme },
    }));
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
    notify('Paramètres enregistrés');
  }, [notify]);

  const setCurrentUser = useCallback((userId: string) => {
    setState((prev) => ({ ...prev, currentUserId: userId }));
    notify('Profil actif mis à jour', 'info');
  }, [notify]);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = resetConnectHubState();
    setState(fresh);
    notify('Données de démonstration réinitialisées', 'info');
  }, [notify]);

  const savePartner: ConnectHubContextValue['savePartner'] = useCallback((input) => {
    const now = todayISO();
    if (input.id) {
      let updatedPartner!: Partner;
      setState((prev) => {
        const partners = prev.partners.map((p) => {
          if (p.id !== input.id) return p;
          updatedPartner = {
            ...p,
            ...input,
            initials: input.initials || getInitials(input.name),
            updatedAt: now,
            history: [
              {
                id: generateId('hist'),
                date: now,
                authorId: prev.currentUserId,
                title: 'Mise à jour de la fiche partenaire',
                details: `Modification des informations de ${input.name}.`,
              },
              ...p.history,
            ],
          };
          return updatedPartner;
        });
        return { ...prev, partners };
      });
      notify('Fiche partenaire mise à jour');
      return updatedPartner;
    }

    const newPartner: Partner = {
      ...input,
      id: generateId('part'),
      initials: input.initials || getInitials(input.name),
      createdAt: now,
      updatedAt: now,
      history: [
        {
          id: generateId('hist'),
          date: now,
          authorId: state.currentUserId,
          title: 'Création du partenaire',
          details: `${input.name} ajouté à l’écosystème ConnectHub.`,
        },
      ],
    };
    setState((prev) => ({ ...prev, partners: [newPartner, ...prev.partners] }));
    notify('Nouveau partenaire enregistré');
    return newPartner;
  }, [notify, state.currentUserId]);

  const archivePartner = useCallback((id: string, status: PartnerStatus = 'Archivé') => {
    const now = todayISO();
    setState((prev) => ({
      ...prev,
      partners: prev.partners.map((p) =>
        p.id === id
          ? {
              ...p,
              status,
              updatedAt: now,
              history: [
                {
                  id: generateId('hist'),
                  date: now,
                  authorId: prev.currentUserId,
                  title: `Changement de statut : ${status}`,
                  details: `Statut du partenaire actualisé vers « ${status} ».`,
                },
                ...p.history,
              ],
            }
          : p
      ),
    }));
    notify(`Partenaire passé au statut « ${status} »`, 'info');
  }, [notify]);

  const saveContact: ConnectHubContextValue['saveContact'] = useCallback((input) => {
    const now = todayISO();
    if (input.id) {
      let updated!: Contact;
      setState((prev) => {
        const contacts = prev.contacts.map((c) => {
          if (c.id === input.id) {
            updated = { ...c, ...input };
            return updated;
          }
          if (input.isPrimary && input.partnerId && c.partnerId === input.partnerId) {
            return { ...c, isPrimary: false };
          }
          return c;
        });
        const partners =
          input.isPrimary && input.partnerId
            ? prev.partners.map((p) => (p.id === input.partnerId ? { ...p, primaryContactId: input.id } : p))
            : prev.partners;
        return { ...prev, contacts, partners };
      });
      notify('Contact mis à jour');
      return updated;
    }

    const newContact: Contact = {
      ...input,
      id: generateId('cont'),
      createdAt: now,
    };
    setState((prev) => {
      const contacts = prev.contacts.map((c) =>
        input.isPrimary && input.partnerId && c.partnerId === input.partnerId
          ? { ...c, isPrimary: false }
          : c
      );
      const partners =
        input.isPrimary && input.partnerId
          ? prev.partners.map((p) => (p.id === input.partnerId ? { ...p, primaryContactId: newContact.id } : p))
          : prev.partners;
      return { ...prev, contacts: [newContact, ...contacts], partners };
    });
    notify('Nouveau contact enregistré');
    return newContact;
  }, [notify]);

  const archiveContact = useCallback((id: string, archived = true) => {
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) => (c.id === id ? { ...c, archived } : c)),
    }));
    notify(archived ? 'Contact archivé' : 'Contact réactivé', 'info');
  }, [notify]);

  const saveInteraction: ConnectHubContextValue['saveInteraction'] = useCallback((input) => {
    const now = todayISO();
    if (input.id) {
      let updated!: Interaction;
      setState((prev) => ({
        ...prev,
        interactions: prev.interactions.map((i) => {
          if (i.id !== input.id) return i;
          updated = { ...i, ...input };
          return updated;
        }),
      }));
      notify('Interaction mise à jour');
      return updated;
    }

    const created: Interaction = {
      ...input,
      id: generateId('int'),
      createdAt: now,
    };
    setState((prev) => ({
      ...prev,
      interactions: [created, ...prev.interactions],
      partners: prev.partners.map((p) =>
        p.id === input.partnerId ? { ...p, updatedAt: input.date || now } : p
      ),
    }));
    notify('Interaction enregistrée dans l’historique');
    return created;
  }, [notify]);

  const deleteInteraction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      interactions: prev.interactions.filter((i) => i.id !== id),
    }));
    notify('Interaction supprimée', 'info');
  }, [notify]);

  const saveOpportunity: ConnectHubContextValue['saveOpportunity'] = useCallback((input) => {
    const now = todayISO();
    if (input.id) {
      let updated!: Opportunity;
      setState((prev) => ({
        ...prev,
        opportunities: prev.opportunities.map((o) => {
          if (o.id !== input.id) return o;
          updated = {
            ...o,
            ...input,
            history: [
              {
                id: generateId('hist'),
                date: now,
                authorId: prev.currentUserId,
                title: 'Modification de l’opportunité',
                details: `Mise à jour des détails de « ${input.title} ».`,
              },
              ...o.history,
            ],
          };
          return updated;
        }),
      }));
      notify('Opportunité mise à jour');
      return updated;
    }

    const created: Opportunity = {
      ...input,
      id: generateId('opp'),
      createdAt: now,
      notes: [],
      history: [
        {
          id: generateId('hist'),
          date: now,
          authorId: state.currentUserId,
          title: 'Opportunité créée',
          details: `Création au statut « ${input.status} ».`,
        },
      ],
    };
    setState((prev) => ({ ...prev, opportunities: [created, ...prev.opportunities] }));
    notify('Nouvelle opportunité enregistrée');
    return created;
  }, [notify, state.currentUserId]);

  const updateOpportunityStatus = useCallback((id: string, status: OpportunityStatus) => {
    const now = todayISO();
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id === id
          ? {
              ...o,
              status,
              history: [
                {
                  id: generateId('hist'),
                  date: now,
                  authorId: prev.currentUserId,
                  title: `Statut changé : ${status}`,
                  details: `Opportunité passée de « ${o.status} » à « ${status} ».`,
                },
                ...o.history,
              ],
            }
          : o
      ),
    }));
    notify(`Opportunité passée à « ${status} »`);
  }, [notify]);

  const addOpportunityNote = useCallback((id: string, content: string) => {
    const now = todayISO();
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id === id
          ? {
              ...o,
              notes: [
                { id: generateId('note'), date: now, authorId: prev.currentUserId, content },
                ...o.notes,
              ],
            }
          : o
      ),
    }));
    notify('Note ajoutée à l’opportunité');
  }, [notify]);

  const convertOpportunityToCollaboration = useCallback((id: string): Collaboration | null => {
    const opp = state.opportunities.find((o) => o.id === id);
    if (!opp) return null;
    if (opp.convertedCollaborationId) {
      return state.collaborations.find((c) => c.id === opp.convertedCollaborationId) ?? null;
    }
    const now = todayISO();
    const newCol: Collaboration = {
      id: generateId('col'),
      name: opp.title,
      description: opp.description,
      partnerIds: [opp.partnerId],
      contactIds: opp.contactIds,
      startDate: now,
      endDate: opp.dueDate || '2027-12-31',
      objectives: ['Formaliser la convention de partenariat', 'Définir le calendrier des livrables communs'],
      domain: opp.category,
      ownerId: opp.ownerId || state.currentUserId,
      status: 'En préparation',
      opportunityId: opp.id,
      milestones: [
        {
          id: generateId('ms'),
          title: 'Cadrage et validation de la convention',
          dueDate: opp.dueDate || '2027-01-31',
          completed: false,
          ownerId: opp.ownerId || state.currentUserId,
        },
      ],
      results: '',
      history: [
        {
          id: generateId('hist'),
          date: now,
          authorId: state.currentUserId,
          title: 'Création depuis opportunité',
          details: `Convertie depuis l’opportunité « ${opp.title} ».`,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      collaborations: [newCol, ...prev.collaborations],
      opportunities: prev.opportunities.map((o) =>
        o.id === id
          ? {
              ...o,
              status: 'Validée',
              convertedCollaborationId: newCol.id,
              history: [
                {
                  id: generateId('hist'),
                  date: now,
                  authorId: prev.currentUserId,
                  title: 'Conversion en collaboration',
                  details: `Collaboration « ${newCol.name} » créée.`,
                },
                ...o.history,
              ],
            }
          : o
      ),
    }));
    notify('Opportunité convertie en collaboration');
    return newCol;
  }, [notify, state.collaborations, state.currentUserId, state.opportunities]);

  const saveIntroduction: ConnectHubContextValue['saveIntroduction'] = useCallback((input) => {
    const now = todayISO();
    if (input.id) {
      let updated!: Introduction;
      setState((prev) => ({
        ...prev,
        introductions: prev.introductions.map((it) => {
          if (it.id !== input.id) return it;
          updated = { ...it, ...input };
          return updated;
        }),
      }));
      notify('Mise en relation mise à jour');
      return updated;
    }

    const created: Introduction = {
      ...input,
      id: generateId('intro'),
      createdAt: now,
      timeline: [
        {
          id: generateId('tl'),
          date: now,
          status: input.status,
          note: 'Création du dossier de mise en relation.',
          authorId: state.currentUserId,
        },
      ],
    };
    setState((prev) => ({ ...prev, introductions: [created, ...prev.introductions] }));
    notify('Mise en relation créée');
    return created;
  }, [notify, state.currentUserId]);

  const updateIntroductionStep = useCallback(
    (id: string, status: IntroductionStatus, note: string, outcome?: string, nextActions?: string) => {
      const now = todayISO();
      setState((prev) => ({
        ...prev,
        introductions: prev.introductions.map((it) =>
          it.id === id
            ? {
                ...it,
                status,
                outcome: outcome !== undefined ? outcome : it.outcome,
                nextActions: nextActions !== undefined ? nextActions : it.nextActions,
                timeline: [
                  ...it.timeline,
                  {
                    id: generateId('tl'),
                    date: now,
                    status,
                    note: note || `Passage au statut « ${status} ».`,
                    authorId: prev.currentUserId,
                  },
                ],
              }
            : it
        ),
      }));
      notify(`Suivi actualisé : ${status}`);
    },
    [notify]
  );

  const saveCollaboration: ConnectHubContextValue['saveCollaboration'] = useCallback((input) => {
    const now = todayISO();
    if (input.id) {
      let updated!: Collaboration;
      setState((prev) => ({
        ...prev,
        collaborations: prev.collaborations.map((c) => {
          if (c.id !== input.id) return c;
          updated = {
            ...c,
            ...input,
            history: [
              {
                id: generateId('hist'),
                date: now,
                authorId: prev.currentUserId,
                title: 'Mise à jour de la collaboration',
                details: `Modification de « ${input.name} ».`,
              },
              ...c.history,
            ],
          };
          return updated;
        }),
      }));
      notify('Collaboration mise à jour');
      return updated;
    }

    const created: Collaboration = {
      ...input,
      id: generateId('col'),
      history: [
        {
          id: generateId('hist'),
          date: now,
          authorId: state.currentUserId,
          title: 'Initialisation de la collaboration',
          details: `Création au statut « ${input.status} ».`,
        },
      ],
    };
    setState((prev) => ({ ...prev, collaborations: [created, ...prev.collaborations] }));
    notify('Nouvelle collaboration créée');
    return created;
  }, [notify, state.currentUserId]);

  const updateCollaborationStatus = useCallback((id: string, status: CollaborationStatus) => {
    const now = todayISO();
    setState((prev) => ({
      ...prev,
      collaborations: prev.collaborations.map((c) =>
        c.id === id
          ? {
              ...c,
              status,
              history: [
                {
                  id: generateId('hist'),
                  date: now,
                  authorId: prev.currentUserId,
                  title: `Statut changé : ${status}`,
                  details: `Collaboration passée à « ${status} ».`,
                },
                ...c.history,
              ],
            }
          : c
      ),
    }));
    notify(`Collaboration passée à « ${status} »`);
  }, [notify]);

  const toggleCollaborationMilestone = useCallback((colId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      collaborations: prev.collaborations.map((c) =>
        c.id === colId
          ? {
              ...c,
              milestones: c.milestones.map((m) => (m.id === milestoneId ? { ...m, completed: !m.completed } : m)),
            }
          : c
      ),
    }));
  }, []);

  const addCollaborationMilestone = useCallback((colId: string, title: string, dueDate: string, ownerId: string) => {
    setState((prev) => ({
      ...prev,
      collaborations: prev.collaborations.map((c) =>
        c.id === colId
          ? {
              ...c,
              milestones: [
                ...c.milestones,
                { id: generateId('ms'), title, dueDate, completed: false, ownerId },
              ],
            }
          : c
      ),
    }));
    notify('Jalon ajouté à la collaboration');
  }, [notify]);

  const saveCommitment: ConnectHubContextValue['saveCommitment'] = useCallback((input) => {
    const now = todayISO();
    if (input.id) {
      let updated!: Commitment;
      setState((prev) => ({
        ...prev,
        commitments: prev.commitments.map((c) => {
          if (c.id !== input.id) return c;
          updated = { ...c, ...input };
          return updated;
        }),
      }));
      notify('Engagement mis à jour');
      return updated;
    }
    const created: Commitment = {
      ...input,
      id: generateId('com'),
      createdAt: now,
      comments: [],
    };
    setState((prev) => ({ ...prev, commitments: [created, ...prev.commitments] }));
    notify('Nouvel engagement enregistré');
    return created;
  }, [notify]);

  const updateCommitmentStatus = useCallback((id: string, status: CommitmentStatus) => {
    setState((prev) => ({
      ...prev,
      commitments: prev.commitments.map((c) => (c.id === id ? { ...c, status } : c)),
    }));
    notify(`Engagement marqué « ${status} »`);
  }, [notify]);

  const addCommitmentComment = useCallback((id: string, content: string) => {
    const now = todayISO();
    setState((prev) => ({
      ...prev,
      commitments: prev.commitments.map((c) =>
        c.id === id
          ? {
              ...c,
              comments: [
                ...c.comments,
                { id: generateId('cc'), authorId: prev.currentUserId, date: now, content },
              ],
            }
          : c
      ),
    }));
    notify('Commentaire ajouté');
  }, [notify]);

  const saveMeeting: ConnectHubContextValue['saveMeeting'] = useCallback((input) => {
    if (input.id) {
      let updated!: Meeting;
      setState((prev) => ({
        ...prev,
        meetings: prev.meetings.map((m) => {
          if (m.id !== input.id) return m;
          updated = { ...m, ...input };
          return updated;
        }),
      }));
      notify('Rencontre mise à jour');
      return updated;
    }

    const created: Meeting = {
      ...input,
      id: generateId('mtg'),
      generatedCommitmentIds: [],
    };
    setState((prev) => ({ ...prev, meetings: [created, ...prev.meetings] }));
    notify('Rencontre planifiée');
    return created;
  }, [notify]);

  const updateMeetingStatus = useCallback((id: string, status: MeetingStatus, minutes?: string) => {
    setState((prev) => ({
      ...prev,
      meetings: prev.meetings.map((m) =>
        m.id === id ? { ...m, status, minutes: minutes !== undefined ? minutes : m.minutes } : m
      ),
    }));
    notify(`Rencontre marquée « ${status} »`);
  }, [notify]);

  const addMeetingCommitment: ConnectHubContextValue['addMeetingCommitment'] = useCallback(
    (meetingId, commitmentData) => {
      const now = todayISO();
      const created: Commitment = {
        ...commitmentData,
        id: generateId('com'),
        meetingId,
        createdAt: now,
        comments: [],
      };
      setState((prev) => ({
        ...prev,
        commitments: [created, ...prev.commitments],
        meetings: prev.meetings.map((m) =>
          m.id === meetingId
            ? { ...m, generatedCommitmentIds: [...m.generatedCommitmentIds, created.id] }
            : m
        ),
      }));
      notify('Engagement généré depuis la rencontre');
      return created;
    },
    [notify]
  );

  const addDocument: ConnectHubContextValue['addDocument'] = useCallback((input) => {
    const now = todayISO();
    const created: DocumentItem = {
      ...input,
      id: generateId('doc'),
      addedAt: now,
    };
    setState((prev) => ({ ...prev, documents: [created, ...prev.documents] }));
    notify('Document ajouté au référentiel');
    return created;
  }, [notify]);

  const deleteDocument = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      documents: prev.documents.filter((d) => d.id !== id),
    }));
    notify('Document supprimé', 'info');
  }, [notify]);

  const addTeamMember: ConnectHubContextValue['addTeamMember'] = useCallback((input) => {
    const created: TeamMember = {
      ...input,
      id: generateId('tm'),
      initials: getInitials(input.fullName),
    };
    setState((prev) => ({ ...prev, team: [...prev.team, created] }));
    notify('Membre ajouté à l’équipe');
    return created;
  }, [notify]);

  return (
    <ConnectHubContext.Provider
      value={{
        state,
        currentUser,
        toasts,
        simulatedLoggedOut,
        setSimulatedLoggedOut,
        notify,
        dismissToast,
        setTheme,
        updateSettings,
        setCurrentUser,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
        savePartner,
        archivePartner,
        saveContact,
        archiveContact,
        saveInteraction,
        deleteInteraction,
        saveOpportunity,
        updateOpportunityStatus,
        addOpportunityNote,
        convertOpportunityToCollaboration,
        saveIntroduction,
        updateIntroductionStep,
        saveCollaboration,
        updateCollaborationStatus,
        toggleCollaborationMilestone,
        addCollaborationMilestone,
        saveCommitment,
        updateCommitmentStatus,
        addCommitmentComment,
        saveMeeting,
        updateMeetingStatus,
        addMeetingCommitment,
        addDocument,
        deleteDocument,
        addTeamMember,
      }}
    >
      {children}
    </ConnectHubContext.Provider>
  );
};

export function useConnectHub(): ConnectHubContextValue {
  const ctx = useContext(ConnectHubContext);
  if (!ctx) {
    throw new Error('useConnectHub must be used within ConnectHubProvider');
  }
  return ctx;
}
