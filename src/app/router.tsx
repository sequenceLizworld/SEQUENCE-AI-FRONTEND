import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout';
import {
  AdminOrOwnerRoute,
  ApprovedUserRoute,
  AuthenticatedRoute,
  OwnerOnlyRoute,
  PublicOnlyRoute,
} from './RouteGuards';
import { LoginPage } from '@/modules/auth/LoginPage';
import { RegisterPage } from '@/modules/auth/RegisterPage';
import { PendingApprovalPage } from '@/modules/auth/PendingApprovalPage';
import { ClaimOwnerPage } from '@/modules/auth/ClaimOwnerPage';
import { CommandOverviewPage } from '@/modules/dashboard/CommandOverviewPage';
import { AIChatPage } from '@/modules/chat/AIChatPage';
import { AIBrainPage } from '@/modules/brain/AIBrainPage';
import { MemoryPage } from '@/modules/memory/MemoryPage';
import { ProjectsListPage } from '@/modules/projects/ProjectsListPage';
import { ProjectDetailPage } from '@/modules/projects/ProjectDetailPage';
import { WebsiteStudioPage } from '@/modules/studios/WebsiteStudioPage';
import { MobileStudioPage } from '@/modules/studios/MobileStudioPage';
import { SWEWorkspacePage } from '@/modules/swe/SWEWorkspacePage';
import { GitHubCentrePage } from '@/modules/github/GitHubCentrePage';
import { GitHubCallbackPage } from '@/modules/github/GitHubCallbackPage';
import { TechDiscoveryPage } from '@/modules/tech-discovery/TechDiscoveryPage';
import { SelfDevPage } from '@/modules/self-dev/SelfDevPage';
import { AdminPage } from '@/modules/admin/AdminPage';
import { MonitoringPage } from '@/modules/monitoring/MonitoringPage';
import { BillingPage } from '@/modules/billing/BillingPage';
import { ProfileAndSessionsPage } from '@/modules/settings/ProfileAndSessionsPage';

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Auth Routes */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/claim-owner" element={<ClaimOwnerPage />} />
        </Route>

        {/* Pending Approval Screen (Accessible both post-registration and post-login) */}
        <Route path="/pending-approval" element={<PendingApprovalPage />} />

        {/* Authenticated + Approved User Workspace */}
        <Route element={<AuthenticatedRoute />}>
          <Route element={<ApprovedUserRoute />}>
            <Route element={<AppShell />}>
              <Route path="/" element={<CommandOverviewPage />} />
              <Route path="/chat" element={<AIChatPage />} />
              <Route path="/brain" element={<AIBrainPage />} />
              <Route path="/memory" element={<MemoryPage />} />
              <Route path="/projects" element={<ProjectsListPage />} />
              <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
              <Route path="/studios/website" element={<WebsiteStudioPage />} />
              <Route path="/studios/mobile" element={<MobileStudioPage />} />
              <Route path="/swe" element={<SWEWorkspacePage />} />
              <Route path="/github" element={<GitHubCentrePage />} />
              <Route path="/github/callback" element={<GitHubCallbackPage />} />
              <Route path="/tech-discovery" element={<TechDiscoveryPage />} />
              <Route path="/billing" element={<BillingPage />} />
              <Route path="/settings" element={<ProfileAndSessionsPage />} />

              {/* ADMIN + OWNER Governance Routes */}
              <Route element={<AdminOrOwnerRoute />}>
                <Route path="/self-dev" element={<SelfDevPage />} />
                <Route path="/admin" element={<AdminPage />} />
              </Route>

              {/* Strict OWNER-Only Telemetry Route */}
              <Route element={<OwnerOnlyRoute />}>
                <Route path="/monitoring" element={<MonitoringPage />} />
              </Route>
            </Route>
          </Route>
        </Route>

        {/* Fallback Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
