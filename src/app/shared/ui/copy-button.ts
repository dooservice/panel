import { Clipboard } from '@angular/cdk/clipboard';
import { Component, inject, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideCopy, lucideX } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';

type CopyState = 'idle' | 'copied' | 'failed';

/**
 * Copies `text` and says whether it worked for two seconds. `navigator.clipboard` goes first: a
 * dialog's focus trap breaks the textarea path, which is needed only outside HTTPS.
 */
@Component({
  selector: 'ds-copy-button',
  imports: [NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideCheck, lucideCopy, lucideX })],
  template: `
    <button
      type="button"
      class="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors"
      [class]="state() === 'failed'
        ? 'border-red-300 bg-card text-red-600 dark:border-red-900 dark:bg-zinc-800 dark:text-red-400'
        : 'border-border bg-card text-foreground hover:border-zinc-400 hover:bg-muted dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:bg-zinc-700'"
      (click)="copy()"
    >
      @switch (state()) {
        @case ('copied') {
          <ng-icon name="lucideCheck" size="0.875rem" class="text-brand-teal" />
          {{ 'common:copied' | translate }}
        }
        @case ('failed') {
          <ng-icon name="lucideX" size="0.875rem" />
          {{ 'common:copyFailed' | translate }}
        }
        @default {
          <ng-icon name="lucideCopy" size="0.875rem" />
          {{ 'common:copy' | translate }}
        }
      }
    </button>
  `,
})
export class CopyButton {
  private readonly clipboard = inject(Clipboard);

  readonly text = input.required<string>();

  protected readonly state = signal<CopyState>('idle');

  protected async copy(): Promise<void> {
    this.state.set(await this.write(this.text()) ? 'copied' : 'failed');
    setTimeout(() => this.state.set('idle'), 2000);
  }

  private async write(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return this.clipboard.copy(text);
    }
  }
}
