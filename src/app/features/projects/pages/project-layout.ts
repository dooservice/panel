import { Component, type TemplateRef, computed, inject, input, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideGauge, lucideLayoutGrid, lucideSparkle, lucideTriangleAlert } from '@ng-icons/lucide';
import { Translations } from '@core/i18n/translations';
import { DashboardLayout } from '@features/shell';
import { Skeleton } from '@shared/ui/skeleton';
import { TabNav, type TabItem } from '@shared/ui/tab-nav';
import { RoleBadge } from '@shared/ui/role-badge';
import { Projects } from '../data/projects';
import { PROJECT_TABS } from '../domain/constants';
import type { ProjectTab } from '../domain/project.model';

@Component({
  selector: 'ds-project-layout',
  imports: [RouterLink, NgIcon, RoleBadge, DashboardLayout, Skeleton, TabNav],
  viewProviders: [provideIcons({ lucideGauge, lucideLayoutGrid, lucideSparkle, lucideTriangleAlert })],
  template: `
    <ng-template #projectCrumb>
      <a [routerLink]="base()" class="flex min-w-0 items-center gap-1.5">
        <ng-icon name="lucideSparkle" size="1rem" class="shrink-0 text-muted-foreground" />
        @if (project(); as shown) {
          <span class="truncate">{{ shown.name }}</span>
          <ds-role-badge class="hidden shrink-0 sm:inline-flex" [role]="shown.role" />
        } @else {
          <ds-skeleton class="h-4 w-28" />
        }
      </a>
    </ng-template>
    <ds-dashboard-layout [breadcrumbs]="crumbs()">
      <nav dsTabNav class="mb-4" data-tour="project-nav" [items]="tabs()"></nav>
      <ng-content />
    </ds-dashboard-layout>
  `,
  host: { class: 'contents' },
})
export class ProjectLayout {
  private readonly translations = inject(Translations);

  readonly projectId = input.required<string>();
  readonly tab = input.required<ProjectTab>();

  private readonly projectCrumb = viewChild.required<TemplateRef<unknown>>('projectCrumb');

  protected readonly project = inject(Projects).byId(this.projectId);
  protected readonly base = computed(() => `/projects/${this.projectId()}`);

  protected readonly crumbs = computed(() => [
    { label: this.translations.translate('projects:projects'), href: '/projects' },
    { label: this.project()?.name ?? '', content: this.projectCrumb() },
  ]);
  protected readonly tabs = computed<TabItem[]>(() => PROJECT_TABS.map(({ id, path, icon }) => ({
    id,
    icon,
    to: this.base() + path,
    label: this.translations.translate(`projects:nav.${id}`),
    active: id === this.tab(),
    tour: `project-tab-${id}`,
  })));
}
