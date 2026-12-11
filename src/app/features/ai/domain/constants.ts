import type { BadgeVariant } from '@shared/ui/badge';
import type { GrantLevel, ProposalState } from './ai.model';

export const GRANT_LEVELS: GrantLevel[] = ['read', 'work', 'propose'];

export const SKILLS_URL = 'https://github.com/dooservice/dooservice-skills';

export const SKILLS_INSTALL = 'npx skills add dooservice/dooservice-skills';

export const WAITING_PROPOSALS_STALE_MS = 60_000;

export const WAITING_PROPOSALS_POLL_MS = 120_000;

export const PROPOSAL_TONES: Record<ProposalState, BadgeVariant> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
  expired: 'muted',
};
