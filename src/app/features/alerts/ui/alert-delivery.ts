import { Component, computed, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMailCheck, lucideMailWarning } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { Alert } from '../domain/alert.model';

@Component({
  selector: 'ds-alert-delivery',
  imports: [NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideMailCheck, lucideMailWarning })],
  template: `
    @if (notified()) {
      <span class="mt-0.5 flex shrink-0 items-center gap-1 text-xs text-muted-foreground" [attr.title]="addresses()">
        <ng-icon name="lucideMailCheck" size="0.875rem" class="text-brand-teal" />
        {{ 'alerts:deliveredTo' | translate: { count: alert().notified_count } }}
        @if (failed() > 0) {
          <span class="text-amber-700 dark:text-amber-500"> · {{ 'alerts:failedTo' | translate: { count: failed() } }}</span>
        }
      </span>
    } @else {
      <span class="mt-0.5 flex shrink-0 items-center gap-1 text-xs text-amber-700 dark:text-amber-500" [title]="'alerts:notNotified' | translate">
        <ng-icon name="lucideMailWarning" size="0.875rem" />
        {{ 'alerts:notSent' | translate }}
      </span>
    }
  `,
  host: { class: 'contents' },
})
export class AlertDelivery {
  readonly alert = input.required<Alert>();

  protected readonly notified = computed(() => this.alert().notified_at !== null);
  protected readonly failed = computed(() => (this.alert().deliveries ?? []).filter(delivery => !delivery.delivered).length);
  protected readonly addresses = computed(() => (this.alert().deliveries ?? []).map(delivery => delivery.address).join('\n') || null);
}
