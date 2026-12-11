import { Component, computed, inject, input, model, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideUpload } from '@ng-icons/lucide';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureTexts } from '@core/http/failure-texts';
import { ByteSizePipe } from '@core/i18n/byte-size-pipe';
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
import { Spinner } from '@shared/ui/spinner';
import { Backups } from '../data/backups';
import { PresignedUpload } from '../data/presigned-upload';
import type { UploadPhase } from '../domain/backup.model';
import type { Environment } from '../domain/environment.model';
import { UploadInterruptedError } from '../domain/upload-interrupted-error';

@Component({
  selector: 'ds-upload-backup-dialog',
  imports: [
    NgIcon, BrnDialogContent, TranslatePipe, Button, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader,
    DialogTitle, RichText, Spinner, ByteSizePipe,
  ],
  viewProviders: [provideIcons({ lucideUpload })],
  template: `
    <ds-dialog [(open)]="open" (closed)="reset()">
      <ds-dialog-content *brnDialogContent class="sm:max-w-md">
        <div dsDialogHeader>
          <h2 dsDialogTitle>{{ 'backups:uploadDialog.title' | translate }}</h2>
        </div>
        <div dsDialogBody class="space-y-4">
          <p dsDialogDescription dsRichText="backups:uploadDialog.description" [values]="nameValues()"></p>
          <label
            class="flex flex-col items-center justify-center gap-3 rounded-md border-2 border-dashed border-border bg-muted py-8 cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-600 transition-colors"
          >
            <ng-icon name="lucideUpload" size="2rem" strokeWidth="1.5" class="text-muted-foreground" />
            @if (file(); as file) {
              <span class="text-center">
                <span class="block text-sm font-medium text-foreground">{{ file.name }}</span>
                <span class="block text-xs text-muted-foreground">{{ file.size | byteSize }}</span>
              </span>
            } @else {
              <span class="text-sm text-muted-foreground">{{ 'backups:uploadDialog.selectFile' | translate }}</span>
            }
            <input #picker type="file" accept=".zip,application/zip" class="hidden" [disabled]="busy()" (change)="file.set(picker.files?.[0] ?? null)" />
          </label>
          @if (phase() === 'uploading') {
            <div class="space-y-1.5">
              <div class="flex justify-between text-xs text-muted-foreground">
                <span>{{ 'backups:uploadDialog.uploading' | translate }}</span>
                <span>{{ progress() }}%</span>
              </div>
              <div class="h-1.5 w-full rounded-full bg-muted">
                <div class="h-1.5 rounded-full bg-brand-teal transition-all duration-150" [style.width.%]="progress()"></div>
              </div>
            </div>
          }
          @if (phase() === 'importing') {
            <div class="flex items-center gap-2 text-sm text-muted-foreground">
              <svg dsSpinner class="h-4 w-4 text-muted-foreground"></svg>
              {{ 'backups:uploadDialog.registering' | translate }}
            </div>
          }
        </div>
        <div dsDialogFooter>
          <button dsButton variant="outline" type="button" [disabled]="busy()" (click)="open.set(false)">{{ 'common:cancel' | translate }}</button>
          <button dsButton type="button" [loading]="busy()" [disabled]="!file()" (click)="upload()">
            <ng-icon name="lucideUpload" size="0.875rem" />
            {{ 'backups:upload' | translate }}
          </button>
        </div>
      </ds-dialog-content>
    </ds-dialog>
  `,
})
export class UploadBackupDialog {
  private readonly translations = inject(Translations);
  private readonly failures = inject(FailureTexts);
  private readonly presigned = inject(PresignedUpload);
  private readonly backups = inject(Backups);

  readonly open = model(false);
  readonly env = input.required<Environment>();
  readonly projectId = input.required<string>();

  private readonly multipartUrl = this.backups.multipartUrl(this.projectId);
  private readonly completeMultipart = this.backups.completeMultipart(this.projectId);
  protected readonly file = signal<File | null>(null);
  protected readonly progress = signal(0);
  protected readonly phase = signal<UploadPhase>('select');
  protected readonly busy = computed(() => this.phase() === 'uploading' || this.phase() === 'importing');
  protected readonly nameValues = computed(() => ({ name: this.env().name }));

  protected async upload(): Promise<void> {
    const file = this.file();
    if (!file) {
      return;
    }
    try {
      this.phase.set('uploading');
      this.progress.set(0);
      const target = await this.multipartUrl.mutateAsync({ envId: this.env().id, fileSize: file.size });
      const parts = await this.presigned.send(file, target.part_urls, target.part_size, percent => this.progress.set(percent));
      this.phase.set('importing');
      await this.completeMultipart.mutateAsync({
        envId: this.env().id, backupId: target.backup_id, destination: target.destination, objectKey: target.object_key,
        uploadId: target.upload_id, parts, fileSize: file.size,
      });
      this.phase.set('select');
      toast(this.translations.translate('backups:uploadDialog.imported'), {
        description: this.translations.translate('backups:uploadDialog.importedDesc'),
      });
      this.open.set(false);
    } catch (error) {
      this.phase.set('select');
      this.progress.set(0);
      toast.error(this.translations.translate('backups:uploadDialog.failed'), { description: this.failureOf(error) });
    }
  }

  protected reset(): void {
    if (!this.busy()) {
      this.file.set(null);
      this.progress.set(0);
      this.phase.set('select');
    }
  }

  private failureOf(error: unknown): string {
    if (error instanceof UploadInterruptedError) {
      return this.failures.text({ code: 'upload_interrupted', detail: error.message }).message;
    }
    return this.failures.ofError(error).message;
  }
}
