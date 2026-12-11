import { Component, computed, inject, input, model, signal } from '@angular/core';
import { FormField, FormRoot, form, maxLength } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHardDrive } from '@ng-icons/lucide';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { RichText } from '@shared/ui/rich-text';
import { Backups } from '../data/backups';
import type { BackupKind, NewBackupValues } from '../domain/backup.model';
import { BACKUP_DESCRIPTION_MAX, BACKUP_KINDS, NEW_BACKUP } from '../domain/constants';
import type { Environment } from '../domain/environment.model';

@Component({
  selector: 'ds-create-backup-dialog',
  imports: [
    FormField, FormRoot, NgIcon, BrnDialogContent, TranslatePipe, Button, Dialog, DialogBody, DialogContent, DialogDescription,
    DialogFooter, DialogHeader, DialogTitle, RichText,
  ],
  viewProviders: [provideIcons({ lucideHardDrive })],
  template: `
    <ds-dialog [(open)]="open" (closed)="reset()">
      <ds-dialog-content *brnDialogContent class="sm:max-w-md">
        <div dsDialogHeader>
          <h2 dsDialogTitle>{{ 'backups:createDialog.title' | translate }}</h2>
        </div>
        <form [formRoot]="backupForm">
          <div dsDialogBody class="space-y-4">
            <p dsDialogDescription dsRichText="backups:createDialog.description" [values]="nameValues()"></p>
            <div class="space-y-1.5">
              <span class="text-sm font-medium text-foreground">{{ 'backups:createDialog.backupType' | translate }}</span>
              <div class="grid grid-cols-2 gap-2">
                @for (kind of kinds; track kind) {
                  <button
                    type="button"
                    class="flex flex-col items-start gap-0.5 rounded-md border px-3 py-2 text-left transition-all"
                    [class]="values().backupType === kind
                      ? 'border-brand-teal bg-brand-teal-light ring-1 ring-brand-teal/20'
                      : 'border-border bg-card hover:border-zinc-300'"
                    (click)="choose(kind)"
                  >
                    <span class="text-sm font-medium" [class]="values().backupType === kind ? 'text-brand-teal' : 'text-foreground'">
                      {{ 'backups:createDialog.' + kind | translate }}
                    </span>
                    <span class="text-xs text-muted-foreground">{{ 'backups:createDialog.' + kind + 'Desc' | translate }}</span>
                  </button>
                }
              </div>
            </div>
            <div class="space-y-1.5">
              <label for="backup-description" class="text-sm font-medium text-foreground">
                {{ 'backups:createDialog.descriptionLabel' | translate }}
                <span class="text-muted-foreground font-normal">({{ 'common:optional' | translate }})</span>
              </label>
              <input
                id="backup-description"
                type="text"
                class="w-full h-9 rounded-md border border-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-transparent transition"
                [placeholder]="'backups:createDialog.descriptionPlaceholder' | translate"
                [formField]="backupForm.description"
              />
            </div>
          </div>
          <div dsDialogFooter>
            <button dsButton variant="outline" type="button" [disabled]="create.isPending()" (click)="open.set(false)">
              {{ 'common:cancel' | translate }}
            </button>
            <button dsButton type="submit" [loading]="create.isPending()">
              <ng-icon name="lucideHardDrive" size="0.875rem" />
              {{ 'backups:createDialog.title' | translate }}
            </button>
          </div>
        </form>
      </ds-dialog-content>
    </ds-dialog>
  `,
})
export class CreateBackupDialog {
  private readonly translations = inject(Translations);
  private readonly failures = inject(FailureTexts);

  readonly open = model(false);
  readonly env = input.required<Environment>();
  readonly projectId = input.required<string>();

  protected readonly kinds = BACKUP_KINDS;
  protected readonly create = inject(Backups).create(this.projectId);
  protected readonly values = signal<NewBackupValues>(NEW_BACKUP);
  protected readonly backupForm = form(this.values, path => {
    maxLength(path.description, BACKUP_DESCRIPTION_MAX);
  }, {
    submission: { action: () => this.take() },
  });
  protected readonly nameValues = computed(() => ({ name: this.env().name }));

  protected choose(kind: BackupKind): void {
    this.values.update(values => ({ ...values, backupType: kind }));
  }

  protected reset(): void {
    this.values.set(NEW_BACKUP);
  }

  private async take(): Promise<undefined> {
    const { backupType, description } = this.values();
    try {
      await this.create.mutateAsync({ envId: this.env().id, backupType, description: description.trim() });
      this.open.set(false);
      toast(this.translations.translate('backups:createDialog.started'));
    } catch (error) {
      toast.error(this.translations.translate('backups:createDialog.failed'), { description: this.failures.ofError(error).message });
    }
    return undefined;
  }
}
