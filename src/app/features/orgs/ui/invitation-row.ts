import { Component, booleanAttribute, computed, inject, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideRotateCw, lucideX } from '@ng-icons/lucide';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Badge } from '@shared/ui/badge';
import { RoleBadge } from '@shared/ui/role-badge';
import type { Invitation } from '../domain/invitation.model';

@Component({
  selector: 'ds-invitation-row',
  imports: [NgIcon, TranslatePipe, Badge, RoleBadge],
  viewProviders: [provideIcons({ lucideRotateCw, lucideX })],
  template: `
    <div class="min-w-0 flex-1">
      <p class="truncate text-sm text-foreground">{{ invitation().email }}</p>
      <p class="truncate text-xs text-muted-foreground">
        {{ 'orgs:invitations.invitedBy' | translate: { name: invitation().invited_by_name } }}
      </p>
    </div>

    @if (invitation().status === 'expired') {
      <ds-badge variant="warning">{{ 'orgs:invitations.expired' | translate }}</ds-badge>
    } @else {
      <ds-badge variant="muted">{{ 'orgs:invitations.expires' | translate: { when: expires() } }}</ds-badge>
    }

    <ds-role-badge [role]="invitation().role" />

    <button
      type="button"
      [disabled]="busy()"
      [attr.aria-label]="'orgs:invitations.resend' | translate"
      [title]="'orgs:invitations.resend' | translate"
      class="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
      (click)="resent.emit()"
    >
      <ng-icon name="lucideRotateCw" size="1rem" />
    </button>

    <button
      type="button"
      [disabled]="busy()"
      [attr.aria-label]="'orgs:invitations.revoke' | translate"
      [title]="'orgs:invitations.revoke' | translate"
      class="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-900/20"
      (click)="revoked.emit()"
    >
      <ng-icon name="lucideX" size="1rem" />
    </button>
  `,
  host: { class: 'flex items-center gap-3 px-6 py-2.5' },
})
export class InvitationRow {
  private readonly dates = inject(DateFormats);

  readonly invitation = input.required<Invitation>();
  readonly busy = input(false, { transform: booleanAttribute });
  readonly resent = output();
  readonly revoked = output();

  protected readonly expires = computed(() => this.dates.relative(this.invitation().expires_at));
}
