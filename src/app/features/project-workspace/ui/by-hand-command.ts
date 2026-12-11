import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTriangleAlert } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { CopyButton } from '@shared/ui/copy-button';

/** Shown when the app may not write to the repository. */
@Component({
  selector: 'ds-by-hand-command',
  imports: [NgIcon, TranslatePipe, CopyButton],
  viewProviders: [provideIcons({ lucideTriangleAlert })],
  template: `
    <div class="space-y-2 rounded-md border border-yellow-600/30 bg-yellow-50 p-3 dark:bg-yellow-900/20">
      <p class="flex items-start gap-2 text-xs text-foreground">
        <ng-icon name="lucideTriangleAlert" size="0.875rem" class="mt-0.5 shrink-0 text-yellow-700 dark:text-yellow-400" />
        {{ 'projects:submodules.byHand' | translate: { branch: branch() } }}
      </p>
      <div class="flex items-start gap-2 rounded border border-border bg-background px-2 py-1.5">
        <code class="min-w-0 flex-1 break-all font-mono text-[11.5px]">{{ command() }}</code>
        <ds-copy-button [text]="command()" />
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class ByHandCommand {
  readonly branch = input.required<string>();
  readonly command = input.required<string>();
}
