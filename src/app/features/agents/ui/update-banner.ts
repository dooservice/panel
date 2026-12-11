import { Component, booleanAttribute, computed, inject, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideRefreshCw } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import type { Agent, UpdateState } from '../domain/agent.model';
import { AgentRules } from '../domain/agent-rules';
import { UpdateClock } from '../domain/update-clock';

@Component({
  selector: 'ds-update-banner',
  imports: [NgIcon, TranslatePipe, Button],
  viewProviders: [provideIcons({ lucideRefreshCw })],
  template: `
    @if (shown()) {
      <div class="grid items-center gap-4 rounded-sm border border-brand-teal/30 bg-brand-teal-light px-6 py-4 sm:grid-cols-[auto_1fr_auto]">
        <span class="hidden h-9 w-9 place-items-center rounded-full bg-brand-teal text-white sm:grid">
          <ng-icon name="lucideRefreshCw" size="1rem" />
        </span>
        <div class="min-w-0">
          <p class="font-semibold">{{ waiting() ? ('agents:update.waiting' | translate) : title() }}</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button dsButton variant="outline" (click)="details.emit()">{{ 'agents:server.details' | translate }}</button>
          @if (offered()) {
            <button dsButton [loading]="waiting()" [disabled]="waiting()" (click)="updateNow.emit()">
              {{ 'agents:server.updateNow' | translate }}
            </button>
          }
        </div>
      </div>
    }
  `,
  host: { class: 'contents' },
})
export class UpdateBanner {
  private readonly translations = inject(Translations);

  readonly agent = input.required<Agent>();
  readonly state = input.required<UpdateState>();
  readonly waiting = input(false, { transform: booleanAttribute });
  readonly offered = input(false, { transform: booleanAttribute });
  readonly rolledBack = input(false, { transform: booleanAttribute });
  readonly details = output();
  readonly updateNow = output();

  protected readonly shown = computed(() => AgentRules.hasPending(this.agent()) || this.rolledBack());
  protected readonly title = computed(() => {
    const agent = this.agent();
    if (this.state() === 'waiting_window') {
      return this.translations.translate('agents:server.completesIn', {
        when: UpdateClock.nextMaintenance(agent, this.translations.language()),
      });
    }
    return agent.update_available
      ? this.translations.translate('agents:server.agentPending', { version: agent.latest_version })
      : this.translations.translate('agents:server.platformPending');
  });
}
