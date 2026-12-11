import { Component, booleanAttribute, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideKeyRound, lucideRefreshCw } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import type { RepoKey } from '../domain/submodule.model';
import { DeployKeyFields } from './deploy-key-fields';

@Component({
  selector: 'ds-repo-key-pending',
  imports: [NgIcon, TranslatePipe, Button, DeployKeyFields],
  viewProviders: [provideIcons({ lucideKeyRound, lucideRefreshCw })],
  template: `
    <div class="space-y-2 rounded-md border border-yellow-600/30 bg-yellow-50 p-3 text-xs dark:bg-yellow-900/20">
      <p class="flex items-center gap-2 font-medium text-foreground">
        <ng-icon name="lucideKeyRound" size="0.875rem" class="text-yellow-700 dark:text-yellow-400" />
        {{ 'projects:submodules.keyPending' | translate }}
      </p>
      <ds-deploy-key-fields [title]="repoKey().key_title" [publicKey]="repoKey().public_key" />
      @if (installFailed()) {
        <p class="text-yellow-800 dark:text-yellow-300">{{ 'projects:submodules.installRefused' | translate }}</p>
      }
      <div class="flex flex-wrap gap-2">
        <button dsButton type="button" [loading]="installing()" [disabled]="installFailed()" (click)="install.emit()">
          <ng-icon name="lucideKeyRound" size="1rem" />
          {{ 'projects:submodules.installKey' | translate }}
        </button>
        <a [href]="'https://github.com/' + fullName() + '/settings/keys'" target="_blank" rel="noreferrer" class="btn-secondary">
          {{ 'projects:submodules.openDeployKeys' | translate }}
        </a>
        <button dsButton variant="outline" type="button" [loading]="looking()" (click)="verify.emit()">
          <ng-icon name="lucideRefreshCw" size="1rem" />
          {{ 'projects:submodules.verify' | translate }}
        </button>
      </div>
      <p class="text-muted-foreground">{{ 'projects:submodules.addAfterKey' | translate }}</p>
    </div>
  `,
  host: { class: 'block' },
})
export class RepoKeyPending {
  readonly repoKey = input.required<RepoKey>();
  readonly fullName = input.required<string>();
  readonly installFailed = input(false, { transform: booleanAttribute });
  readonly installing = input(false, { transform: booleanAttribute });
  readonly looking = input(false, { transform: booleanAttribute });
  readonly install = output();
  readonly verify = output();
}
