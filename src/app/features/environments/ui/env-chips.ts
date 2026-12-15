import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideCpu, lucideGitBranch, lucideInfo } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { Environment, ShownState } from '../domain/environment.model';
import { EnvStatusBadge } from './env-status-badge';
import { ShortShaPipe } from './short-sha-pipe';

const CHIP = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-border dark:border-zinc-700 bg-muted dark:bg-zinc-800 '
  + 'text-xs font-medium text-muted-foreground dark:text-zinc-400';

@Component({
  selector: 'ds-env-chips',
  imports: [NgIcon, TranslatePipe, EnvStatusBadge, ShortShaPipe],
  viewProviders: [provideIcons({ lucideCheck, lucideCpu, lucideGitBranch, lucideInfo })],
  template: `
    <span [class]="chip"><ng-icon name="lucideCpu" size="0.75rem" />Odoo {{ env().odoo_version }}</span>
    <span [class]="chip"><ng-icon name="lucideInfo" size="0.75rem" />{{ 'environments:modes.' + env().mode | translate }}</span>
    @if (env().branch; as branch) {
      <span class="font-mono" [class]="chip"><ng-icon name="lucideGitBranch" size="0.75rem" class="shrink-0" />{{ branch }}</span>
    }
    @if (env().commit; as commit) {
      <span class="font-mono" [class]="chip"><ng-icon name="lucideCheck" size="0.75rem" class="shrink-0" />{{ commit | shortSha }}</span>
    }
    <ds-env-status-badge [state]="state() ?? env().runtime_state" />
    <ng-content />
  `,
  host: { class: 'flex items-center flex-wrap gap-1.5 mt-1.5' },
})
export class EnvChips {
  readonly env = input.required<Environment>();
  readonly state = input<ShownState>();

  protected readonly chip = CHIP;
}
