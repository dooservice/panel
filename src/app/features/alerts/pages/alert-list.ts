import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { LoadFailure } from '@shared/ui/load-failure';
import { Alerts } from '../data/alerts';
import type { AlertScope } from '../domain/alert.model';
import { AlertRow } from '../ui/alert-row';

@Component({
  selector: 'ds-alert-list',
  imports: [TranslatePipe, Button, ContentSkeleton, LoadFailure, AlertRow],
  template: `
    @if (history.isPending()) {
      <ds-content-skeleton />
    } @else if (history.isError()) {
      <ds-load-failure [error]="history.error()" (retry)="history.refetch()" />
    } @else if (alerts().length === 0) {
      <div class="card">
        <div class="card-content p-8 text-center">
          <p class="text-sm text-foreground">{{ 'alerts:empty.title' | translate }}</p>
          <p class="mt-1 text-xs text-muted-foreground">{{ 'alerts:empty.hint' | translate }}</p>
        </div>
      </div>
    } @else {
      <div class="card">
        <div class="card-content p-0">
          <ul class="divide-y divide-border">
            @for (alert of alerts(); track alert.id) {
              <li dsAlertRow [alert]="alert"></li>
            }
          </ul>
          @if (history.hasNextPage()) {
            <div class="flex justify-center border-t border-border p-3">
              <button dsButton variant="outline" type="button" [loading]="history.isFetchingNextPage()" (click)="loadMore()">
                {{ 'common:loadMore' | translate }}
              </button>
            </div>
          }
        </div>
      </div>
    }
  `,
  host: { class: 'block' },
})
export class AlertList {
  readonly scope = input<AlertScope>({});

  protected readonly history = inject(Alerts).history(this.scope);
  protected readonly alerts = computed(() => this.history.data() ?? []);

  protected loadMore(): void {
    void this.history.fetchNextPage();
  }
}
