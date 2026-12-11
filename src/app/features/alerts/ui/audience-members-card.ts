import { Component, booleanAttribute, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { AlertLevel, AlertMember } from '../domain/alert.model';
import { LevelSelect } from './level-select';

/** The owners and administrators who get alerts; the person changes only their own level. */
@Component({
  selector: 'ds-audience-members-card',
  imports: [TranslatePipe, LevelSelect],
  template: `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title font-sans text-base font-semibold">{{ 'alerts:audience.members' | translate }}</h3>
        <p class="card-description">{{ 'alerts:audience.membersHint' | translate }}</p>
      </div>
      <div class="card-content divide-y divide-border p-0">
        @for (member of members(); track member.user_id) {
          <div class="flex items-center justify-between gap-4 px-6 py-3">
            <div class="min-w-0">
              <p class="truncate text-sm font-medium">{{ member.name || member.email }}</p>
              <p class="truncate text-xs text-muted-foreground">
                {{ member.email }} · {{ 'orgs:roles.' + member.role | translate }}
              </p>
            </div>
            @if (member.me) {
              <ds-level-select [value]="member.level" [disabled]="saving()" (changed)="myLevelChange.emit($event)" />
            } @else {
              <span class="text-sm text-muted-foreground">{{ 'alerts:audience.level.' + member.level | translate }}</span>
            }
          </div>
        }
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class AudienceMembersCard {
  readonly members = input.required<AlertMember[]>();
  readonly saving = input(false, { transform: booleanAttribute });
  readonly myLevelChange = output<AlertLevel>();
}
