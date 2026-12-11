import { Component, computed, inject, model, signal } from '@angular/core';
import { FormField, FormRoot, type TreeValidationResult, form, validateStandardSchema } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSend } from '@ng-icons/lucide';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { FieldSchemas } from '@core/forms/field-schemas';
import { ServerFieldErrors } from '@core/forms/server-field-errors';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { Input } from '@shared/ui/input';
import { InputField } from '@shared/ui/input-field';
import { Invitations } from '../data/invitations';
import { EMPTY_INVITE } from '../domain/constants';
import { OrgRules } from '../domain/org-rules';
import type { OrgRole } from '../domain/orgs.model';
import { OrgRoleSelect } from '../ui/org-role-select';

@Component({
  selector: 'ds-invite-member-dialog',
  imports: [
    FormField, FormRoot, NgIcon, BrnDialogContent, TranslatePipe, FieldErrorPipe, Button, Dialog, DialogBody, DialogContent,
    DialogDescription, DialogFooter, DialogHeader, DialogTitle, Input, InputField, OrgRoleSelect,
  ],
  viewProviders: [provideIcons({ lucideSend })],
  template: `
    <ds-dialog [(open)]="open">
      <ds-dialog-content *brnDialogContent>
        <form [formRoot]="inviteForm">
          <div dsDialogHeader>
            <h2 dsDialogTitle>{{ 'orgs:members.inviteTitle' | translate }}</h2>
            <p dsDialogDescription>{{ 'orgs:members.inviteDescription' | translate }}</p>
          </div>

          <div dsDialogBody class="space-y-4">
            <ds-input-field for="invite-email" [label]="'orgs:members.email' | translate" [error]="inviteForm.email | fieldError">
              <input
                dsInput
                id="invite-email"
                type="email"
                [placeholder]="'orgs:members.emailPlaceholder' | translate"
                [formField]="inviteForm.email"
              />
            </ds-input-field>

            <div class="block space-y-1.5">
              <span class="text-sm font-medium">{{ 'orgs:members.role' | translate }}</span>
              <ds-org-role-select [role]="role()" (roleChange)="chooseRole($event)" />
              <span class="text-xs text-muted-foreground">{{ roleHint() | translate }}</span>
            </div>

            @if (failure()) {
              <p class="text-sm text-red-600 dark:text-red-400">{{ failure() }}</p>
            }
          </div>

          <div dsDialogFooter>
            <button dsButton variant="outline" type="button" (click)="open.set(false)">{{ 'common:cancel' | translate }}</button>
            <button dsButton type="submit" [loading]="invite.isPending()">
              <ng-icon name="lucideSend" size="1rem" />
              {{ 'orgs:invitations.send' | translate }}
            </button>
          </div>
        </form>
      </ds-dialog-content>
    </ds-dialog>
  `,
})
export class InviteMemberDialog {
  private readonly schemas = inject(FieldSchemas);
  private readonly serverErrors = inject(ServerFieldErrors);
  private readonly translations = inject(Translations);

  readonly open = model(false);

  protected readonly invite = inject(Invitations).invite();
  private readonly values = signal(EMPTY_INVITE);
  protected readonly role = computed(() => this.values().role);

  protected readonly inviteForm = form(this.values, path => {
    validateStandardSchema(path.email, this.schemas.email);
  }, {
    submission: { action: () => this.send() },
  });

  protected readonly roleHint = computed(() =>
    OrgRules.isScoped(this.role()) ? 'orgs:members.roleScopedHint' : 'orgs:members.roleFullHint');
  protected readonly failure = computed(() => {
    if (!this.invite.isError() || this.inviteForm.email().errors().length > 0) {
      return '';
    }
    return this.invite.error()?.message || this.translations.translate('orgs:members.inviteFailed');
  });

  protected chooseRole(role: OrgRole): void {
    this.values.update(values => ({ ...values, role }));
  }

  private async send(): Promise<TreeValidationResult> {
    const email = this.values().email.trim();
    try {
      await this.invite.mutateAsync({ email, role: this.role() });
    } catch (error) {
      return this.serverErrors.of(error, this.inviteForm);
    }
    toast(this.translations.translate('orgs:invitations.sent'), {
      description: this.translations.translate('orgs:invitations.sentTo', { email }),
    });
    this.inviteForm().reset(EMPTY_INVITE);
    this.open.set(false);
    return undefined;
  }
}
