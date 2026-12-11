import { Component, input, output } from '@angular/core';
import { RUNTIME_TONES } from '../domain/constants';
import type { Environment } from '../domain/environment.model';
import { TemporaryMark } from './temporary-mark';

@Component({
  selector: 'ds-env-list',
  imports: [TemporaryMark],
  template: `
    <ul class="space-y-0.5 mb-1">
      @for (env of environments(); track env.id) {
        <li>
          <button
            type="button"
            class="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left text-sm transition-colors"
            [class]="selectedEnvId() === env.id
              ? 'bg-brand-teal-light text-brand-teal font-semibold'
              : 'text-foreground dark:text-zinc-300 hover:bg-muted dark:hover:bg-zinc-800'"
            (click)="selected.emit(env.id)"
          >
            <span class="h-1.5 w-1.5 rounded-full shrink-0" [class]="tones[env.runtime_state].dot"></span>
            <span class="truncate font-medium flex-1">{{ env.name }}</span>
            @if (env.temporary_until; as until) {
              <ds-temporary-mark [until]="until" />
            }
            <span class="text-xs text-muted-foreground shrink-0 font-mono">{{ env.odoo_version }}</span>
          </button>
        </li>
      }
    </ul>
  `,
  host: { class: 'block' },
})
export class EnvList {
  readonly environments = input.required<Environment[]>();
  readonly selectedEnvId = input.required<string | null>();
  readonly selected = output<string>();

  protected readonly tones = RUNTIME_TONES;
}
