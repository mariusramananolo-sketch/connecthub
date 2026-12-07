export type PartnerCategory =
  | 'Institution publique'
  | 'Entreprise privée'
  | 'Association'
  | 'ONG'
  | 'Établissement de formation'
  | 'Organisation professionnelle'
  | 'Organisme financier'
  | 'Partenaire technique'
  | 'Bailleur et organisme de financement';

export type PartnerStatus = 'Actif' | 'En prospection' | 'En pause' | 'Archivé';

export type RelationType =
  | 'Institutionnelle'
  | 'Technique'
  | 'Financière'
  | 'Académique'
  | 'Commerciale'
  | 'Mixte';

export type CollaborationLevel =
  | 'Stratégique'
  | 'Opérationnel'
  | 'Occasionnel'
  | 'Exploratoire';

export interface HistoryEntry {
  id: string;
  date: string;
  authorId: string;
  title: string;
  details: string;
}

export interface NoteEntry {
  id: string;
  date: string;
  authorId: string;
  content: string;
}

export interface Partner {
  id: string;
  name: string;
  initials: string;
  category: PartnerCategory;
  sector: string;
  location: string;
  address: string;
  website: string;
  phone: string;
  email: string;
  description: string;
  mission: string;
  interventionDomains: string[];
  relationType: RelationType;
  collaborationLevel: CollaborationLevel;
  status: PartnerStatus;
  ownerId: string;
  primaryContactId?: string;
  createdAt: string;
  updatedAt: string;
  history: HistoryEntry[];
}

export interface Contact {
  id: string;
  fullName: string;
  role: string;
  partnerId?: string;
  independentRelation?: string;
  email: string;
  phone: string;
  location: string;
  expertise: string;
  isPrimary: boolean;
  notes: string;
  archived: boolean;
  createdAt: string;
}

export type InteractionType =
  | 'Réunion'
  | 'Appel'
  | 'Email'
  | 'Visite'
  | 'Événement'
  | 'Atelier'
  | 'Échange institutionnel'
  | 'Autre';

export interface Interaction {
  id: string;
  title: string;
  type: InteractionType;
  date: string;
  partnerId: string;
  contactIds: string[];
  ownerId: string;
  subject: string;
  summary: string;
  decisions: string;
  followUpActions: string;
  followUpDate?: string;
  createdAt: string;
}

export type OpportunityCategory =
  | 'Proposition de partenariat'
  | 'Possibilité de financement'
  | 'Initiative commune'
  | 'Collaboration technique'
  | 'Mise en relation'
  | 'Participation à un programme'
  | 'Projet potentiel';

export type OpportunityStatus =
  | 'Identifiée'
  | 'À étudier'
  | 'En discussion'
  | 'En négociation'
  | 'Validée'
  | 'Refusée'
  | 'Clôturée';

export type PriorityLevel = 'Haute' | 'Moyenne' | 'Basse';

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  partnerId: string;
  contactIds: string[];
  category: OpportunityCategory;
  ownerId?: string;
  createdAt: string;
  dueDate: string;
  priority: PriorityLevel;
  estimatedValueMGA?: number;
  status: OpportunityStatus;
  convertedCollaborationId?: string;
  notes: NoteEntry[];
  history: HistoryEntry[];
}

export type IntroductionStatus =
  | 'À préparer'
  | 'À proposer'
  | 'En attente de réponse'
  | 'Acceptée'
  | 'Rencontre organisée'
  | 'Réalisée'
  | 'Sans suite';

export interface IntroductionTimelineItem {
  id: string;
  date: string;
  status: IntroductionStatus;
  note: string;
  authorId: string;
}

export interface Introduction {
  id: string;
  title: string;
  needDescription: string;
  requesterPartnerId: string;
  proposedPartnerId: string;
  contactIds: string[];
  reason: string;
  ownerId: string;
  createdAt: string;
  status: IntroductionStatus;
  outcome: string;
  nextActions: string;
  timeline: IntroductionTimelineItem[];
}

export type CollaborationStatus =
  | 'En préparation'
  | 'En cours'
  | 'Suspendue'
  | 'Terminée'
  | 'Archivée';

export interface CollaborationMilestone {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
  ownerId: string;
}

export interface Collaboration {
  id: string;
  name: string;
  description: string;
  partnerIds: string[];
  contactIds: string[];
  startDate: string;
  endDate: string;
  objectives: string[];
  domain: string;
  ownerId: string;
  status: CollaborationStatus;
  opportunityId?: string;
  milestones: CollaborationMilestone[];
  results: string;
  history: HistoryEntry[];
}

export type CommitmentStatus =
  | 'À faire'
  | 'En cours'
  | 'En attente'
  | 'Terminé'
  | 'Annulé';

export interface CommitmentComment {
  id: string;
  authorId: string;
  date: string;
  content: string;
}

export interface Commitment {
  id: string;
  title: string;
  description: string;
  partnerId: string;
  collaborationId?: string;
  interactionId?: string;
  meetingId?: string;
  ownerId: string;
  createdAt: string;
  dueDate: string;
  priority: PriorityLevel;
  status: CommitmentStatus;
  comments: CommitmentComment[];
}

export type MeetingType =
  | 'Réunion institutionnelle'
  | 'Rendez-vous professionnel'
  | 'Rencontre de partenariat'
  | 'Atelier'
  | 'Événement de réseautage'
  | 'Conférence'
  | 'Visite';

export type MeetingStatus = 'Planifiée' | 'Réalisée' | 'Annulée';

export interface Meeting {
  id: string;
  title: string;
  type: MeetingType;
  date: string;
  time: string;
  durationMinutes: number;
  location: string;
  participantIds: string[];
  partnerIds: string[];
  ownerId: string;
  objectives: string;
  agenda: string;
  notes: string;
  minutes: string;
  status: MeetingStatus;
  generatedCommitmentIds: string[];
}

export type DocumentCategory =
  | 'Conventions'
  | 'Accords'
  | 'Comptes rendus'
  | 'Présentations'
  | 'Documents institutionnels'
  | 'Rapports'
  | 'Propositions'
  | 'Autres';

export interface DocumentItem {
  id: string;
  name: string;
  category: DocumentCategory;
  partnerId?: string;
  collaborationId?: string;
  addedAt: string;
  authorId: string;
  fileType: 'PDF' | 'DOCX' | 'XLSX' | 'PPTX' | 'TXT';
  fileSizeLabel: string;
  summary: string;
}

export type TeamRole =
  | 'Responsable des partenariats'
  | 'Chargé de relations institutionnelles'
  | 'Coordinateur'
  | 'Responsable de programme'
  | 'Administrateur';

export interface TeamMember {
  id: string;
  fullName: string;
  role: TeamRole;
  email: string;
  phone: string;
  department: string;
  initials: string;
  avatarUrl?: string;
}

export type ThemePreference = 'light' | 'dark' | 'system';

export interface AppSettings {
  organizationName: string;
  organizationSubtitle: string;
  organizationCity: string;
  organizationEmail: string;
  theme: ThemePreference;
  compactDensity: boolean;
  partnerCategories: string[];
  interactionTypes: string[];
  opportunityCategories: string[];
  collaborationDomains: string[];
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  route: string;
}

export interface ConnectHubState {
  partners: Partner[];
  contacts: Contact[];
  interactions: Interaction[];
  opportunities: Opportunity[];
  introductions: Introduction[];
  collaborations: Collaboration[];
  commitments: Commitment[];
  meetings: Meeting[];
  documents: DocumentItem[];
  team: TeamMember[];
  currentUserId: string;
  settings: AppSettings;
  notifications: AppNotification[];
}
