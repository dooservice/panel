import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideServer, lucideSparkle } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Session } from '@core/session/session';
import { DashboardLayout } from '@features/shell';

@Component({
  selector: 'ds-dashboard',
  imports: [RouterLink, NgIcon, TranslatePipe, DashboardLayout],
  viewProviders: [provideIcons({ lucideServer, lucideSparkle })],
  template: `
    <ds-dashboard-layout [title]="title()" [breadcrumbs]="breadcrumbs()">
      <div class="grid sm:grid-cols-2 gap-4">
        <a routerLink="/projects" data-tour="home-projects" class="group">
          <div class="card group-hover:border-zinc-600/40 transition-colors h-full">
            <div class="card-content flex items-center gap-3 p-5 h-full">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-orange-light">
                <ng-icon name="lucideSparkle" size="1.25rem" class="text-brand-orange-dark" />
              </div>
              <div>
                <p class="font-semibold text-sm">{{ 'projects:projects' | translate }}</p>
                <p class="text-xs text-muted-foreground">{{ 'projects:manageProjects' | translate }}</p>
              </div>
            </div>
          </div>
        </a>

        <a routerLink="/servers" data-tour="home-servers" class="group">
          <div class="card group-hover:border-zinc-600/40 transition-colors h-full">
            <div class="card-content flex items-center gap-3 p-5 h-full">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <ng-icon name="lucideServer" size="1.25rem" class="text-muted-foreground" />
              </div>
              <div>
                <p class="font-semibold text-sm">{{ 'agents:servers' | translate }}</p>
                <p class="text-xs text-muted-foreground">{{ 'agents:manageServers' | translate }}</p>
              </div>
            </div>
          </div>
        </a>
      </div>
    </ds-dashboard-layout>
  `,
})
export class Dashboard {
  private readonly translations = inject(Translations);
  private readonly user = inject(Session).user;

  protected readonly title = computed(() => {
    const name = this.user()?.display_name;
    return name ? this.translations.translate('projects:welcome', { name }) : this.translations.translate('projects:welcomeGeneric');
  });
  protected readonly breadcrumbs = computed(() => [{ label: this.translations.translate('projects:dashboard') }]);
}
