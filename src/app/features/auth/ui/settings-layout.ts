import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { DashboardLayout } from '@features/shell';
import { SETTINGS_LINKS } from '../domain/constants';

@Component({
  selector: 'ds-settings-layout',
  imports: [RouterLink, RouterLinkActive, TranslatePipe, DashboardLayout],
  template: `
    <ds-dashboard-layout [title]="'settings:title' | translate" [breadcrumbs]="crumbs()">
      <div class="grid gap-6 sm:grid-cols-4 lg:grid-cols-5">
        <div>
          <nav class="flex flex-col gap-4">
            @for (link of links; track link.path) {
              <a
                [routerLink]="link.path"
                routerLinkActive=""
                [routerLinkActiveOptions]="exact"
                #active="routerLinkActive"
                class="text-sm transition-colors"
                [class]="active.isActive ? 'font-semibold text-foreground' : 'text-muted-foreground hover:text-foreground'"
              >{{ link.labelKey | translate }}</a>
            }
          </nav>
        </div>
        <div class="sm:col-span-3 lg:col-span-4 space-y-6">
          <ng-content />
        </div>
      </div>
    </ds-dashboard-layout>
  `,
  host: { class: 'contents' },
})
export class SettingsLayout {
  private readonly translations = inject(Translations);

  protected readonly links = SETTINGS_LINKS;
  protected readonly exact = { exact: true };
  protected readonly crumbs = computed(() => [{ label: this.translations.translate('settings:title') }]);
}
