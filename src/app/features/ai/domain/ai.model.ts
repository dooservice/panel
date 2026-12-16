import type { Api, Conforms } from '@core/http/api-schemas';

export type GrantLevel = Api<'GrantLevel'>;
export type ConsentProject = Api<'ConsentProject'>;
export type ConsentOrg = Api<'ConsentOrg'>;
export type ConsentRequest = Api<'ConsentRequestResponse'>;
export type ConsentAnswer = Api<'ConsentAnswer'>;

export type ConsentDecision = ({ approve: true } & Api<'ConsentApproval'>) | { approve: false };

/** A connected agent; the API sends its level as plain text, the panel reads it as one of the levels. */
export interface Grant {
  id: string;
  client_name: string;
  user_id: string;
  org_id: string;
  project_ids: string[];
  level: GrantLevel;
  created_at: string;
  last_used_at: string | null;
}

export interface OrgMcp {
  enabled: boolean;
  grants: Grant[];
}

export type ProposalState = Api<'ProposalState'>;
export type ProposalDecision = 'approve' | 'reject';
export type Proposal = Api<'ProposalResponse'>;
export type OdooAuthorization = Api<'OdooAuthorizationResponse'>;

export interface GrantRowView {
  grant: Grant;
  label: string;
}

export interface LevelChoice {
  level: GrantLevel;
  active: boolean;
  locked: boolean;
  titleKey: string;
  lineKey: string;
}

/** Fails to compile when the API stops sending a field the panel reads. */
const conformance: [
  Conforms<Grant, Api<'GrantResponse'>>,
  Conforms<OrgMcp, Api<'OrgMcpResponse'>>,
] = [true, true];
void conformance;
