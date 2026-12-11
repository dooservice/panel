import { Component, booleanAttribute, computed, inject, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMonitor } from '@ng-icons/lucide';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Badge } from '@shared/ui/badge';
import { Button } from '@shared/ui/button';
import type { AuthSession } from '../domain/auth.model';
import { UserAgent } from '../domain/user-agent';

/** Every session but this one can be closed. */
@Component({
  selector: 'ds-sessions-card',
  imports: [NgIcon, TranslatePipe, Badge, Button],
  viewProviders: [provideIcons({ lucideMonitor })],
  template: `
    <div class="card h-full">
      <div class="card-header">
        <h3 class="card-title flex items-center justify-between gap-2">
          {{ 'settings:sessions.title' | translate }}
          @if (hasOthers()) {
            <button dsButton type="button" variant="outline" [loading]="closingOthers()" (click)="closeOthers.emit()">
              {{ 'settings:sessions.closeOthers' | translate }}
            </button>
          }
        </h3>
      </div>
      <div class="card-content max-h-96 overflow-y-auto px-0">
        <ul class="divide-y divide-border">
          @for (row of rows(); track row.id) {
            <li class="flex items-center gap-3 px-6 py-3">
              <ng-icon name="lucideMonitor" size="1rem" class="shrink-0 text-muted-foreground" />
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium" [attr.title]="row.agent">{{ row.device }}</p>
                <p class="text-xs text-muted-foreground">{{ row.lastActive }}</p>
              </div>
              @if (row.current) {
                <ds-badge variant="success">{{ 'settings:sessions.current' | translate }}</ds-badge>
              } @else {
                <button dsButton type="button" variant="ghost" [loading]="closingId() === row.id" (click)="closed.emit(row.id)">
                  {{ 'settings:sessions.close' | translate }}
                </button>
              }
            </li>
          }
        </ul>
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class SessionsCard {
  private readonly translations = inject(Translations);
  private readonly dates = inject(DateFormats);

  readonly sessions = input.required<AuthSession[]>();
  readonly closingId = input<string | null>(null);
  readonly closingOthers = input(false, { transform: booleanAttribute });
  readonly closed = output<string>();
  readonly closeOthers = output();

  protected readonly hasOthers = computed(() => this.sessions().some(session => !session.current));
  protected readonly rows = computed(() => this.sessions().map(session => ({
    id: session.id,
    current: session.current,
    agent: session.user_agent,
    device: UserAgent.describe(session.user_agent) ?? this.translations.translate('settings:sessions.unknownDevice'),
    lastActive: this.translations.translate('settings:sessions.lastActive', {
      when: this.dates.relative(session.last_seen_at ?? session.created_at),
    }),
  })));
}
