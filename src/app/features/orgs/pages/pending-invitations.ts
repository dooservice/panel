import { Component, computed, inject } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureToast } from '@core/http/failure-toast';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Invitations } from '../data/invitations';
import type { Invitation } from '../domain/invitation.model';
import { InvitationRow } from '../ui/invitation-row';

/** Hidden when there are none. */
@Component({
  selector: 'ds-pending-invitations',
  imports: [TranslatePipe, InvitationRow],
  template: `
    @if (invitations().length > 0) {
      <div class="border-t border-zinc-600/20">
        <p class="px-6 pt-4 pb-1 text-xs font-medium text-muted-foreground">{{ 'orgs:invitations.title' | translate }}</p>
        <ul class="divide-y divide-zinc-600/20">
          @for (invitation of invitations(); track invitation.id) {
            <li>
              <ds-invitation-row [invitation]="invitation" [busy]="busy()" (resent)="resend(invitation)" (revoked)="revoke(invitation)" />
            </li>
          }
        </ul>
      </div>
    }
  `,
})
export class PendingInvitations {
  private readonly translations = inject(Translations);
  private readonly failureToast = inject(FailureToast);
  private readonly service = inject(Invitations);

  private readonly pending = this.service.pending();
  private readonly resending = this.service.resend();
  private readonly revoking = this.service.revoke();

  protected readonly invitations = computed(() => this.pending.data() ?? []);
  protected readonly busy = computed(() => this.resending.isPending() || this.revoking.isPending());

  protected resend(invitation: Invitation): void {
    this.resending.mutate(invitation.id, {
      onSuccess: () => toast(this.translations.translate('orgs:invitations.sent'), {
        description: this.translations.translate('orgs:invitations.sentTo', { email: invitation.email }),
      }),
      onError: error => this.failureToast.show('orgs:invitations.resendFailed', error),
    });
  }

  protected revoke(invitation: Invitation): void {
    this.revoking.mutate(invitation.id, {
      onError: error => this.failureToast.show('orgs:invitations.revokeFailed', error),
    });
  }
}
