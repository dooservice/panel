import { Component, computed, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ActiveOrganization } from '@core/session/active-organization';
import { Button } from '@shared/ui/button';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { OrgAudit } from '../data/org-audit';
import { EVERY_ACTION } from '../domain/constants';
import { ActivityFilter } from '../ui/activity-filter';
import { ActivityRow } from '../ui/activity-row';
import { OrgLayout } from './org-layout';

/** Only owners see it. */
@Component({
  selector: 'ds-org-activity',
  imports: [
    TranslatePipe, Button, ContentSkeleton, ActivityFilter, ActivityRow,
    OrgLayout,
  ],
  template: `
    @if (isOwner()) {
      <ds-org-layout tab="activity">
        <div class="card">
          <div class="card-header flex-col gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between">
            <div class="min-w-0 space-y-1">
              <h3 class="card-title text-base">{{ 'orgs:activity.title' | translate }}</h3>
              <p class="card-description">{{ 'orgs:activity.description' | translate }}</p>
            </div>
            <ds-activity-filter [(action)]="action" />
          </div>

          @if (trail.isPending()) {
            <ds-content-skeleton />
          } @else if (trail.isError()) {
            <p class="px-6 pb-6 text-sm text-red-600">{{ 'orgs:activity.failed' | translate }}</p>
          } @else if (entries().length === 0) {
            <p class="px-6 pb-6 text-sm text-muted-foreground">{{ 'orgs:activity.empty' | translate }}</p>
          } @else {
            <div class="max-h-[26rem] overflow-auto">
              <table class="w-full table-fixed text-sm">
                <thead class="sticky top-0 bg-card text-xs text-muted-foreground shadow-[inset_0_-1px_0] shadow-zinc-600/20">
                  <tr>
                    <th class="w-44 px-6 py-3 text-left font-medium">{{ 'orgs:activity.when' | translate }}</th>
                    <th class="w-56 px-6 py-3 text-left font-medium">{{ 'orgs:activity.who' | translate }}</th>
                    <th class="w-60 px-6 py-3 text-left font-medium">{{ 'orgs:activity.action' | translate }}</th>
                    <th class="px-6 py-3 text-left font-medium">{{ 'orgs:activity.target' | translate }}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-zinc-600/20">
                  @for (entry of entries(); track entry.sequence) {
                    <tr dsActivityRow [entry]="entry"></tr>
                  }
                </tbody>
              </table>
            </div>
            @if (trail.hasNextPage()) {
              <div class="card-footer justify-center py-3">
                <button dsButton variant="outline" type="button" [loading]="trail.isFetchingNextPage()" (click)="loadMore()">
                  {{ 'orgs:activity.more' | translate }}
                </button>
              </div>
            }
          }
        </div>
      </ds-org-layout>
    }
  `,
})
export class OrgActivity {
  private readonly organization = inject(ActiveOrganization);
  private readonly router = inject(Router);

  protected readonly action = signal(EVERY_ACTION);
  private readonly filtered = computed(() => (this.action() === EVERY_ACTION ? '' : this.action()));
  protected readonly trail = inject(OrgAudit).trail(this.filtered);
  protected readonly entries = computed(() => this.trail.data()?.pages.flatMap(page => page.entries) ?? []);
  protected readonly isOwner = computed(() => this.organization.current()?.role === 'owner');

  constructor() {
    effect(() => {
      const org = this.organization.current();
      if (org && org.role !== 'owner') {
        void this.router.navigateByUrl('/organization/members', { replaceUrl: true });
      }
    });
  }

  protected loadMore(): void {
    void this.trail.fetchNextPage();
  }
}
