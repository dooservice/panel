import { Component, computed, inject, signal } from '@angular/core';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Session } from '@core/session/session';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { Security } from '../data/security';
import type { SecurityStep } from '../domain/auth.model';
import { PasswordCard } from './password-card';
import { RecoveryCodesPanel } from '../ui/recovery-codes-panel';
import { SessionsCard } from '../ui/sessions-card';
import { SettingsLayout } from '../ui/settings-layout';
import { TwoFactorCard } from '../ui/two-factor-card';
import { AuthenticatorSetup } from './authenticator-setup';

@Component({
  selector: 'ds-security-settings',
  imports: [
    BrnDialogContent, TranslatePipe, Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle, PasswordCard,
    RecoveryCodesPanel, SessionsCard, SettingsLayout, TwoFactorCard, AuthenticatorSetup,
  ],
  template: `
    <ds-settings-layout>
      <div class="grid gap-6 xl:grid-cols-2">
        <div class="space-y-6">
          <ds-two-factor-card [status]="mfaStatus.data()" [renewing]="regenerate.isPending()" (renew)="renew()" (changeApp)="changeApp()" />
          <ds-password-card />
        </div>
        <ds-sessions-card
          [sessions]="sessionList()"
          [closingId]="closingId()"
          [closingOthers]="closeOthers.isPending()"
          (closed)="close.mutate($event)"
          (closeOthers)="closeOthers.mutate()"
        />
      </div>
    </ds-settings-layout>

    <ds-dialog [open]="step() !== null" (closed)="step.set(null)">
      <ds-dialog-content *brnDialogContent>
        <div dsDialogHeader>
          <h2 dsDialogTitle>{{ dialogTitleKey() | translate }}</h2>
        </div>
        <div dsDialogBody>
          @if (codes(); as codes) {
            <ds-recovery-codes-panel [codes]="codes" [email]="email()" (done)="step.set(null)" />
          } @else if (step()) {
            <ds-authenticator-setup (confirmed)="showCodes($event)" />
          }
        </div>
      </ds-dialog-content>
    </ds-dialog>
  `,
})
export class SecuritySettings {
  private readonly session = inject(Session);
  private readonly security = inject(Security);

  protected readonly mfaStatus = this.security.mfaStatus();
  protected readonly sessions = this.security.sessions();
  protected readonly regenerate = this.security.regenerateRecoveryCodes();
  protected readonly close = this.security.closeSession();
  protected readonly closeOthers = this.security.closeOtherSessions();

  protected readonly step = signal<SecurityStep>(null);
  protected readonly codes = computed(() => {
    const step = this.step();
    return step?.kind === 'codes' ? step.codes : null;
  });
  protected readonly dialogTitleKey = computed(() =>
    this.codes() ? 'settings:security.codesTitle' : 'settings:security.changeAppTitle',
  );
  protected readonly email = computed(() => this.session.user()?.email ?? '');
  protected readonly sessionList = computed(() => this.sessions.data() ?? []);
  protected readonly closingId = computed(() => (this.close.isPending() ? this.close.variables() ?? null : null));

  protected renew(): void {
    this.regenerate.mutate(undefined, { onSuccess: ({ recovery_codes }) => this.showCodes(recovery_codes) });
  }

  protected changeApp(): void {
    this.step.set({ kind: 'authenticator' });
  }

  protected showCodes(codes: string[]): void {
    this.step.set({ kind: 'codes', codes });
  }
}
