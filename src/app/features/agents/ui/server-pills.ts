import { Component, computed, inject, input } from '@angular/core';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Badge } from '@shared/ui/badge';
import type { Agent } from '../domain/agent.model';
import { AgentRules } from '../domain/agent-rules';

@Component({
  selector: 'ds-server-pills',
  imports: [TranslatePipe, Badge],
  template: `
    @switch (state()) {
      @case ('online') {
        <ds-badge variant="success">{{ 'agents:server.onlineSince' | translate: { when: lastSeen() } }}</ds-badge>
      }
      @case ('offline') {
        <ds-badge variant="danger">{{ 'agents:server.offlineSince' | translate: { when: lastSeen() } }}</ds-badge>
      }
      @default {
        <ds-badge variant="muted">{{ 'agents:detail.installing' | translate }}</ds-badge>
      }
    }
    @if (failed()) {
      <ds-badge variant="danger">{{ 'agents:server.updateFailed' | translate }}</ds-badge>
    } @else if (pending()) {
      <ds-badge>{{ 'agents:server.updatePending' | translate }}</ds-badge>
    }
  `,
  host: { class: 'flex flex-wrap items-center gap-2' },
})
export class ServerPills {
  private readonly dates = inject(DateFormats);

  readonly agent = input.required<Agent>();

  protected readonly state = computed(() => AgentRules.state(this.agent()));
  protected readonly failed = computed(() => AgentRules.updateFailed(this.agent()));
  protected readonly pending = computed(() => AgentRules.hasPending(this.agent()));
  protected readonly lastSeen = computed(() => {
    const lastSeen = this.agent().last_seen;
    return lastSeen ? this.dates.relative(lastSeen) : '';
  });
}
