import { Component, computed, inject, input } from '@angular/core';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import type { Agent } from '../domain/agent.model';
import { SECONDS_PER_DAY, SECONDS_PER_HOUR } from '../domain/constants';
import { UpdateClock } from '../domain/update-clock';
import { ServerSection } from './server-section';

@Component({
  selector: 'ds-server-facts',
  imports: [TranslatePipe, ServerSection],
  template: `
    <ds-server-section [title]="'agents:server.server' | translate">
      <dl class="grid grid-cols-[max-content_1fr] gap-x-5 gap-y-2 text-sm">
        <dt class="text-muted-foreground">{{ 'agents:detail.identifier' | translate }}</dt>
        <dd class="min-w-0 break-words tabular-nums"><span class="font-mono text-xs">{{ agent().agent_id }}</span></dd>
        <dt class="text-muted-foreground">{{ 'agents:detail.region' | translate }}</dt>
        <dd class="min-w-0 break-words tabular-nums">{{ agent().region || ('agents:noRegion' | translate) }}</dd>
        <dt class="text-muted-foreground">{{ 'agents:detail.address' | translate }}</dt>
        <dd class="min-w-0 break-words tabular-nums">
          <span class="font-mono text-xs">{{ agent().server_ip || ('agents:detail.noAddress' | translate) }}</span>
        </dd>
        <dt class="text-muted-foreground">{{ 'agents:server.timezone' | translate }}</dt>
        <dd class="min-w-0 break-words tabular-nums">{{ clock() }}</dd>
        <dt class="text-muted-foreground">{{ 'agents:detail.uptime' | translate }}</dt>
        <dd class="min-w-0 break-words tabular-nums">{{ uptime() }}</dd>
        <dt class="text-muted-foreground">{{ 'agents:detail.registered' | translate }}</dt>
        <dd class="min-w-0 break-words tabular-nums">{{ registered() }}</dd>
      </dl>
    </ds-server-section>
  `,
})
export class ServerFacts {
  private readonly translations = inject(Translations);
  private readonly dates = inject(DateFormats);

  readonly agent = input.required<Agent>();

  protected readonly registered = computed(() => this.dates.relative(this.agent().registered_at));
  protected readonly clock = computed(() => {
    const zone = UpdateClock.zoneOf(this.agent());
    return `${zone} · ${UpdateClock.formatIn(new Date(), zone, this.translations.language(), false)}`;
  });
  protected readonly uptime = computed(() => {
    const seconds = this.agent().uptime_seconds;
    if (!seconds) {
      return this.translations.translate('agents:detail.never');
    }
    return this.translations.translate(seconds >= SECONDS_PER_DAY ? 'agents:detail.uptimeDays' : 'agents:detail.uptimeHours', {
      days: Math.floor(seconds / SECONDS_PER_DAY),
      hours: Math.floor((seconds % SECONDS_PER_DAY) / SECONDS_PER_HOUR),
    });
  });
}
