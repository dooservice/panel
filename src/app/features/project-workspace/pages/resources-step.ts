import { Component, computed, inject, input } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { type Agent, AgentRules } from '@features/agents';
import { ServerUsage, WORKER_TIERS, type WorkerTier, WorkerMemory, WorkerTiers } from '@features/resources';

@Component({
  selector: 'ds-resources-step',
  imports: [TranslatePipe, WorkerTiers],
  template: `
    <div class="space-y-4">
      <div>
        <p class="text-sm font-medium text-foreground">{{ 'projects:resources.title' | translate }}</p>
        <p class="text-xs text-muted-foreground">{{ 'projects:resources.hint' | translate }}</p>
      </div>

      <ds-worker-tiers
        [tiers]="tiers()"
        [running]="0"
        [selected]="field()().value()"
        [editable]="true"
        (choose)="field()().value.set($event)"
      />

      @if (serverNote()) {
        <p class="rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">{{ serverNote() }}</p>
      }

      <p class="text-xs text-muted-foreground">{{ 'projects:resources.changeable' | translate }}</p>
    </div>
  `,
  host: { class: 'block' },
})
export class ResourcesStep {
  private readonly translations = inject(Translations);

  readonly field = input.required<FieldTree<number>>();
  readonly agents = input.required<Agent[]>();
  readonly agentPk = input.required<string>();

  private readonly capacity = inject(ServerUsage).capacity(this.agentPk);

  /** Free memory on the chosen server; null while unknown, which blocks no tier: a new server may not have reported yet. */
  protected readonly freeGb = computed(() => {
    const capacity = this.capacity.data();
    return capacity?.known ? capacity.room_gb : null;
  });
  protected readonly serverNote = computed(() => {
    const agent = this.agents().find(one => one.id === this.agentPk());
    if (!agent) {
      return '';
    }
    const server = AgentRules.displayName(agent);
    const free = this.freeGb();
    return free === null
      ? this.translations.translate('projects:resources.unreported', { server })
      : this.translations.translate('projects:resources.free', { server, value: free.toFixed(1) });
  });
  protected readonly tiers = computed<WorkerTier[]>(() => WORKER_TIERS.map(workers => {
    const memory = WorkerMemory.gigabytesFor(workers);
    const free = this.freeGb();
    return { workers, memory_gb: memory, fits: free === null || memory <= free };
  }));
}
