import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHardDrive, lucideMemoryStick, lucideServer, lucideTriangleAlert } from '@ng-icons/lucide';
import { ByteSizes } from '@core/i18n/byte-sizes';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Badge } from '@shared/ui/badge';
import { StatusDot } from '@shared/ui/status-dot';
import type { Agent } from '../domain/agent.model';
import { AgentRules } from '../domain/agent-rules';
import { SERVER_STATE_TONES } from '../domain/constants';
import { UsageMeter } from './usage-meter';

@Component({
  selector: 'ds-agent-card',
  imports: [RouterLink, NgIcon, TranslatePipe, Badge, StatusDot, UsageMeter],
  viewProviders: [provideIcons({ lucideHardDrive, lucideMemoryStick, lucideServer, lucideTriangleAlert })],
  template: `
    <div data-tour="server-card" class="card group flex flex-col p-5 transition-colors hover:border-zinc-300 dark:hover:border-zinc-600">
      <div class="flex items-start justify-between gap-3">
        <div class="flex min-w-0 items-center gap-2.5">
          <ng-icon name="lucideServer" size="1.25rem" class="flex-none text-muted-foreground" />
          <a
            [routerLink]="link()"
            class="block min-w-0 truncate font-serif text-xl leading-tight tracking-normal text-foreground transition-colors hover:text-brand-teal"
          >
            {{ name() }}
          </a>
        </div>
        @if (openAlerts() > 0) {
          <a
            [routerLink]="link()"
            fragment="alerts"
            [title]="'alerts:openOnServer' | translate: { count: openAlerts() }"
            class="shrink-0"
          >
            <ds-badge [variant]="critical() ? 'danger' : 'warning'"><ng-icon name="lucideTriangleAlert" size="0.875rem" />{{ openAlerts() }}</ds-badge>
          </a>
        }
      </div>

      <div class="mt-4 flex flex-wrap items-center gap-1.5">
        <ds-status-dot class="text-xs font-medium" [tone]="stateTone()" [label]="'agents:state.' + state() | translate" />
        @if (agent().region) {
          <span class="inline-flex items-center rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-foreground dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">{{ agent().region }}</span>
        }
        @if (agent().update_required) {
          <ds-badge variant="danger">{{ 'agents:update.badgeRequired' | translate }}</ds-badge>
        }
      </div>

      @if (agent().online) {
        <div class="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-4 dark:border-zinc-700/50">
          <ds-usage-meter icon="lucideMemoryStick" [label]="'agents:memory' | translate" [percent]="agent().mem_percent" [detail]="memory()" />
          <ds-usage-meter icon="lucideHardDrive" [label]="'agents:disk' | translate" [percent]="diskPercent()" [detail]="disk()" />
        </div>
      }
    </div>
  `,
})
export class AgentCard {
  private readonly translations = inject(Translations);
  private readonly sizes = inject(ByteSizes);

  readonly agent = input.required<Agent>();
  readonly openAlerts = input(0);
  readonly critical = input(false);

  protected readonly name = computed(() => AgentRules.displayName(this.agent()));
  protected readonly link = computed(() => `/servers/${this.agent().id}`);
  protected readonly state = computed(() => AgentRules.state(this.agent()));
  protected readonly stateTone = computed(() => SERVER_STATE_TONES[this.state()]);
  protected readonly memory = computed(() => this.usage(this.agent().mem_used_gb, this.agent().mem_total_gb));
  protected readonly disk = computed(() => this.usage(this.agent().disk_used_gb, this.agent().disk_total_gb));
  protected readonly diskPercent = computed(() => {
    const { disk_used_gb: used, disk_total_gb: total } = this.agent();
    return used === null || !total ? null : (used / total) * 100;
  });

  private usage(used: number | null, total: number | null): string | null {
    return used === null || total === null ? null : this.translations.translate('agents:server.ofTotal', { used: this.sizes.amount(used), total: this.sizes.amount(total) });
  }
}
