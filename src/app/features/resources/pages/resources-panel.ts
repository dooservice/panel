import { Component, computed, inject, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideServer, lucideTriangleAlert } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { ProjectUsage } from '../data/project-usage';
import { CapacityBar } from '../ui/capacity-bar';
import { WorkerTiers } from '../ui/worker-tiers';

@Component({
  selector: 'ds-resources-panel',
  imports: [NgIcon, TranslatePipe, Button, ContentSkeleton, CapacityBar, WorkerTiers],
  viewProviders: [provideIcons({ lucideServer, lucideTriangleAlert })],
  template: `
    @if (resources.isPending()) {
      <ds-content-skeleton />
    } @else if (resources.data(); as current) {
      <div class="card">
        <div class="space-y-6 p-5">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p class="text-sm font-medium text-foreground">{{ 'resources:workers.title' | translate }}</p>
              <p class="text-xs text-muted-foreground">{{ 'resources:workers.hint' | translate }}</p>
            </div>
            <p class="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ng-icon name="lucideServer" size="0.875rem" class="shrink-0" />
              {{ current.capacity.agent_name }}
            </p>
          </div>

          <ds-worker-tiers
            [tiers]="current.tiers"
            [running]="current.production_workers"
            [selected]="selected()"
            [editable]="canManage() && !save.isPending()"
            (choose)="chosen.set($event)"
          />

          @if (dirty()) {
            <div class="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <p class="text-sm text-muted-foreground">{{ 'resources:workers.willRestart' | translate }}</p>
              <div class="flex gap-2">
                <button dsButton type="button" variant="ghost" class="w-auto" (click)="chosen.set(null)">
                  {{ 'resources:workers.cancel' | translate }}
                </button>
                <button dsButton type="button" class="w-auto" [loading]="save.isPending()" (click)="apply()">
                  {{ 'resources:workers.apply' | translate }}
                </button>
              </div>
            </div>
          }
          @if (save.error(); as error) {
            <p class="text-sm text-red-600 dark:text-red-400">{{ error.message }}</p>
          }

          @if (current.capacity.known) {
            <div class="space-y-3 border-t border-border pt-4">
              <ds-capacity-bar
                [label]="'resources:capacity.memory' | translate"
                [usedGb]="current.capacity.memory_used_gb"
                [totalGb]="current.capacity.memory_total_gb"
                [mineGb]="current.memory_gb"
              />
              <p class="text-xs text-muted-foreground tabular-nums">
                {{ 'resources:capacity.guaranteed' | translate: { used: current.capacity.memory_guaranteed_gb.toFixed(1), total: current.capacity.memory_allocatable_gb.toFixed(1) } }}
              </p>
              <ds-capacity-bar
                [label]="'resources:capacity.disk' | translate"
                [usedGb]="current.capacity.disk_used_gb"
                [totalGb]="current.capacity.disk_total_gb"
                [mineGb]="current.storage_gb"
              />
              @if (current.capacity.oversubscribed) {
                <p class="flex items-start gap-2 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
                  <ng-icon name="lucideTriangleAlert" size="0.875rem" class="mt-0.5 shrink-0" />
                  {{ 'resources:capacity.oversubscribed' | translate }}
                </p>
              }
            </div>
          } @else {
            <p class="flex items-start gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
              <ng-icon name="lucideTriangleAlert" size="0.875rem" class="mt-0.5 shrink-0 text-amber-600 dark:text-amber-500" />
              {{ 'resources:capacity.unreported' | translate }}
            </p>
          }
        </div>
      </div>
    }
  `,
  host: { class: 'block' },
})
export class ResourcesPanel {
  private readonly usage = inject(ProjectUsage);

  readonly projectId = input.required<string>();
  readonly canManage = input.required<boolean>();

  protected readonly resources = this.usage.resources(this.projectId);
  protected readonly save = this.usage.setWorkers(this.projectId);
  protected readonly chosen = signal<number | null>(null);
  protected readonly selected = computed(() => this.chosen() ?? this.resources.data()?.production_workers ?? 0);
  protected readonly dirty = computed(() => this.selected() !== this.resources.data()?.production_workers);

  protected apply(): void {
    this.save.mutate(this.selected(), { onSuccess: () => this.chosen.set(null) });
  }
}
