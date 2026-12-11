import { Component, booleanAttribute, computed, effect, inject, input } from '@angular/core';
import { type Crumb, DashboardFrame } from '../dashboard-frame';

/**
 * A dashboard page: tells the shell its breadcrumbs and width, and draws its title band. Actions
 * beside the title go in an element marked `actions`, and a small note after the title (such as a
 * count) in one marked `titleNote`.
 */
@Component({
  selector: 'ds-dashboard-layout',
  template: `
    @if (title() || description()) {
      <div class="border-b border-neutral-200 bg-card dark:border-zinc-800 dark:bg-zinc-950">
        <div class="mx-auto flex w-full flex-col py-8" [class]="container()">
          <div class="flex flex-wrap items-center justify-between gap-3 pb-2">
            @if (title()) {
              <h1 class="inline-flex min-w-0 items-baseline gap-2 break-words font-serif text-2xl tracking-tight text-black sm:text-3xl dark:text-zinc-50">
                {{ title() }}
                <ng-content select="[titleNote]" />
              </h1>
            }
            <ng-content select="[actions]" />
          </div>
          @if (description()) {
            <p class="text-sm text-neutral-600 dark:text-zinc-400">{{ description() }}</p>
          }
        </div>
      </div>
    }
    <div class="flex w-full" [class]="fill() ? 'min-h-0 flex-1' : 'items-center'">
      <div class="mx-auto flex w-full flex-col" [class]="container() + (fill() ? ' min-h-0 flex-1 py-4' : ' my-8 gap-y-3')">
        <ng-content />
      </div>
    </div>
  `,
  host: { class: 'contents' },
})
export class DashboardLayout {
  private readonly frame = inject(DashboardFrame);

  readonly breadcrumbs = input<Crumb[]>([]);
  readonly title = input('');
  readonly description = input('');
  readonly wide = input(false, { transform: booleanAttribute });
  readonly fill = input(false, { transform: booleanAttribute });

  protected readonly container = computed(() =>
    this.wide() || this.fill() ? 'max-w-[1680px] px-4 lg:px-6' : 'max-w-screen-xl px-6 lg:px-24',
  );

  constructor() {
    effect(() => {
      this.frame.show({ crumbs: this.breadcrumbs(), wide: this.wide(), fill: this.fill() });
    });
  }
}
