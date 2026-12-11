import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTriangleAlert } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Alerts } from '../data/alerts';
import { GROUPS_SHOWN } from '../domain/constants';

@Component({
  selector: 'ds-alert-banner',
  imports: [RouterLink, NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideTriangleAlert })],
  template: `
    @if (alerts().length > 0) {
      <div class="card" [class]="critical() ? 'border-red-300 dark:border-red-900/60' : 'border-amber-300 dark:border-amber-900/60'">
        <div class="card-content flex flex-wrap items-start justify-between gap-3 p-4">
          <div class="flex min-w-0 items-start gap-2.5">
            <ng-icon
              name="lucideTriangleAlert"
              size="1rem"
              class="mt-0.5 shrink-0"
              [class]="critical() ? 'text-red-600' : 'text-amber-600'"
            />
            <div class="min-w-0 space-y-0.5">
              <p class="text-sm font-medium text-foreground">{{ 'alerts:open' | translate: { count: alerts().length } }}</p>
              @for (line of lines(); track line.kind) {
                <p class="text-sm" [class]="line.critical ? 'text-red-700 dark:text-red-400' : 'text-amber-700 dark:text-amber-400'">
                  {{ line.what }}
                  <span class="text-muted-foreground"> · {{ line.where }}</span>
                </p>
              }
              @if (hidden() > 0) {
                <p class="text-xs text-muted-foreground">{{ 'alerts:moreKinds' | translate: { count: hidden() } }}</p>
              }
            </div>
          </div>
          <a routerLink="/alerts" class="text-sm text-brand-teal hover:underline">{{ 'alerts:seeAlerts' | translate }}</a>
        </div>
      </div>
    }
  `,
  host: { class: 'contents' },
})
export class AlertBanner {
  private readonly translations = inject(Translations);
  private readonly open = inject(Alerts).open();

  protected readonly alerts = computed(() => this.open.data() ?? []);
  protected readonly groups = computed(() => {
    const byKind = new Map<string, { kind: string; critical: boolean; count: number; servers: Set<string> }>();
    for (const alert of this.alerts()) {
      const group = byKind.get(alert.kind)
        ?? { kind: alert.kind, critical: alert.severity !== 'warning', count: 0, servers: new Set<string>() };
      group.count += 1;
      group.servers.add(alert.agent_id);
      byKind.set(alert.kind, group);
    }
    return [...byKind.values()].sort((a, b) => Number(b.critical) - Number(a.critical) || b.count - a.count);
  });
  protected readonly critical = computed(() => this.groups().some(group => group.critical));
  protected readonly lines = computed(() => this.groups().slice(0, GROUPS_SHOWN).map(group => ({
    kind: group.kind,
    critical: group.critical,
    what: this.translations.translate(`alerts:group.${group.kind}`, {
      count: group.count, defaultValue: `${group.count} · ${group.kind}`,
    }),
    where: this.translations.translate('alerts:onServers', { count: group.servers.size }),
  })));
  protected readonly hidden = computed(() => this.groups().length - GROUPS_SHOWN);
}
