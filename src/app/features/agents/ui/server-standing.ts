import { Component, computed, inject, input, output } from '@angular/core';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Badge } from '@shared/ui/badge';
import type { Agent } from '../domain/agent.model';
import { UpdateClock } from '../domain/update-clock';
import { ServerSection } from './server-section';

@Component({
  selector: 'ds-server-standing',
  imports: [TranslatePipe, Badge, ServerSection],
  template: `
    <ds-server-section [title]="'agents:server.standing' | translate">
      <dl class="grid grid-cols-[max-content_1fr] gap-x-5 gap-y-2 text-sm">
        <dt class="text-muted-foreground">{{ 'agents:server.environments' | translate }}</dt>
        <dd class="min-w-0 break-words tabular-nums">
          {{ 'agents:server.environmentsIn' | translate: { count: environments(), projects: projects() } }}
        </dd>
        <dt class="text-muted-foreground">{{ 'agents:server.lastBackup' | translate }}</dt>
        <dd class="min-w-0 break-words tabular-nums">
          @if (lastBackup(); as backup) {
            <ds-badge [variant]="agent().last_backup_ok === false ? 'danger' : 'success'">{{ backup }}</ds-badge>
          } @else {
            {{ 'agents:detail.noBackups' | translate }}
          }
        </dd>
        <dt class="text-muted-foreground">{{ 'agents:detail.alerts' | translate }}</dt>
        <dd class="min-w-0 break-words tabular-nums">
          <button type="button" class="text-brand-teal hover:underline" (click)="showAlerts.emit()">
            {{ 'agents:server.openAlerts' | translate: { count: openAlerts() } }}
          </button>
        </dd>
        <dt class="text-muted-foreground">{{ 'agents:server.agent' | translate }}</dt>
        <dd class="min-w-0 break-words tabular-nums">
          <span class="font-mono text-xs">
            {{ agent().agent_version || ('agents:update.unknownVersion' | translate) }}
            @if (agent().update_available) {
              <span class="text-muted-foreground"> → {{ agent().latest_version }}</span>
            }
          </span>
        </dd>
        <dt class="text-muted-foreground">{{ 'agents:server.nextMaintenance' | translate }}</dt>
        <dd class="min-w-0 break-words tabular-nums">{{ nextMaintenance() }}</dd>
      </dl>
    </ds-server-section>
  `,
})
export class ServerStanding {
  private readonly translations = inject(Translations);
  private readonly dates = inject(DateFormats);

  readonly agent = input.required<Agent>();
  readonly environments = input.required<number>();
  readonly projects = input.required<number>();
  readonly openAlerts = input.required<number>();
  readonly showAlerts = output();

  protected readonly lastBackup = computed(() => {
    const at = this.agent().last_backup_at;
    return at ? this.dates.relative(at) : '';
  });
  protected readonly nextMaintenance = computed(() => UpdateClock.nextMaintenance(this.agent(), this.translations.language()));
}
