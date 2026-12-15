import { Component, computed, effect, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { ApiError } from '@core/http/api-error';
import { FailureToast } from '@core/http/failure-toast';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ActiveOrganization } from '@core/session/active-organization';
import { ReturnTo } from '@core/session/return-to';
import { Session } from '@core/session/session';
import { Account, AuthLayout } from '@features/auth';
import { Button } from '@shared/ui/button';
import { Spinner } from '@shared/ui/spinner';
import { Invitations } from '../data/invitations';
import type { InvitationStep } from '../domain/invitation.model';
import { InvitationClosed } from '../ui/invitation-closed';
import { InvitationSummary } from '../ui/invitation-summary';

@Component({
  selector: 'ds-invitation-page',
  imports: [TranslatePipe, AuthLayout, Button, Spinner, InvitationClosed, InvitationSummary],
  template: `
    @if (step() === 'loading' || step() === 'secondFactor') {
      <div class="flex min-h-screen items-center justify-center">
        <svg dsSpinner class="h-6 w-6 text-muted-foreground" />
      </div>
    } @else if (step() === 'closed') {
      <ds-invitation-closed [text]="closedText()" />
    } @else if (preview.data(); as invitation) {
      <ds-auth-layout [title]="'orgs:invitation.title' | translate" wide>
        <div class="space-y-5">
          <ds-invitation-summary [invitation]="invitation" />
          @if (step() === 'signedOut') {
            <div class="space-y-3">
              <p class="text-center text-sm text-muted-foreground">{{ 'orgs:invitation.signInFirst' | translate }}</p>
              <div class="grid grid-cols-2 gap-3">
                <button dsButton variant="outline" type="button" (click)="signIn()">{{ 'orgs:invitation.signIn' | translate }}</button>
                <button dsButton type="button" (click)="signUp(invitation.email)">{{ 'orgs:invitation.signUp' | translate }}</button>
              </div>
            </div>
          } @else if (step() === 'otherAccount') {
            <div class="space-y-3">
              <p class="text-center text-sm text-muted-foreground">
                {{ 'orgs:invitation.otherAccount' | translate: { email: invitation.email, current: session.user()?.email } }}
              </p>
              <button dsButton variant="outline" type="button" class="w-full" [loading]="logout.isPending()" (click)="signOut()">
                {{ 'orgs:invitation.signOut' | translate }}
              </button>
            </div>
          } @else if (step() === 'accept') {
            <button dsButton type="button" class="w-full" [loading]="accept.isPending()" (click)="join()">
              {{ 'orgs:invitation.accept' | translate }}
            </button>
          }
        </div>
      </ds-auth-layout>
    }
  `,
})
export class InvitationPage {
  private readonly router = inject(Router);
  private readonly failureToast = inject(FailureToast);
  private readonly returnTo = inject(ReturnTo);
  private readonly translations = inject(Translations);
  private readonly organization = inject(ActiveOrganization);
  private readonly invitations = inject(Invitations);
  protected readonly session = inject(Session);

  readonly token = input.required<string>();

  protected readonly preview = this.invitations.preview(this.token);
  protected readonly accept = this.invitations.accept();
  protected readonly logout = inject(Account).logout();

  private readonly here = computed(() => `/invitations/${this.token()}`);
  protected readonly step = computed<InvitationStep>(() => {
    if (this.session.isPending() || this.preview.isPending()) {
      return 'loading';
    }
    if (this.session.needsSecondFactor()) {
      return 'secondFactor';
    }
    if (this.preview.isError() || this.preview.data()?.status !== 'pending') {
      return 'closed';
    }
    const user = this.session.user();
    if (user === null) {
      return 'signedOut';
    }
    return user.email.toLowerCase() === this.preview.data()?.email.toLowerCase() ? 'accept' : 'otherAccount';
  });
  protected readonly closedText = computed(() => {
    const error = this.preview.error();
    if (error) {
      return ApiError.from(error)?.problem.code === 'invitation_not_found'
        ? this.translations.translate('orgs:invitation.missing')
        : error.message;
    }
    return this.translations.translate(`orgs:invitation.${this.preview.data()?.status}`);
  });

  constructor() {
    effect(() => {
      if (this.session.isAuthenticated()) {
        this.returnTo.forget();
      }
    });
    effect(() => {
      if (this.step() === 'secondFactor') {
        this.returnTo.remember(this.here());
        void this.router.navigateByUrl('/two-factor', { replaceUrl: true, state: { from: this.here() } });
      }
    });
  }

  protected signIn(): void {
    this.returnTo.remember(this.here());
    void this.router.navigateByUrl('/sign-in', { state: { from: this.here() } });
  }

  protected signUp(email: string): void {
    this.returnTo.remember(this.here());
    void this.router.navigate(['/sign-up'], { queryParams: { email }, state: { from: this.here() } });
  }

  protected signOut(): void {
    this.returnTo.remember(this.here());
    this.logout.mutate();
  }

  protected join(): void {
    this.accept.mutate(this.token(), {
      onSuccess: org => {
        this.organization.choose(org.id);
        toast(this.translations.translate('orgs:invitation.joined', { org: org.name }));
        void this.router.navigateByUrl('/', { replaceUrl: true });
      },
      onError: error => this.failureToast.show('orgs:invitation.acceptFailed', error),
    });
  }
}
