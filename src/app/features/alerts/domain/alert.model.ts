import type { Api } from '@core/http/api-schemas';

/** Zero `notified_count` with no `notified_at` means the mail never left. */
export type Alert = Api<'AlertResponse'>;

export interface AlertScope {
  agentId?: string;
  projectId?: string;
}

export type AlertPage = Api<'AlertHistoryPage'>;

export type AlertLevel = Api<'AlertLevel'>;

export type AlertMember = Api<'AlertMemberResponse'>;

export type AlertRecipient = Api<'AlertRecipientResponse'>;

export type AlertAudience = Api<'AlertAudienceResponse'>;

export type NewRecipient = Api<'AddAlertRecipientRequest'>;

export type AudienceLinkAction = 'confirm' | 'leave';
