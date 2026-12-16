import { Component } from '@angular/core';
import { Skeleton } from '@shared/ui/skeleton';

/** The shape of a project's environments page, so nothing moves when it arrives. */
@Component({
  selector: 'ds-project-show-skeleton',
  imports: [Skeleton],
  template: `
    <div class="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
      <div class="w-full shrink-0 space-y-3 pt-2.5 md:w-48">
        <ds-skeleton class="mx-2 h-3 w-20" />
        <ds-skeleton class="h-8 w-full rounded-lg" />
        <ds-skeleton class="mx-2 h-3 w-24" />
        <ds-skeleton class="h-8 w-full rounded-lg" />
      </div>
      <div class="hidden w-px self-stretch bg-zinc-200 dark:bg-zinc-700 md:block"></div>
      <div class="w-full min-w-0 flex-1">
        <div class="flex h-[42px] items-center gap-6 border-b border-border">
          @for (tab of tabs; track tab) {
            <ds-skeleton class="h-4 w-20" />
          }
        </div>
        <div class="pt-5">
          <div class="card">
            <div class="card-header space-y-3">
              <ds-skeleton class="h-6 w-40" />
              <ds-skeleton class="h-5 w-72 max-w-full" />
            </div>
            <div class="card-content grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
              @for (fact of facts; track fact) {
                <div class="space-y-2">
                  <ds-skeleton class="h-4 w-28" />
                  <ds-skeleton class="h-4 w-52 max-w-full" />
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  host: { role: 'status', 'aria-busy': 'true', class: 'block' },
})
export class ProjectShowSkeleton {
  protected readonly tabs = [1, 2, 3, 4, 5];
  protected readonly facts = [1, 2, 3, 4, 5, 6];
}
