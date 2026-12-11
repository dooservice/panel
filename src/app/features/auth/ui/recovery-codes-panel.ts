import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideDownload } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { CopyButton } from '@shared/ui/copy-button';
import { RECOVERY_CODES_FILE } from '../domain/constants';

/** The codes are shown only once. */
@Component({
  selector: 'ds-recovery-codes-panel',
  imports: [NgIcon, TranslatePipe, Button, CopyButton],
  viewProviders: [provideIcons({ lucideDownload })],
  template: `
    <div class="space-y-4">
      <p class="text-sm text-muted-foreground">{{ 'auth:recoveryCodes.description' | translate }}</p>
      <ol class="grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-md border border-border bg-muted/40 px-4 py-3 font-mono text-sm">
        @for (code of codes(); track code) {
          <li>{{ code }}</li>
        }
      </ol>
      <div class="flex items-center gap-2">
        <ds-copy-button [text]="allCodes()" />
        <button
          type="button"
          (click)="download()"
          class="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-zinc-400 hover:bg-muted dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
        >
          <ng-icon name="lucideDownload" size="0.875rem" />
          {{ 'auth:recoveryCodes.download' | translate }}
        </button>
      </div>
      <label class="flex items-center gap-2 text-sm">
        <input #savedBox type="checkbox" [checked]="saved()" (change)="saved.set(savedBox.checked)" class="h-4 w-4 accent-brand-teal" />
        {{ 'auth:recoveryCodes.saved' | translate }}
      </label>
      <button dsButton type="button" class="w-full" [disabled]="!saved()" (click)="done.emit()">
        {{ 'auth:recoveryCodes.continue' | translate }}
      </button>
    </div>
  `,
})
export class RecoveryCodesPanel {
  private readonly document = inject(DOCUMENT);
  private readonly translations = inject(Translations);

  readonly codes = input.required<string[]>();
  readonly email = input.required<string>();
  readonly done = output();

  protected readonly saved = signal(false);
  protected readonly allCodes = computed(() => this.codes().join('\n'));

  protected download(): void {
    const date = new Intl.DateTimeFormat(this.translations.language(), { dateStyle: 'long' }).format(new Date());
    const lines = [
      this.translations.translate('auth:recoveryCodes.fileTitle'),
      this.translations.translate('auth:recoveryCodes.fileAccount', { email: this.email() }),
      this.translations.translate('auth:recoveryCodes.fileDate', { date }),
      '',
      this.translations.translate('auth:recoveryCodes.fileNote'),
      '',
      ...this.codes(),
      '',
    ];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
    const link = this.document.createElement('a');
    link.href = url;
    link.download = RECOVERY_CODES_FILE;
    link.click();
    URL.revokeObjectURL(url);
  }
}
