import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Alerts } from '../data/alerts';
import type { AlertScope } from '../domain/alert.model';
import { AlertRow } from '../ui/alert-row';

@Component({
  selector: 'ds-open-alerts',
  imports: [TranslatePipe, AlertRow],
  template: `
    <div class="card">
      <div class="card-content grid gap-3 p-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{{ 'alerts:openNow.title' | translate }}</h2>
          @if (open().length > 0) {
            <span class="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
              {{ 'alerts:openNow.count' | translate: { count: open().length } }}
            </span>
          }
        </div>
        @if (open().length === 0) {
          <p class="text-sm text-muted-foreground">{{ 'alerts:openNow.none' | translate }}</p>
        } @else {
          <ul class="divide-y divide-border">
            @for (alert of open(); track alert.id) {
              <li dsAlertRow [alert]="alert"></li>
            }
          </ul>
        }
      </div>
    </div>
  `,
})
export class OpenAlerts {
  readonly scope = input.required<AlertScope>();

  private readonly scoped = inject(Alerts).scoped(this.scope);
  protected readonly open = computed(() => this.scoped.data() ?? []);
}
