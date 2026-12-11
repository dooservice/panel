import { Component, booleanAttribute, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideKeyRound } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { CopyButton } from '@shared/ui/copy-button';

@Component({
  selector: 'ds-project-key-missing',
  imports: [NgIcon, TranslatePipe, Button, CopyButton],
  viewProviders: [provideIcons({ lucideKeyRound })],
  template: `
    <div class="space-y-2 border-t border-border bg-yellow-50 px-3 py-3 text-xs dark:bg-yellow-900/20">
      <p class="text-foreground">{{ 'projects:submodules.projectKeyMissing' | translate }}</p>
      @if (publicKey()) {
        <div class="flex items-center gap-2 rounded border border-border bg-background px-2 py-1.5">
          <code class="min-w-0 flex-1 truncate font-mono text-[11.5px]">{{ publicKey() }}</code>
          <ds-copy-button [text]="publicKey()" />
        </div>
      }
      @if (canManage()) {
        <button dsButton type="button" [loading]="installing()" (click)="install.emit()">
          <ng-icon name="lucideKeyRound" size="1rem" />
          {{ 'projects:submodules.installKey' | translate }}
        </button>
      }
    </div>
  `,
})
export class ProjectKeyMissing {
  readonly publicKey = input.required<string>();
  readonly canManage = input(false, { transform: booleanAttribute });
  readonly installing = input(false, { transform: booleanAttribute });
  readonly install = output();
}
