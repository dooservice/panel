import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { AuthLayout } from '@features/auth';

@Component({
  selector: 'ds-invitation-closed',
  imports: [RouterLink, TranslatePipe, AuthLayout],
  template: `
    <ds-auth-layout [title]="'orgs:invitation.title' | translate" wide>
      <div class="space-y-5 text-center">
        <p class="text-sm text-muted-foreground">{{ text() }}</p>
        <a routerLink="/" class="text-sm font-medium text-brand-teal hover:text-brand-teal-dark">{{ 'orgs:invitation.home' | translate }}</a>
      </div>
    </ds-auth-layout>
  `,
})
export class InvitationClosed {
  readonly text = input.required<string>();
}
