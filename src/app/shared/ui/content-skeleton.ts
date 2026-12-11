import { Component, computed, input } from '@angular/core';
import { Skeleton } from './skeleton';

@Component({
  selector: 'ds-content-skeleton',
  imports: [Skeleton],
  template: `
    @for (row of rowIndexes(); track row) {
      <div class="flex items-center gap-3 rounded-md border border-border bg-card p-4">
        <ds-skeleton class="h-8 w-8 shrink-0 rounded-md" />
        <div class="min-w-0 flex-1 space-y-2">
          <ds-skeleton class="h-3 w-1/3" />
          <ds-skeleton class="h-3 w-2/3" />
        </div>
      </div>
    }
  `,
  host: { role: 'status', 'aria-busy': 'true', class: 'block w-full space-y-3' },
})
export class ContentSkeleton {
  readonly rows = input(4);

  protected readonly rowIndexes = computed(() => Array.from({ length: this.rows() }, (_, index) => index));
}
