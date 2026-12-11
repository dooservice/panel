import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import type { Agent } from '../domain/agent.model';
import { SHARED_PIECES } from '../domain/constants';
import { ServerSection } from './server-section';

@Component({
  selector: 'ds-versions-card',
  imports: [TranslatePipe, ServerSection],
  template: `
    <ds-server-section [title]="'agents:server.versions' | translate">
      <dl class="grid text-sm">
        @for (row of rows(); track row.label) {
          <div class="flex items-center justify-between gap-4 border-t border-border py-2.5 first:border-0 first:pt-0 last:pb-0">
            <dt class="text-muted-foreground">{{ row.label }}</dt>
            <dd class="min-w-0 truncate text-right tabular-nums">
              {{ row.now || '—' }}
              @if (row.next) {
                <span class="text-brand-teal"> → {{ row.next }}</span>
              }
            </dd>
          </div>
        }
      </dl>
    </ds-server-section>
  `,
  host: { class: 'block' },
})
export class VersionsCard {
  private readonly translations = inject(Translations);

  readonly agent = input.required<Agent>();

  protected readonly rows = computed(() => {
    const agent = this.agent();
    const pieces = agent.platform.components;
    return [
      {
        label: this.translations.translate('agents:server.agent'),
        now: agent.agent_version,
        next: agent.update_available ? agent.latest_version : '',
      },
      ...SHARED_PIECES.filter(name => pieces[name]).map(name => ({
        label: this.translations.translate(`agents:platform.piece.${name}`),
        now: pieces[name].revision,
        next: pieces[name].current ? '' : pieces[name].pinned,
      })),
    ];
  });
}
