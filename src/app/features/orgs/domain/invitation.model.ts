import type { Api } from '@core/http/api-schemas';
import type { OrgRole } from './orgs.model';

export type Invitation = Required<Api<'InvitationResponse'>>;
export type InvitationPreview = Api<'InvitationPreviewResponse'>;

export interface NewInvitation {
  email: string;
  role: OrgRole;
}

export type InvitationStep = 'loading' | 'secondFactor' | 'closed' | 'signedOut' | 'otherAccount' | 'accept';
