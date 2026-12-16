import { Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizePipe } from '@core/i18n/byte-size-pipe';
import { OptionCard } from '@shared/ui/option-card';
import type { TierCard, WorkerTier } from '../domain/resources.model';

@Component({
  selector: 'ds-worker-tiers',
  imports: [OptionCard, TranslatePipe, ByteSizePipe],
  template: `
    @for (card of cards(); track card.workers) {
      <button
        dsOptionCard
        class="flex-col items-start text-muted-foreground hover:text-foreground aria-checked:text-brand-teal"
        [selected]="card.active"
        [disabled]="card.locked || card.full || !editable()"
        [attr.title]="card.titleKey ? (card.titleKey | translate) : null"
        (click)="choose.emit(card.workers)"
      >
        <span class="text-sm font-semibold">{{ 'resources:workers.count' | translate: { count: card.workers } }}</span>
        <span class="mt-0.5 text-xs opacity-80">
          {{ card.memoryGb | byteSize: 'gigabytes' : 1 }} · {{ 'resources:workers.upTo' | translate: { value: card.ceilingGb | byteSize: 'gigabytes' : 1 } }}
        </span>
        <span class="mt-0.5 text-[11px] opacity-70">{{ card.hintKey | translate: { defaultValue: '' } }}</span>
      </button>
    }
  `,
  host: { role: 'radiogroup', class: 'grid grid-cols-2 gap-2 sm:grid-cols-4' },
})
export class WorkerTiers {
  readonly tiers = input.required<WorkerTier[]>();
  readonly running = input.required<number>();
  readonly selected = input.required<number>();
  readonly editable = input.required<boolean>();
  readonly choose = output<number>();

  protected readonly cards = computed(() => this.tiers().map(tier => this.cardOf(tier)));

  private cardOf(tier: WorkerTier): TierCard {
    const locked = tier.workers < this.running();
    const full = !tier.fits && !locked;
    return {
      workers: tier.workers,
      memoryGb: tier.memory_gb,
      ceilingGb: tier.ceiling_gb,
      locked,
      full,
      active: !locked && !full && tier.workers === this.selected(),
      titleKey: locked ? 'resources:workers.cannotDecrease' : full ? 'resources:workers.noRoom' : null,
      hintKey: full ? 'resources:workers.noRoom' : `resources:workers.tier.${tier.workers}`,
    };
  }
}
