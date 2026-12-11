import { Component, computed, inject, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizes } from '@core/i18n/byte-sizes';
import { Translations } from '@core/i18n/translations';
import { Alerts } from '@features/alerts';
import { ServerUsage } from '@features/resources';
import { Agents } from '../data/agents';
import { UpdateActions } from '../data/update-actions';
import type { Agent, ServerTabId } from '../domain/agent.model';
import { ServerFacts } from '../ui/server-facts';
import { ServerSection } from '../ui/server-section';
import { ServerStanding } from '../ui/server-standing';
import { TelemetryMeter } from '../ui/telemetry-meter';
import { UpdateBanner } from '../ui/update-banner';

@Component({
  selector: 'ds-server-overview',
  imports: [TranslatePipe, ServerFacts, ServerSection, ServerStanding, TelemetryMeter, UpdateBanner],
  template: `
    <ds-update-banner
      [agent]="agent()"
      [state]="update.state()"
      [waiting]="update.waiting()"
      [offered]="update.offered()"
      [rolledBack]="update.rolledBack()"
      (details)="go.emit('updates')"
      (updateNow)="update.start()"
    />
    @if (agent().online) {
      <div class="grid gap-4 md:grid-cols-3">
        <ds-telemetry-meter
          [title]="'agents:memory' | translate"
          [percent]="agent().mem_percent"
          [detail]="memory()"
          [history]="history().memory"
        />
        <ds-telemetry-meter [title]="'agents:disk' | translate" [percent]="diskPercent()" [detail]="disk()" [history]="history().disk" />
        <ds-telemetry-meter
          [title]="'agents:detail.cpu' | translate"
          [percent]="agent().cpu_percent"
          [detail]="'agents:server.cpuNow' | translate"
          [history]="history().cpu"
        />
      </div>
    } @else {
      <ds-server-section><p class="text-sm text-muted-foreground">{{ 'agents:detail.noTelemetry' | translate }}</p></ds-server-section>
    }
    <div class="grid gap-4 md:grid-cols-2">
      <ds-server-facts [agent]="agent()" />
      <ds-server-standing
        [agent]="agent()"
        [environments]="environments()"
        [projects]="storage.data()?.projects?.length ?? 0"
        [openAlerts]="openAlerts.data()?.length ?? 0"
        (showAlerts)="go.emit('alerts')"
      />
    </div>
  `,
  host: { class: 'grid gap-4' },
})
export class ServerOverview {
  private readonly translations = inject(Translations);
  private readonly sizes = inject(ByteSizes);

  readonly agent = input.required<Agent>();
  readonly canManage = input.required<boolean>();
  readonly go = output<ServerTabId>();

  private readonly agentPk = computed(() => this.agent().id);
  protected readonly storage = inject(ServerUsage).storage(this.agentPk);
  protected readonly openAlerts = inject(Alerts).scoped(() => ({ agentId: this.agentPk() }));
  private readonly metrics = inject(Agents).metrics(this.agentPk);
  protected readonly update = inject(UpdateActions).agentUpdate(this.agent, this.canManage);

  protected readonly environments = computed(() =>
    this.storage.data()?.projects.reduce((sum, project) => sum + project.environments.length, 0) ?? 0);
  protected readonly memory = computed(() => this.gigabytes(this.agent().mem_used_gb, this.agent().mem_total_gb));
  protected readonly disk = computed(() => this.gigabytes(this.agent().disk_used_gb, this.agent().disk_total_gb));
  protected readonly diskPercent = computed(() => {
    const { disk_used_gb: used, disk_total_gb: total } = this.agent();
    return total ? ((used ?? 0) / total) * 100 : null;
  });
  protected readonly history = computed(() => {
    const points = this.metrics.data() ?? [];
    const total = this.agent().disk_total_gb;
    return {
      memory: points.map(point => point.mem_percent),
      disk: points.map(point => (total && point.disk_used_gb !== null ? (point.disk_used_gb / total) * 100 : null)),
      cpu: points.map(point => point.cpu_percent),
    };
  });

  private gigabytes(used: number | null, total: number | null): string {
    return used === null || total === null
      ? ''
      : this.translations.translate('agents:server.ofTotal', { used: this.sizes.amount(used), total: this.sizes.amount(total) });
  }
}
