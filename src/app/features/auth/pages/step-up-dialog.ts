import { Component, computed, inject, signal } from '@angular/core';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { StepUp } from '@core/auth/step-up';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { Security } from '../data/security';
import { SecondFactorCode } from '../domain/second-factor-code';
import { SecondFactorInput } from '../ui/second-factor-input';

@Component({
  selector: 'ds-step-up-dialog',
  imports: [
    BrnDialogContent, TranslatePipe, Button, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogTitle, SecondFactorInput,
  ],
  template: `
    <ds-dialog [open]="stepUp.asking()" (closed)="finish(false)">
      <ds-dialog-content *brnDialogContent>
        <form (submit)="submit($event)">
          <div dsDialogHeader>
            <h2 dsDialogTitle>{{ 'auth:stepUp.title' | translate }}</h2>
          </div>
          <div dsDialogBody class="space-y-4">
            <p dsDialogDescription>{{ 'auth:stepUp.description' | translate }}</p>
            <ds-second-factor-input [disabled]="unlock.isPending()" [(code)]="code" />
            @if (unlock.isError()) {
              <p class="text-sm text-red-600 text-center">{{ unlock.error()?.message }}</p>
            }
          </div>
          <div dsDialogFooter>
            <button dsButton type="submit" [loading]="unlock.isPending()" [disabled]="!sendable()">{{ 'auth:stepUp.confirm' | translate }}</button>
          </div>
        </form>
      </ds-dialog-content>
    </ds-dialog>
  `,
})
export class StepUpDialog {
  protected readonly stepUp = inject(StepUp);
  protected readonly unlock = inject(Security).unlock();
  protected readonly code = signal('');
  protected readonly sendable = computed(() => SecondFactorCode.isSendable(this.code()));

  protected submit(event: Event): void {
    event.preventDefault();
    if (!this.sendable()) {
      return;
    }
    this.unlock.mutate(this.code(), {
      onSuccess: () => this.finish(true),
      onError: () => this.code.set(''),
    });
  }

  protected finish(unlocked: boolean): void {
    this.unlock.reset();
    this.code.set('');
    this.stepUp.finish(unlocked);
  }
}
