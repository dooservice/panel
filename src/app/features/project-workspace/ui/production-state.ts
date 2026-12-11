import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { RuntimeState } from '@features/environments';
import { Badge } from '@shared/ui/badge';
import { STATE_OF } from '../domain/constants';

@Component({
  selector: 'ds-production-state',
  imports: [TranslatePipe, Badge],
  template: `
    @if (look(); as look) {
      <ds-badge [variant]="look.variant" class="flex-none">
        <span class="h-1.5 w-1.5 rounded-full bg-current"></span>{{ 'projects:card.state.' + look.key | translate }}
      </ds-badge>
    } @else {
      <span
        class="inline-flex flex-none items-center gap-1 rounded-full border border-dashed border-border bg-transparent px-2 py-0.5 text-xs font-medium text-muted-foreground dark:bg-zinc-800 dark:text-zinc-400"
      >
        {{ 'projects:card.state.none' | translate }}
      </span>
    }
  `,
})
export class ProductionState {
  readonly runtime = input.required<RuntimeState | null>();

  protected readonly look = computed(() => {
    const runtime = this.runtime();
    return runtime ? STATE_OF[runtime] : null;
  });
}
