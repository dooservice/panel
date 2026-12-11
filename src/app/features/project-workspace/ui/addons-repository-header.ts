import { Component, booleanAttribute, computed, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideKeyRound, lucideRefreshCw, lucideTriangleAlert } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { DeploymentFacts } from '@features/environments';
import { Button } from '@shared/ui/button';
import { Spinner } from '@shared/ui/spinner';

@Component({
  selector: 'ds-addons-repository-header',
  imports: [NgIcon, TranslatePipe, Button, Spinner],
  viewProviders: [provideIcons({ lucideCircleCheck, lucideKeyRound, lucideRefreshCw, lucideTriangleAlert })],
  template: `
    <header class="flex flex-wrap items-center gap-3 px-3 py-3">
      <span class="min-w-0 flex-1">
        <span class="block truncate text-sm font-medium text-foreground">{{ repository() }}</span>
        <span class="block font-mono text-xs text-muted-foreground">{{ branch() || '—' }} · {{ shortCommit() }}</span>
      </span>
      @if (keyOn()) {
        <ng-icon name="lucideCircleCheck" size="1rem" class="text-emerald-600" />
      } @else {
        <ng-icon name="lucideTriangleAlert" size="1rem" class="text-yellow-600" />
      }
      @if (canManage()) {
        <button dsButton variant="outline" type="button" [loading]="resyncing()" [disabled]="busy()" (click)="resync.emit()">
          <ng-icon name="lucideKeyRound" size="1rem" />
          {{ 'projects:submodules.resyncKeys' | translate }}
        </button>
        <button dsButton variant="outline" type="button" [loading]="planning()" [disabled]="busy() || asked()" (click)="updateAll.emit()">
          <ng-icon name="lucideRefreshCw" size="1rem" />
          {{ 'projects:submodules.updateAll' | translate }}
        </button>
      }
    </header>
    @if (busy()) {
      <p class="flex items-center gap-2 border-t border-border px-3 py-2 text-xs text-muted-foreground">
        <svg dsSpinner class="h-3.5 w-3.5" />{{ 'projects:submodules.busy' | translate }}
      </p>
    } @else if (canManage() && !asked()) {
      <p class="border-t border-border px-3 py-2 text-xs text-muted-foreground">
        {{ 'projects:submodules.updateAllHint' | translate: { branch: branch() || '—' } }}
      </p>
    }
  `,
})
export class AddonsRepositoryHeader {
  readonly repository = input.required<string>();
  readonly branch = input.required<string>();
  readonly commit = input.required<string>();
  readonly keyOn = input(false, { transform: booleanAttribute });
  readonly canManage = input(false, { transform: booleanAttribute });
  readonly busy = input(false, { transform: booleanAttribute });
  readonly asked = input(false, { transform: booleanAttribute });
  readonly resyncing = input(false, { transform: booleanAttribute });
  readonly planning = input(false, { transform: booleanAttribute });
  readonly resync = output();
  readonly updateAll = output();

  protected readonly shortCommit = computed(() => (this.commit() ? DeploymentFacts.shortSha(this.commit()) : '—'));
}
