import { Component, computed, inject, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronRight } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizes } from '@core/i18n/byte-sizes';
import { Translations } from '@core/i18n/translations';
import { Badge } from '@shared/ui/badge';
import type { CollectorRun } from '../domain/cleaning.model';
import { CleaningRuns } from '../domain/cleaning-runs';

@Component({
  selector: 'li[dsCleaningRun]',
  imports: [NgIcon, TranslatePipe, Badge],
  viewProviders: [provideIcons({ lucideChevronRight })],
  template: `
    <button type="button" class="flex w-full items-start gap-2 py-2.5 text-left" [disabled]="!hasRemoved()" (click)="open.set(!open())">
      <ng-icon
        name="lucideChevronRight"
        size="1rem"
        class="mt-0.5 shrink-0 text-muted-foreground transition-transform"
        [class.rotate-90]="open()"
        [class.invisible]="!hasRemoved()"
      />
      <div class="grid min-w-0 flex-1 gap-1">
        <span class="text-sm font-medium">{{ when() }}</span>
        <div class="flex flex-wrap gap-1">
          @if (run().halted) {
            <ds-badge variant="warning">{{ 'agents:cleaning.halted.' + run().halted | translate: { defaultValue: run().halted } }}</ds-badge>
          }
          @for (entry of counts(); track entry.kind) {
            <ds-badge variant="muted">{{ 'agents:cleaning.kinds.' + entry.kind | translate: { count: entry.count } }}</ds-badge>
          }
        </div>
      </div>
      <span class="shrink-0 text-sm tabular-nums text-muted-foreground">{{ freed() }}</span>
    </button>
    @if (open()) {
      <ul class="mb-2 ml-6 grid max-h-64 gap-0.5 overflow-auto font-mono text-xs text-muted-foreground">
        @for (item of run().removed; track item.kind + '-' + item.name) {
          <li class="break-all">{{ item.name }}</li>
        }
      </ul>
    }
  `,
  host: { class: 'border-t border-border first:border-t-0' },
})
export class CleaningRun {
  private readonly translations = inject(Translations);
  private readonly sizes = inject(ByteSizes);

  readonly run = input.required<CollectorRun>();

  protected readonly open = signal(false);
  protected readonly hasRemoved = computed(() => this.run().removed.length > 0);
  protected readonly counts = computed(() => CleaningRuns.counts(this.run()));
  protected readonly freed = computed(() => {
    const bytes = this.run().freed_bytes;
    return bytes ? this.sizes.bytes(bytes) : '';
  });
  protected readonly when = computed(() => {
    const language = this.translations.language();
    const date = CleaningRuns.when(this.run().created_at, language);
    return this.run().trigger === 'manual' ? `${date} · ${this.translations.translate('agents:cleaning.manual')}` : date;
  });
}
