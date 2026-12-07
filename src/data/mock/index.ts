import { ConnectHubState } from '../../types';
import { MOCK_COLLABORATIONS } from './collaborations';
import { MOCK_COMMITMENTS } from './commitments';
import { MOCK_CONTACTS } from './contacts';
import { MOCK_DOCUMENTS } from './documents';
import { MOCK_INTERACTIONS } from './interactions';
import { MOCK_INTRODUCTIONS } from './introductions';
import { MOCK_MEETINGS } from './meetings';
import { MOCK_OPPORTUNITIES } from './opportunities';
import { MOCK_PARTNERS } from './partners';
import { MOCK_TEAM } from './team';

export function createInitialState(): ConnectHubState {
  return {
    partners: MOCK_PARTNERS,
    contacts: MOCK_CONTACTS,
    interactions: MOCK_INTERACTIONS,
    opportunities: MOCK_OPPORTUNITIES,
    introductions: MOCK_INTRODUCTIONS,
    collaborations: MOCK_COLLABORATIONS,
    commitments: MOCK_COMMITMENTS,
    meetings: MOCK_MEETINGS,
    documents: MOCK_DOCUMENTS,
    team: MOCK_TEAM,
    currentUserId: 'tm-1',
    settings: {
      organizationName: 'ConnectHub Madagascar',
      organizationSubtitle: 'Cellule Partenariats & Relations Institutionnelles',
      organizationCity: 'Antananarivo, Madagascar',
      organizationEmail: 'coordination@connecthub-org.mg',
      theme: 'light',
      compactDensity: false,
      partnerCategories: [
        'Institution publique',
        'Entreprise privée',
        'Association',
        'ONG',
        'Établissement de formation',
        'Organisation professionnelle',
        'Organisme financier',
        'Partenaire technique',
        'Bailleur et organisme de financement',
      ],
      interactionTypes: [
        'Réunion',
        'Appel',
        'Email',
        'Visite',
        'Événement',
        'Atelier',
        'Échange institutionnel',
        'Autre',
      ],
      opportunityCategories: [
        'Proposition de partenariat',
        'Possibilité de financement',
        'Initiative commune',
        'Collaboration technique',
        'Mise en relation',
        'Participation à un programme',
        'Projet potentiel',
      ],
      collaborationDomains: [
        'Appui institutionnel & Territoires',
        'Chaînes de valeur agricoles',
        'Formation & Emploi des jeunes',
        'Transition écologique & Ruralité',
        'Inclusion économique',
        'Économie circulaire',
        'Infrastructures durables',
      ],
    },
    notifications: [
      {
        id: 'notif-1',
        title: 'Engagement à échéance imminente',
        message: 'Transmettre les modèles de conventions révisés 2026-R2 (échéance 06/12/2026).',
        date: '2026-12-04',
        read: false,
        route: '/engagements',
      },
      {
        id: 'notif-2',
        title: 'Opportunités sans responsable',
        message: '2 opportunités identifiées nécessitent l’affectation d’un responsable interne.',
        date: '2026-12-03',
        read: false,
        route: '/opportunites',
      },
      {
        id: 'notif-3',
        title: 'Prochaine rencontre — 08/12/2026',
        message: 'Comité de finalisation budget FEADT — Économie Circulaire à 09h30.',
        date: '2026-12-02',
        read: false,
        route: '/rencontres',
      },
      {
        id: 'notif-4',
        title: 'Mise en relation en attente',
        message: 'FNAMA × MadaLogistique attend la validation du calendrier d’expédition.',
        date: '2026-11-30',
        read: true,
        route: '/mises-en-relation/intro-02',
      },
    ],
  };
}
