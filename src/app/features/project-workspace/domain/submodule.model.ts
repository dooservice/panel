import type { Api } from '@core/http/api-schemas';

/** As the last synchronization found it. */
export type Submodule = Api<'SubmoduleResponse'>;

/** A repository that may become a submodule; `manual` when the person typed its address. */
export type RepoCandidate = Api<'CandidateResponse'> & { manual?: boolean };

export type UpdatePlan = Api<'UpdatePlanResponse'>;
export type UpdateStarted = Api<'UpdateStartedResponse'>;
export type RepoBranches = Api<'BranchesResponse'>;
export type SubmoduleActivity = Api<'ActivityResponse'>;

export type JobStarted = Api<'JobStarted'>;

export type NewSubmodule = Api<'AddSubmoduleRequest'>;

/** An update the person asked for, `all` or one submodule's id, waiting for their confirmation. */
export interface AskedUpdate {
  target: string;
  plan: UpdatePlan;
}

export type RepoKey = Pick<RepoBranches, 'public_key' | 'key_title' | 'key_installed'>;

export interface SubmoduleFact {
  label: string;
  value: string;
  mono: boolean;
  href?: string;
}

export type SourceTab = 'automatic' | 'manual';
