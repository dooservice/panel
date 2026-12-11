import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { DateFormats } from '@core/i18n/date-formats';
import { ProjectRowFacts } from '../domain/project-row-facts';
import type { ProjectFact, ProjectRow } from '../domain/workspace.model';
import { AlertBell } from '../ui/alert-bell';
import { OpenOdoo } from '../ui/open-odoo';
import { ProductionState } from '../ui/production-state';
import { ProjectName } from '../ui/project-name';
import { LastChange } from './last-change';
import { ProjectActions } from './project-actions';

@Component({
  selector: 'ds-project-card',
  imports: [TranslatePipe, AlertBell, OpenOdoo, ProductionState, ProjectName, LastChange, ProjectActions],
  template: `
    <div class="card group relative flex h-full flex-col overflow-hidden transition-colors hover:border-zinc-300 dark:hover:border-zinc-600">
      <div class="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5 dark:border-zinc-800">
        <ds-project-name [project]="row().project" nameClass="font-serif text-xl leading-tight text-foreground dark:text-zinc-100" />
        <div class="flex flex-none items-center gap-2">
          <ds-production-state [runtime]="runtime()" />
          <ds-project-actions [project]="row().project" />
        </div>
      </div>

      <dl class="grid grid-cols-3 border-b border-border dark:border-zinc-800">
        @for (fact of facts(); track fact.key) {
          <div class="min-w-0 border-l border-border px-3.5 py-2.5 first:border-l-0 first:pl-5 dark:border-zinc-800">
            <dt class="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
              {{ 'projects:card.facts.' + fact.key | translate }}
            </dt>
            <dd class="truncate text-[13px]" [title]="fact.value">{{ fact.value }}</dd>
          </div>
        }
      </dl>

      <div class="flex-1">
        <ds-last-change [last]="last()" />
      </div>

      <div class="flex items-center justify-between gap-3 border-t border-border px-5 py-2.5 dark:border-zinc-800">
        <ds-alert-bell [projectId]="row().project.id" [alerts]="row().alerts" />
        <ds-open-odoo [domain]="domain()" />
      </div>
    </div>
  `,
  host: { class: 'block h-full' },
})
export class ProjectCard {
  private readonly dates = inject(DateFormats);

  readonly row = input.required<ProjectRow>();

  protected readonly runtime = computed(() => this.row().summary?.environment?.runtime_state ?? null);
  protected readonly domain = computed(() => ProjectRowFacts.domain(this.row()));
  protected readonly last = computed(() => ProjectRowFacts.lastCommit(this.row()));
  protected readonly facts = computed<ProjectFact[]>(() => {
    const { project } = this.row();
    const last = this.last();
    return [
      { key: 'odoo', value: project.odoo_version },
      { key: 'region', value: ProjectRowFacts.region(project) },
      { key: 'deployed', value: last ? this.dates.relative(last.deployment.created_at) : '—' },
    ];
  });
}
