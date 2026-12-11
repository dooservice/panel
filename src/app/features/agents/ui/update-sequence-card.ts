import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import type { Agent, UpdateStep } from '../domain/agent.model';
import { AgentRules } from '../domain/agent-rules';
import { STEP_DOTS } from '../domain/constants';
import { UpdateClock } from '../domain/update-clock';
import { ServerSection } from './server-section';

@Component({
  selector: 'ds-update-sequence-card',
  imports: [TranslatePipe, ServerSection],
  template: `
    <ds-server-section [title]="'agents:server.sequence' | translate">
      <ol class="grid">
        @for (step of steps(); track step.key) {
          <li class="grid grid-cols-[22px_1fr_auto] items-center gap-3 border-t border-border py-2.5 first:border-0 first:pt-0">
            <span class="h-3.5 w-3.5 rounded-full border-2" [class]="dots[step.state]"></span>
            <b class="min-w-0 font-semibold">{{ 'agents:server.step.' + step.key | translate: step.values }}</b>
            <span
              class="whitespace-nowrap text-right text-xs tabular-nums"
              [class]="step.state === 'done' ? 'text-emerald-700 dark:text-emerald-400' : 'text-muted-foreground'"
            >
              {{ step.state === 'done' ? ('agents:server.done' | translate) : step.when }}
            </span>
          </li>
        }
      </ol>
    </ds-server-section>
  `,
})
export class UpdateSequenceCard {
  private readonly translations = inject(Translations);

  readonly agent = input.required<Agent>();

  protected readonly dots = STEP_DOTS;

  protected readonly steps = computed((): UpdateStep[] => {
    const agent = this.agent();
    const platform = agent.platform;
    const adopted = !AgentRules.platformBehind(agent);
    const reached = adopted || agent.release_reached;
    const downloading = platform.state === 'downloading' || platform.state === 'blocked';
    const pieces = AgentRules.outdatedPieces(agent);
    const images = platform.environments_pending_image.length;
    const soon = reached ? this.translations.translate('agents:server.nextHour') : '—';
    return [
      { key: 'reached', state: reached ? 'done' : 'next', when: '—' },
      { key: 'download', state: adopted ? 'done' : downloading ? 'now' : 'next', when: soon },
      { key: 'agent', state: agent.update_available ? 'next' : 'done', values: { version: agent.latest_version }, when: soon },
      { key: 'console', state: adopted ? 'done' : 'next', when: soon },
      {
        key: 'pieces',
        state: adopted && !pieces.length ? 'done' : 'next',
        when: reached ? UpdateClock.nextMaintenance(agent, this.translations.language()) : '—',
      },
      {
        key: 'odoo',
        state: adopted && !images ? 'done' : 'next',
        values: { count: images },
        when: reached ? this.translations.translate('agents:server.onDeploy') : '—',
      },
    ];
  });
}
