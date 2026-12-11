import { inject } from '@angular/core';
import type { Routes } from '@angular/router';
import { SessionGate } from '@core/session/session-gate';
import { DASHBOARD_ROUTES, MEMBER_ROUTES } from './extensions';

const guestOnly = () => inject(SessionGate).allowGuest();

export const routes: Routes = [
  { path: 'two-factor', loadComponent: () => import('@features/auth/pages/two-factor').then(module => module.TwoFactor) },
  {
    path: 'invitations/:token',
    loadComponent: () => import('@features/orgs/pages/invitation-page').then(module => module.InvitationPage),
  },
  {
    path: 'alerts/confirm',
    data: { action: 'confirm' },
    loadComponent: () => import('@features/alerts/pages/alert-link').then(module => module.AlertLink),
  },
  {
    path: 'alerts/leave',
    data: { action: 'leave' },
    loadComponent: () => import('@features/alerts/pages/alert-link').then(module => module.AlertLink),
  },
  {
    path: 'sign-in',
    canActivate: [guestOnly],
    loadComponent: () => import('@features/auth/pages/sign-in').then(module => module.SignIn),
  },
  {
    path: 'sign-up',
    canActivate: [guestOnly],
    loadComponent: () => import('@features/auth/pages/sign-up').then(module => module.SignUp),
  },
  {
    path: 'verify-email',
    canActivate: [guestOnly],
    loadComponent: () => import('@features/auth/pages/verify-email').then(module => module.VerifyEmail),
  },
  {
    path: 'forgot-password',
    canActivate: [guestOnly],
    loadComponent: () => import('@features/auth/pages/forgot-password').then(module => module.ForgotPassword),
  },
  {
    path: 'reset-password',
    canActivate: [guestOnly],
    loadComponent: () => import('@features/auth/pages/reset-password').then(module => module.ResetPassword),
  },
  {
    path: '',
    loadComponent: () => import('@features/shell/ui/member-area').then(module => module.MemberArea),
    canActivate: [(_route, state) => inject(SessionGate).allowMember(state.url)],
    children: [
      ...MEMBER_ROUTES,
      {
        path: 'oauth/authorize',
        loadComponent: () => import('@features/ai/pages/consent-page').then(module => module.ConsentPage),
      },
      {
        path: 'mcp/proposals/:proposalId',
        loadComponent: () => import('@features/ai/pages/proposal-page').then(module => module.ProposalPage),
      },
      {
        path: '',
        loadComponent: () => import('@features/shell/ui/dashboard-shell').then(module => module.DashboardShell),
        children: [
          {
            path: 'settings',
            loadComponent: () => import('@features/auth/pages/account-settings').then(module => module.AccountSettings),
          },
          {
            path: 'settings/account',
            loadComponent: () => import('@features/auth/pages/account-settings').then(module => module.AccountSettings),
          },
          {
            path: 'settings/security',
            loadComponent: () => import('@features/auth/pages/security-settings').then(module => module.SecuritySettings),
          },
          {
            path: 'organization/members',
            loadComponent: () => import('@features/orgs/pages/org-members-page').then(module => module.OrgMembersPage),
          },
          {
            path: 'organization/settings',
            loadComponent: () => import('@features/orgs/pages/org-settings').then(module => module.OrgSettings),
          },
          {
            path: 'organization/storage',
            loadComponent: () => import('@features/orgs/pages/org-storage-page').then(module => module.OrgStoragePage),
          },
          {
            path: 'organization/activity',
            loadComponent: () => import('@features/orgs/pages/org-activity').then(module => module.OrgActivity),
          },
          {
            path: 'servers',
            loadComponent: () => import('@features/agents/pages/agents-index').then(module => module.AgentsIndex),
          },
          {
            path: 'organization/clouds',
            loadComponent: () => import('@features/agents/pages/clouds-page').then(module => module.CloudsPage),
          },
          {
            path: 'servers/:agentPk',
            loadComponent: () => import('@features/agents/pages/agent-show').then(module => module.AgentShow),
          },
          ...DASHBOARD_ROUTES,
          {
            path: '',
            pathMatch: 'full',
            loadComponent: () => import('@features/project-workspace/pages/dashboard').then(module => module.Dashboard),
          },
          {
            path: 'projects',
            loadComponent: () => import('@features/project-workspace/pages/projects-index').then(module => module.ProjectsIndex),
          },
          {
            path: 'projects/create',
            loadComponent: () => import('@features/project-workspace/pages/project-create').then(module => module.ProjectCreate),
          },
          {
            path: 'projects/:projectId',
            loadComponent: () => import('@features/project-workspace/pages/project-show').then(module => module.ProjectShow),
          },
          {
            path: 'projects/:projectId/alerts',
            loadComponent: () => import('@features/project-workspace/pages/project-alerts').then(module => module.ProjectAlerts),
          },
          {
            path: 'projects/:projectId/resources',
            loadComponent: () => import('@features/project-workspace/pages/project-resources')
              .then(module => module.ProjectResources),
          },
          { path: 'jobs', loadComponent: () => import('@features/jobs/pages/job-history').then(module => module.JobHistory) },
          { path: 'alerts', loadComponent: () => import('@features/alerts/pages/alerts-index').then(module => module.AlertsIndex) },
          {
            path: 'organization/alerts',
            loadComponent: () => import('@features/alerts/pages/alert-audience').then(module => module.AlertAudience),
          },
          {
            path: 'settings/ai',
            loadComponent: () => import('@features/ai/pages/agent-connections').then(module => module.AgentConnections),
          },
        ],
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
