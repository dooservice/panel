import { Service, inject } from '@angular/core';
import { injectMutation, injectQuery } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import type { ConsentAnswer, ConsentDecision, ConsentRequest } from '../domain/ai.model';
import { AiKeys } from './ai-keys';

/** An agent's request to connect, and the person's answer, which sends the browser back to the agent. */
@Service()
export class AgentConsent {
  private readonly api = inject(ApiClient);

  request(requestId: () => string) {
    return injectQuery(() => ({
      queryKey: AiKeys.request(requestId()),
      queryFn: () => this.api.get<ConsentRequest>(`/mcp/requests/${requestId()}`),
      enabled: requestId() !== '',
      retry: false,
    }));
  }

  answer(requestId: () => string) {
    return injectMutation(() => ({
      mutationFn: (decision: ConsentDecision) => this.send(requestId(), decision),
      onSuccess: ({ redirect_url }: ConsentAnswer) => window.location.assign(redirect_url),
    }));
  }

  private send(requestId: string, decision: ConsentDecision): Promise<ConsentAnswer> {
    if (!decision.approve) {
      return this.api.post<ConsentAnswer>(`/mcp/requests/${requestId}/deny`);
    }
    const { org_id, project_ids, level } = decision;
    return this.api.post<ConsentAnswer>(`/mcp/requests/${requestId}/approve`, { org_id, project_ids, level });
  }
}
