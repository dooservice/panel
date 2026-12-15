import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCirclePlus } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ActiveOrganization } from '@core/session/active-organization';
import { Projects } from '@features/projects';
import { DashboardLayout } from '@features/shell';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { LoadFailure } from '@shared/ui/load-failure';
import { ProjectRows } from '../data/project-rows';
import { ViewMemory } from '../data/view-memory';
import { FEW_PROJECTS, LAYOUTS, SORTS } from '../domain/constants';
import { ProjectsViewRules } from '../domain/projects-view-rules';
import type { ProjectsView } from '../domain/workspace.model';
import { ProjectsEmptyState } from '../ui/projects-empty-state';
import { ProjectsToolbar } from '../ui/projects-toolbar';
import { ProjectCard } from './project-card';
import { ProjectList } from './project-list';

@Component({
  selector: 'ds-projects-index',
  imports: [
    RouterLink, NgIcon, TranslatePipe, DashboardLayout, ContentSkeleton, LoadFailure, ProjectsEmptyState, ProjectsToolbar, ProjectCard, ProjectList,
  ],
  viewProviders: [provideIcons({ lucideCirclePlus })],
  template: `
    <ds-dashboard-layout [title]="'projects:projects' | translate" [breadcrumbs]="breadcrumbs()">
      @if (!projects.isPending()) {
        <span titleNote class="text-base font-sans font-medium text-muted-foreground tabular-nums">({{ rows().length }})</span>
      }
      @if (canCreate()) {
        <a actions class="btn-primary" data-tour="new-project" routerLink="/projects/create">
          <ng-icon name="lucideCirclePlus" size="1rem" />
          <span>{{ 'projects:newProject' | translate }}</span>
        </a>
      }

      @if (projects.isPending()) {
        <ds-content-skeleton />
      } @else if (projects.isError()) {
        <ds-load-failure [error]="projects.error()" [fallback]="'projects:failedToLoad' | translate" (retry)="projects.refetch()" />
      } @else if (rows().length === 0) {
        <ds-projects-empty-state [canCreate]="canCreate()" />
      } @else {
        <div data-tour="projects">
          <ds-projects-toolbar [rows]="rows()" [view]="view()" [few]="few()" (changed)="change($event)" />
          @if (shown().length === 0) {
            <p class="py-12 text-center text-sm text-muted-foreground">
              {{ 'projects:list.noMatch' | translate }}
              @if (filtered()) {
                ·
                <button type="button" class="font-medium text-foreground hover:underline" (click)="clear()">
                  {{ 'projects:list.clearFilters' | translate }}
                </button>
              }
            </p>
          } @else {
            @if (view().layout === 'list') {
              <div class="hidden md:block"><ds-project-list [rows]="shown()" /></div>
            }
            <div class="grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-3" [class]="view().layout === 'list' ? 'md:hidden' : ''">
              @for (row of shown(); track row.project.id) {
                <div data-tour="project-card" class="h-full min-w-0"><ds-project-card [row]="row" /></div>
              }
            </div>
          }
        </div>
      }
    </ds-dashboard-layout>
  `,
})
export class ProjectsIndex {
  private readonly translations = inject(Translations);
  private readonly router = inject(Router);
  private readonly memory = inject(ViewMemory);
  private readonly organization = inject(ActiveOrganization);

  readonly q = input<string>();
  readonly version = input<string>();
  readonly server = input<string>();
  readonly sort = input<string>();
  readonly layout = input<string>();

  protected readonly projects = inject(Projects).list();
  protected readonly rows = inject(ProjectRows).of(() => this.projects.data() ?? []);
  private readonly kept = this.memory.read();

  protected readonly breadcrumbs = computed(() => [{ label: this.translations.translate('projects:projects') }]);
  protected readonly canCreate = computed(() => {
    const org = this.organization.current();
    return org !== null && org.role !== 'viewer';
  });
  protected readonly view = computed<ProjectsView>(() => ({
    search: this.q() ?? '',
    version: this.version() ?? '',
    server: this.server() ?? '',
    sort: ProjectsViewRules.oneOf(SORTS, this.sort(), this.kept.sort),
    layout: ProjectsViewRules.oneOf(LAYOUTS, this.layout(), this.kept.layout),
  }));
  protected readonly few = computed(() => this.rows().length <= FEW_PROJECTS);
  protected readonly filtered = computed(() => ProjectsViewRules.isFiltered(this.view()));
  protected readonly shown = computed(() =>
    ProjectsViewRules.show(this.rows(), this.few() ? ProjectsViewRules.unfiltered(this.view()) : this.view()));

  protected change(next: Partial<ProjectsView>): void {
    const view = { ...this.view(), ...next };
    this.memory.keep(view);
    void this.router.navigate([], {
      queryParams: { q: view.search || null, version: view.version || null, server: view.server || null, sort: view.sort, layout: view.layout },
      replaceUrl: true,
    });
  }

  protected clear(): void {
    this.change({ search: '', version: '', server: '' });
  }
}
