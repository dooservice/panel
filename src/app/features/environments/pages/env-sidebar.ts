import { Component, computed, inject, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ProjectPermissions } from '@features/projects';
import { ADDABLE_MODES } from '../domain/constants';
import type { EnvMode, Environment } from '../domain/environment.model';
import { EnvList } from '../ui/env-list';

const ADD_EMPTY = 'border-border dark:border-zinc-600 text-muted-foreground dark:text-zinc-400 hover:border-brand-teal/40 '
  + 'hover:text-brand-teal hover:bg-brand-teal-light';
const ADD_MORE = 'border-border dark:border-zinc-700 text-muted-foreground hover:border-zinc-300 dark:hover:border-zinc-600 '
  + 'hover:text-muted-foreground dark:hover:text-zinc-300 hover:bg-muted dark:hover:bg-zinc-800';

@Component({
  selector: 'ds-env-sidebar',
  imports: [NgIcon, TranslatePipe, EnvList],
  viewProviders: [provideIcons({ lucidePlus })],
  template: `
    <div class="pt-2.5 space-y-3">
      <div>
        <p class="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-2 mb-1.5">
          {{ 'environments:sidebar.production' | translate }}
        </p>
        @if (production().length > 0) {
          <ds-env-list [environments]="production()" [selectedEnvId]="selectedEnvId()" (selected)="selected.emit($event)" />
        }
      </div>
      <div class="pt-3 border-t border-border dark:border-zinc-700">
        <p class="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-2 mb-1.5">
          {{ 'environments:sidebar.development' | translate }}
        </p>
        @if (development().length > 0) {
          <ds-env-list [environments]="development()" [selectedEnvId]="selectedEnvId()" (selected)="selected.emit($event)" />
        }
        @if (canCreate()) {
          @for (mode of addable; track mode) {
            <button
              type="button"
              class="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-left text-xs font-medium transition-colors border border-dashed"
              [class]="development().length === 0 ? addEmpty : addMore"
              (click)="add.emit(mode)"
            >
              <ng-icon name="lucidePlus" size="0.875rem" class="shrink-0" />
              <span>{{ (development().length === 0 ? 'environments:sidebar.newEnv' : 'environments:sidebar.add') | translate }}</span>
            </button>
          }
        }
      </div>
    </div>
  `,
  host: { role: 'complementary', 'data-tour': 'environments', class: 'block w-full shrink-0 md:w-48' },
})
export class EnvSidebar {
  readonly environments = input.required<Environment[]>();
  readonly selectedEnvId = input.required<string | null>();
  readonly projectId = input.required<string>();
  readonly selected = output<string>();
  readonly add = output<EnvMode>();

  protected readonly addable = ADDABLE_MODES;
  protected readonly addEmpty = ADD_EMPTY;
  protected readonly addMore = ADD_MORE;
  protected readonly canCreate = inject(ProjectPermissions).can('environment:create', this.projectId);
  protected readonly production = computed(() => this.environments().filter(env => env.mode === 'production'));
  protected readonly development = computed(() => this.environments().filter(env => env.mode === 'development'));
}
