import { Component, inject, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown, lucideChevronRight } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Spinner } from '@shared/ui/spinner';
import { ProjectUsage } from '../data/project-usage';
import { DatabaseHealthReport } from '../ui/database-health-report';

/** Asked for only when the card is opened. */
@Component({
  selector: 'ds-database-health-card',
  imports: [NgIcon, TranslatePipe, Spinner, DatabaseHealthReport],
  viewProviders: [provideIcons({ lucideChevronDown, lucideChevronRight })],
  template: `
    <div class="card">
      <div class="p-5">
        <button type="button" class="flex w-full items-start gap-2 text-left" (click)="open.set(!open())">
          <ng-icon size="1rem" class="mt-0.5 shrink-0 text-muted-foreground" [name]="open() ? 'lucideChevronDown' : 'lucideChevronRight'" />
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-medium text-foreground">{{ 'resources:health.title' | translate }}</span>
            <span class="block text-xs text-muted-foreground">{{ 'resources:health.hint' | translate: { environment: environment() } }}</span>
          </span>
        </button>

        @if (open()) {
          <div class="mt-4">
            @if (health.isFetching()) {
              <div class="flex justify-center py-6">
                <svg dsSpinner class="h-5 w-5 text-muted-foreground" />
              </div>
            } @else if (!health.isError() && health.data(); as data) {
              <ds-database-health-report [health]="data" />
            } @else {
              <p class="py-3 text-sm text-muted-foreground">{{ 'resources:health.unreachable' | translate }}</p>
            }
          </div>
        }
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class DatabaseHealthCard {
  private readonly usage = inject(ProjectUsage);

  readonly projectId = input.required<string>();
  readonly environmentId = input.required<string>();
  readonly environment = input.required<string>();

  protected readonly open = signal(false);
  protected readonly health = this.usage.databaseHealth(this.projectId, this.environmentId, this.open);
}
