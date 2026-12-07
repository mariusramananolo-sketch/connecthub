/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ConnectHubProvider } from './context/ConnectHubContext';
import { OverviewPage } from './pages/Overview/OverviewPage';
import { PartnersPage } from './pages/Partners/PartnersPage';
import { PartnerDetailPage } from './pages/Partners/PartnerDetailPage';
import { OrganisationsPage } from './pages/Partners/OrganisationsPage';
import { ContactsPage } from './pages/Contacts/ContactsPage';
import { ContactDetailPage } from './pages/Contacts/ContactDetailPage';
import { InteractionsPage } from './pages/Interactions/InteractionsPage';
import { OpportunitiesPage } from './pages/Opportunities/OpportunitiesPage';
import { IntroductionsPage } from './pages/Introductions/IntroductionsPage';
import { IntroductionDetailPage } from './pages/Introductions/IntroductionDetailPage';
import { CollaborationsPage } from './pages/Collaborations/CollaborationsPage';
import { CollaborationDetailPage } from './pages/Collaborations/CollaborationDetailPage';
import { CommitmentsPage } from './pages/Commitments/CommitmentsPage';
import { MeetingsPage } from './pages/Meetings/MeetingsPage';
import { EventsPage } from './pages/Meetings/EventsPage';
import { CalendarPage } from './pages/Meetings/CalendarPage';
import { DocumentsPage } from './pages/Documents/DocumentsPage';
import { ReportsPage } from './pages/Reports/ReportsPage';
import { TeamPage } from './pages/Team/TeamPage';
import { SettingsPage } from './pages/Settings/SettingsPage';

export default function App() {
  return (
    <ConnectHubProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/partenaires" element={<PartnersPage />} />
          <Route path="/partenaires/:id" element={<PartnerDetailPage />} />
          <Route path="/organisations" element={<OrganisationsPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/contacts/:id" element={<ContactDetailPage />} />
          <Route path="/interactions" element={<InteractionsPage />} />
          <Route path="/opportunites" element={<OpportunitiesPage />} />
          <Route path="/mises-en-relation" element={<IntroductionsPage />} />
          <Route path="/mises-en-relation/:id" element={<IntroductionDetailPage />} />
          <Route path="/collaborations" element={<CollaborationsPage />} />
          <Route path="/collaborations/:id" element={<CollaborationDetailPage />} />
          <Route path="/engagements" element={<CommitmentsPage />} />
          <Route path="/rencontres" element={<MeetingsPage />} />
          <Route path="/evenements" element={<EventsPage />} />
          <Route path="/calendrier" element={<CalendarPage />} />
          <Route path="/documents" element={<DocumentsPage />} />
          <Route path="/rapports" element={<ReportsPage />} />
          <Route path="/equipe" element={<TeamPage />} />
          <Route path="/parametres" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ConnectHubProvider>
  );
}
