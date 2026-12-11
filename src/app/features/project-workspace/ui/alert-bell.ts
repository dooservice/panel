import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBell } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';

@Component({
  selector: 'ds-alert-bell',
  imports: [RouterLink, NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideBell })],
  template: `
    <a
      [routerLink]="['/projects', projectId(), 'alerts']"
      class="inline-flex items-center text-xs hover:underline"
      [class]="open() ? 'gap-3 font-medium text-amber-700 dark:text-amber-400' : 'gap-1.5 text-muted-foreground'"
    >
      <span class="relative inline-flex">
        <ng-icon name="lucideBell" size="0.875rem" />
        @if (open()) {
          <span
            class="absolute -right-2 -top-1.5 min-w-[15px] rounded-full border-[1.5px] border-card bg-amber-600 px-[3px] text-center text-[9.5px] font-semibold leading-[12px] text-white"
          >{{ alerts() }}</span>
        }
      </span>
      {{ (open() ? 'projects:card.alerts' : 'projects:card.noAlerts') | translate }}
    </a>
  `,
})
export class AlertBell {
  readonly projectId = input.required<string>();
  readonly alerts = input.required<number>();

  protected readonly open = computed(() => this.alerts() > 0);
}
