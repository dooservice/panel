import { Component, booleanAttribute, input, output, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTriangleAlert } from '@ng-icons/lucide';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';

@Component({
  selector: 'ds-delete-account-card',
  imports: [
    NgIcon, BrnDialogContent, TranslatePipe, Button, Dialog, DialogBody,
    DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
  ],
  viewProviders: [provideIcons({ lucideTriangleAlert })],
  template: `
    <div class="card border-red-600/20">
      <div class="card-header">
        <h3 class="card-title flex items-center gap-2 text-red-700">
          <ng-icon name="lucideTriangleAlert" size="1rem" />{{ 'auth:deleteAccount.title' | translate }}
        </h3>
      </div>
      <div class="card-content bg-red-500/5 rounded-b-md">
        <p class="text-sm text-muted-foreground mb-4">{{ 'auth:deleteAccount.description' | translate }}</p>
        <button dsButton type="button" variant="destructive" (click)="open.set(true)">{{ 'auth:deleteAccount.button' | translate }}</button>
      </div>
    </div>

    <ds-dialog [(open)]="open">
      <ds-dialog-content *brnDialogContent>
        <div dsDialogHeader>
          <h2 dsDialogTitle>{{ 'auth:deleteAccount.dialogTitle' | translate }}</h2>
        </div>
        <div dsDialogBody>
          <p dsDialogDescription>{{ 'auth:deleteAccount.dialogDescription' | translate }}</p>
        </div>
        <div dsDialogFooter>
          <button dsButton type="button" variant="destructive" [loading]="deleting()" (click)="confirmed.emit()">
            {{ 'auth:deleteAccount.confirm' | translate }}
          </button>
        </div>
      </ds-dialog-content>
    </ds-dialog>
  `,
  host: { class: 'block' },
})
export class DeleteAccountCard {
  readonly deleting = input(false, { transform: booleanAttribute });
  readonly confirmed = output();

  protected readonly open = signal(false);
}
