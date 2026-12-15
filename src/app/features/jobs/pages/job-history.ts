import { Component, computed, inject, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideListChecks } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ActiveOrganization } from '@core/session/active-organization';
import { AgentRules, Agents } from '@features/agents';
import { DashboardLayout } from '@features/shell';
import { Button } from '@shared/ui/button';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { EmptyState } from '@shared/ui/empty-state';
import { LoadFailure } from '@shared/ui/load-failure';
import { Jobs } from '../data/jobs';
import type { HistoryFilter } from '../domain/job.model';
import { JobHistoryFilters } from '../ui/job-history-filters';
import { JobHistoryRow } from '../ui/job-history-row';
import { JobDialog } from './job-dialog';

@Component({
  selector: 'ds-job-history',
  imports: [
    TranslatePipe, DashboardLayout, Button, ContentSkeleton, EmptyState, LoadFailure, JobHistoryFilters, JobHistoryRow, JobDialog,
  ],
  viewProviders: [provideIcons({ lucideListChecks })],
  template: `
    <ds-dashboard-layout [title]="'common:jobs.title' | translate" [breadcrumbs]="breadcrumbs()">
      <div class="space-y-4">
        <ds-job-history-filters [filter]="filter()" [servers]="servers()" (filterChange)="filter.set($event)" />
        @if (history.isPending()) {
          <ds-content-skeleton />
        } @else if (history.isError()) {
          <ds-load-failure [error]="history.error()" (retry)="history.refetch()" />
        } @else if (jobs().length === 0) {
          <ds-empty-state
            icon="lucideListChecks"
            [title]="'common:jobs.history.empty' | translate"
            [hint]="'common:jobs.history.emptyHint' | translate"
          />
        } @else {
          <div class="card">
            <div class="card-content p-0">
              <ul class="divide-y divide-border">
                @for (job of jobs(); track job.id) {
                  <li><ds-job-history-row [job]="job" (opened)="following.set(job.id)" /></li>
                }
              </ul>
            </div>
          </div>
        }
        @if (history.hasNextPage()) {
          <div class="flex justify-center">
            <button dsButton variant="outline" type="button" [loading]="history.isFetchingNextPage()" (click)="loadMore()">
              {{ 'common:jobs.history.more' | translate }}
            </button>
          </div>
        }
      </div>
      <ds-job-dialog [jobId]="following()" (closed)="following.set('')" />
    </ds-dashboard-layout>
  `,
})
export class JobHistory {
  private readonly organization = inject(ActiveOrganization);
  private readonly translations = inject(Translations);

  protected readonly filter = signal<HistoryFilter>({ agentId: '', status: '', kind: '' });
  protected readonly following = signal('');
  protected readonly history = inject(Jobs).history(this.filter);
  private readonly agents = inject(Agents).list();
  protected readonly servers = computed(() =>
    (this.agents.data() ?? []).map(agent => ({ id: agent.id, name: AgentRules.displayName(agent) })));
  protected readonly jobs = computed(() => this.history.data()?.pages.flatMap(page => page.items) ?? []);
  protected readonly breadcrumbs = computed(() => {
    const org = this.organization.current();
    const title = { label: this.translations.translate('common:jobs.title') };
    return org ? [{ label: org.name }, title] : [title];
  });

  protected loadMore(): void {
    void this.history.fetchNextPage();
  }
}
