import { Component, computed, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideClock, lucideTrash2 } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { Enrollment } from '../data/enrollment';
import { EnrollmentTokens } from '../domain/enrollment-tokens';

@Component({
  selector: 'ds-enrollment-invitations',
  imports: [NgIcon, TranslatePipe, Button],
  viewProviders: [provideIcons({ lucideClock, lucideTrash2 })],
  template: `
    @if (pending().length > 0) {
      <div class="card">
        <div class="card-content p-5">
          <div class="mb-4">
            <p class="text-sm font-medium text-foreground">{{ 'agents:invitations.title' | translate }}</p>
            <p class="text-xs text-muted-foreground">{{ 'agents:invitations.description' | translate }}</p>
          </div>

          <ul class="space-y-2">
            @for (invitation of pending(); track invitation.id) {
              <li
                class="group flex items-center gap-3 rounded-md border border-border bg-muted/40 px-3 py-2.5 transition-colors hover:border-zinc-300 dark:hover:border-zinc-600"
              >
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm text-foreground">{{ invitation.label || ('agents:invitations.unlabelled' | translate) }}</p>
                  <p class="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    <ng-icon name="lucideClock" size="0.75rem" class="shrink-0" />
                    {{ invitation.expires }}
                  </p>
                </div>
                <button
                  dsButton
                  variant="ghost"
                  type="button"
                  class="w-auto shrink-0 px-2 text-muted-foreground hover:text-red-600 dark:hover:text-red-400"
                  [loading]="revoking.isPending() && revoking.variables() === invitation.id"
                  [attr.aria-label]="'agents:invitations.revoke' | translate"
                  (click)="revoking.mutate(invitation.id)"
                >
                  <ng-icon name="lucideTrash2" size="1rem" />
                </button>
              </li>
            }
          </ul>
        </div>
      </div>
    }
  `,
  host: { class: 'contents' },
})
export class EnrollmentInvitations {
  private readonly translations = inject(Translations);
  private readonly enrollment = inject(Enrollment);

  private readonly tokens = this.enrollment.tokens();
  protected readonly revoking = this.enrollment.revoke();

  protected readonly pending = computed(() => (this.tokens.data() ?? [])
    .filter(token => EnrollmentTokens.state(token) === 'active')
    .map(token => ({ id: token.id, label: token.label, expires: this.expires(EnrollmentTokens.hoursLeft(token)) })));

  private expires(hoursLeft: number): string {
    const when = hoursLeft >= 1
      ? this.translations.translate('agents:invitations.inHours', { count: hoursLeft })
      : this.translations.translate('agents:invitations.soon');
    return this.translations.translate('agents:invitations.expires', { when });
  }
}
