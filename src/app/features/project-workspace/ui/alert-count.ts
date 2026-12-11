import { Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTriangleAlert } from '@ng-icons/lucide';
import { Translations } from '@core/i18n/translations';

/** Just the number when `short`. */
@Component({
  selector: 'ds-alert-count',
  imports: [RouterLink, NgIcon],
  viewProviders: [provideIcons({ lucideTriangleAlert })],
  template: `
    <a
      [routerLink]="['/projects', projectId(), 'alerts']"
      [title]="label()"
      class="inline-flex flex-none items-center gap-1 whitespace-nowrap text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline"
    >
      <ng-icon name="lucideTriangleAlert" size="0.875rem" />{{ short() ? alerts() : label() }}
    </a>
  `,
})
export class AlertCount {
  private readonly translations = inject(Translations);

  readonly projectId = input.required<string>();
  readonly alerts = input.required<number>();
  readonly short = input(false, { transform: booleanAttribute });

  protected readonly label = computed(() => this.translations.translate('projects:list.alerts', { count: this.alerts() }));
}
