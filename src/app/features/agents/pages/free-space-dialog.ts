import { Component, inject, input, model, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHardDrive } from '@ng-icons/lucide';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizes } from '@core/i18n/byte-sizes';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { ServerCleaning } from '../data/server-cleaning';
import { FREE_SPACE_DAYS } from '../domain/constants';

@Component({
  selector: 'ds-free-space-dialog',
  imports: [
    NgIcon, BrnDialogContent, TranslatePipe, Button, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader,
    DialogTitle,
  ],
  viewProviders: [provideIcons({ lucideHardDrive })],
  template: `
    <ds-dialog [(open)]="open">
      <ds-dialog-content *brnDialogContent>
        <div dsDialogHeader>
          <h2 dsDialogTitle>{{ 'agents:gitd.freeSpace' | translate }}</h2>
          <p dsDialogDescription>{{ 'agents:gitd.freeHint' | translate }}</p>
        </div>
        <div dsDialogBody class="space-y-3 py-5">
          <p class="text-xs font-medium text-muted-foreground">{{ 'agents:gitd.unusedFor' | translate }}</p>
          <div role="radiogroup" class="grid grid-cols-2 gap-2">
            @for (option of options; track option) {
              <button
                type="button"
                role="radio"
                class="rounded-md border px-3 py-2.5 text-sm transition-colors"
                [class]="days() === option
                  ? 'border-brand-teal bg-brand-teal-light/30 font-medium text-foreground'
                  : 'border-border text-muted-foreground hover:bg-muted'"
                [attr.aria-checked]="days() === option"
                (click)="days.set(option)"
              >
                {{ 'agents:gitd.days' | translate: { count: option } }}
              </button>
            }
          </div>
          <p class="text-xs text-muted-foreground">{{ 'agents:gitd.freeSafe' | translate }}</p>
        </div>
        <div dsDialogFooter class="gap-2">
          <button dsButton variant="ghost" (click)="open.set(false)">{{ 'agents:gitd.cancel' | translate }}</button>
          <button dsButton [loading]="freeing.isPending()" (click)="free()">
            <ng-icon name="lucideHardDrive" size="1rem" />
            {{ 'agents:gitd.freeSpace' | translate }}
          </button>
        </div>
      </ds-dialog-content>
    </ds-dialog>
  `,
  host: { class: 'contents' },
})
export class FreeSpaceDialog {
  private readonly translations = inject(Translations);
  private readonly sizes = inject(ByteSizes);
  private readonly failures = inject(FailureTexts);

  readonly agentPk = input.required<string>();
  readonly open = model(false);

  protected readonly options = FREE_SPACE_DAYS;
  protected readonly days = signal<number>(30);
  protected readonly freeing = inject(ServerCleaning).freeGitdSpace(this.agentPk);

  protected free(): void {
    this.freeing.mutate(this.days(), {
      onSuccess: freed => {
        this.open.set(false);
        toast(freed.retired
          ? this.translations.translate('agents:gitd.freed', {
            count: freed.retired,
            size: this.sizes.bytes(freed.freed_bytes),
          })
          : this.translations.translate('agents:gitd.nothingToFree'));
      },
      onError: error => toast.error(this.translations.translate('agents:gitd.freeFailed'), {
        description: this.failures.messageOf(error, error.message),
      }),
    });
  }
}
