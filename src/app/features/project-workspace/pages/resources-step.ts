import { Component, computed, inject, input } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { type Agent, AgentRules } from '@features/agents';
import { ServerUsage, TIER_LOOKS, WORKER_TIERS, WorkerMemory } from '@features/resources';
import type { WorkerTier } from '../domain/create-project.model';

@Component({
  selector: 'ds-resources-step',
  imports: [TranslatePipe],
  template: `
    <div class="space-y-4">
      <div>
        <p class="text-sm font-medium text-foreground">{{ 'projects:resources.title' | translate }}</p>
        <p class="text-xs text-muted-foreground">{{ 'projects:resources.hint' | translate }}</p>
      </div>

      <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
        @for (tier of tiers(); track tier.workers) {
          <button
            type="button"
            class="flex flex-col items-start rounded-lg border px-3 py-2.5 text-left transition-colors"
            [class]="!tier.fits ? looks.blocked : field()().value() === tier.workers ? looks.active : looks.idle"
            [disabled]="!tier.fits"
            [title]="tier.fits ? '' : ('projects:resources.noRoom' | translate)"
            (click)="field()().value.set(tier.workers)"
          >
            <span class="text-sm font-semibold">{{ 'projects:resources.workers' | translate: { count: tier.workers } }}</span>
            <span class="mt-0.5 text-xs opacity-80">{{ 'projects:resources.gb' | translate: { value: tier.memory } }}</span>
            <span class="mt-0.5 text-[11px] opacity-70">{{ 'projects:resources.tier.' + tier.workers | translate: { defaultValue: '' } }}</span>
          </button>
        }
      </div>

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

  protected readonly looks = TIER_LOOKS;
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
    return { workers, memory, fits: free === null || memory <= free };
  }));
}
