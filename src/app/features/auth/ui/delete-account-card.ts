import { Component, booleanAttribute, input, output, signal } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ConfirmDialog } from '@shared/ui/confirm-dialog';
import { DangerCard } from '@shared/ui/danger-card';

@Component({
  selector: 'ds-delete-account-card',
  imports: [TranslatePipe, ConfirmDialog, DangerCard],
  template: `
    <ds-danger-card
      [title]="'auth:deleteAccount.title' | translate"
      [description]="'auth:deleteAccount.description' | translate"
      [action]="'auth:deleteAccount.button' | translate"
      (asked)="open.set(true)"
    />
    <ds-confirm-dialog
      [(open)]="open"
      [title]="'auth:deleteAccount.dialogTitle' | translate"
      [description]="'auth:deleteAccount.dialogDescription' | translate"
      [action]="'auth:deleteAccount.confirm' | translate"
      [busy]="deleting()"
      (confirmed)="confirmed.emit()"
    />
  `,
  host: { class: 'block' },
})
export class DeleteAccountCard {
  readonly deleting = input(false, { transform: booleanAttribute });
  readonly confirmed = output();

  protected readonly open = signal(false);
}
