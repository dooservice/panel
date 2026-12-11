import { Service, inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import type { Proposal, ProposalDecision } from '../domain/ai.model';
import { WAITING_PROPOSALS_POLL_MS, WAITING_PROPOSALS_STALE_MS } from '../domain/constants';
import { AiKeys } from './ai-keys';

@Service()
export class Proposals {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);

  waiting() {
    return injectQuery(() => ({
      queryKey: AiKeys.waiting,
      queryFn: () => this.api.get<Proposal[]>('/mcp/proposals'),
      staleTime: WAITING_PROPOSALS_STALE_MS,
      refetchInterval: WAITING_PROPOSALS_POLL_MS,
    }));
  }

  one(proposalId: () => string) {
    return injectQuery(() => ({
      queryKey: AiKeys.proposal(proposalId()),
      queryFn: () => this.api.get<Proposal>(`/mcp/proposals/${proposalId()}`),
      enabled: proposalId() !== '',
      retry: false,
    }));
  }

  decide(proposalId: () => string) {
    return injectMutation(() => ({
      mutationFn: (decision: ProposalDecision) =>
        this.api.post<Proposal>(`/mcp/proposals/${proposalId()}/${decision}`),
      onSuccess: (proposal: Proposal) => {
        this.queryClient.setQueryData(AiKeys.proposal(proposalId()), proposal);
        void this.queryClient.invalidateQueries({ queryKey: AiKeys.waiting });
      },
    }));
  }
}
