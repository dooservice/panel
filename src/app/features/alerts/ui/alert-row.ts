import { Component, computed, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideTriangleAlert } from '@ng-icons/lucide';
import { DateFormats } from '@core/i18n/date-formats';
import { AlertTexts } from '../domain/alert-texts';
import type { Alert } from '../domain/alert.model';
import { AlertDelivery } from './alert-delivery';

@Component({
  selector: 'li[dsAlertRow]',
  imports: [NgIcon, AlertDelivery],
  viewProviders: [provideIcons({ lucideCircleCheck, lucideTriangleAlert })],
  template: `
    @if (resolved()) {
      <ng-icon name="lucideCircleCheck" size="1rem" class="mt-0.5 shrink-0 text-brand-teal" />
    } @else {
      <ng-icon name="lucideTriangleAlert" size="1rem" class="mt-0.5 shrink-0 text-amber-600 dark:text-amber-500" />
    }
    <div class="min-w-0 flex-1">
      <p class="text-sm text-foreground">
        <span class="font-medium">{{ alert().subject }}</span>
        <span class="text-muted-foreground"> — {{ summary() }}</span>
      </p>
      <p class="mt-0.5 text-xs text-muted-foreground">
        @if (detail()) {
          <span>{{ detail() }} · </span>
        }
        {{ occurredAt() }}
      </p>
    </div>
    <ds-alert-delivery [alert]="alert()" />
  `,
  host: { class: 'flex items-start gap-3 px-5 py-3.5' },
})
export class AlertRow {
  private readonly texts = inject(AlertTexts);
  private readonly dates = inject(DateFormats);

  readonly alert = input.required<Alert>();

  protected readonly resolved = computed(() => this.alert().state === 'resolved');
  protected readonly summary = computed(() => this.texts.summary(this.alert()));
  protected readonly detail = computed(() => this.texts.detail(this.alert()));
  protected readonly occurredAt = computed(() => this.dates.relative(this.alert().occurred_at));
}
