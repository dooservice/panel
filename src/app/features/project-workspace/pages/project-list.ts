import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { DateFormats } from '@core/i18n/date-formats';
import { RoleBadge } from '@shared/ui/role-badge';
import { HEADS, WIDE } from '../domain/constants';
import { ProjectRowFacts } from '../domain/project-row-facts';
import type { ProjectRow } from '../domain/workspace.model';
import { AlertCount } from '../ui/alert-count';
import { GithubLink } from '../ui/github-link';
import { ProjectName } from '../ui/project-name';
import { ServerBadge } from '../ui/server-badge';
import { CommitBadge } from './commit-badge';
import { ProjectActions } from './project-actions';

@Component({
  selector: 'ds-project-list',
  imports: [TranslatePipe, RoleBadge, AlertCount, GithubLink, ProjectName, ServerBadge, CommitBadge, ProjectActions],
  template: `
    <div class="card">
      <table class="w-full table-fixed text-sm">
        <thead>
          <tr class="border-b border-border text-left text-xs text-muted-foreground">
            @for (head of heads; track head.key) {
              <th class="px-3 py-2.5 font-medium truncate" [class]="head.width">{{ 'projects:list.columns.' + head.key | translate }}</th>
            }
            <th class="w-[12%] lg:w-[8%] px-3 py-2.5"></th>
          </tr>
        </thead>
        <tbody>
          @for (line of lines(); track line.row.project.id) {
            <tr data-tour="project-card" class="border-b border-border last:border-0 hover:bg-muted/40">
              <td class="px-3 py-3 align-top">
                <ds-project-name [project]="line.row.project" nameClass="font-medium text-foreground" />
                <span class="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                  <ds-role-badge [role]="line.row.project.role" />
                  <span class="truncate">{{ line.created }}</span>
                </span>
                <span class="mt-1 block truncate text-xs text-muted-foreground lg:hidden">{{ line.summary }}</span>
              </td>
              <td class="px-3 py-3 align-top" [class]="wide">
                <span class="tabular-nums">{{ line.row.project.odoo_version }}</span>
                <span class="block truncate text-xs text-muted-foreground">{{ line.region }}</span>
              </td>
              <td class="px-3 py-3 align-top" [class]="wide">
                @if (line.row.server) {
                  <ds-server-badge [server]="line.row.server" />
                }
              </td>
              <td class="px-3 py-3 align-top">
                @if (line.last; as last) {
                  <span class="flex min-w-0 items-center gap-1.5">
                    <ds-commit-badge [last]="last" />
                    <span class="truncate text-xs text-foreground dark:text-zinc-300" [title]="last.title">{{ last.title }}</span>
                  </span>
                  <span class="mt-1 block text-xs text-muted-foreground">{{ line.deployed }}</span>
                } @else {
                  <span class="block truncate text-xs text-muted-foreground">{{ 'projects:list.noDeployment' | translate }}</span>
                }
              </td>
              <td class="px-3 py-3 align-top">
                @if (line.row.alerts > 0) {
                  <ds-alert-count [projectId]="line.row.project.id" [alerts]="line.row.alerts" short />
                }
              </td>
              <td class="px-3 py-3 align-top">
                <span class="flex items-center justify-end gap-2">
                  <ds-github-link [project]="line.row.project" />
                  <ds-project-actions [project]="line.row.project" [domain]="line.domain" />
                </span>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class ProjectList {
  private readonly dates = inject(DateFormats);

  readonly rows = input.required<ProjectRow[]>();

  protected readonly heads = HEADS;
  protected readonly wide = WIDE;
  protected readonly lines = computed(() => this.rows().map(row => {
    const last = ProjectRowFacts.lastCommit(row);
    const region = ProjectRowFacts.region(row.project);
    return {
      row,
      last,
      region,
      domain: ProjectRowFacts.domain(row),
      created: this.dates.relative(row.project.created_at),
      deployed: last ? this.dates.relative(last.deployment.created_at) : '',
      summary: `Odoo ${row.project.odoo_version} · ${region}${row.server ? ` · ${row.server}` : ''}`,
    };
  }));
}
