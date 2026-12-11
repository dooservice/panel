import { Component, computed, inject, input } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizes } from '@core/i18n/byte-sizes';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { ServerCleaning } from '../data/server-cleaning';
import type { Agent } from '../domain/agent.model';
import type { CleanResult } from '../domain/cleaning.model';
import { CleaningRuns } from '../domain/cleaning-runs';
import { COLLECTOR_CAPABILITY } from '../domain/constants';
import { CleaningRun } from '../ui/cleaning-run';
import { ServerSection } from '../ui/server-section';

@Component({
  selector: 'ds-cleaning-section',
  imports: [TranslatePipe, Button, CleaningRun, ServerSection],
  template: `
    <ds-server-section>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="font-semibold">{{ 'agents:cleaning.title' | translate }}</h3>
          <p class="text-sm text-muted-foreground">{{ (able() ? 'agents:cleaning.hint' : 'agents:cleaning.updateAgent') | translate }}</p>
        </div>
        <div class="flex items-center gap-3">
          <span class="text-2xl font-semibold tabular-nums" [title]="'agents:cleaning.freedTotal' | translate">{{ freedTotal() }}</span>
          @if (canManage() && able()) {
            <button dsButton variant="outline" [loading]="cleaning.isPending()" [disabled]="!agent().online" (click)="cleanNow()">
              {{ 'agents:cleaning.now' | translate }}
            </button>
          }
        </div>
      </div>
      @if (groups().length > 0) {
        <ul>
          @for (group of groups(); track group.id) {
            @if (group.quiet) {
              <li class="border-t border-border py-2.5 pl-6 text-sm text-muted-foreground first:border-t-0">{{ group.quiet }}</li>
            } @else {
              <li dsCleaningRun [run]="group.run"></li>
            }
          }
        </ul>
      }
    </ds-server-section>
  `,
})
export class CleaningSection {
  private readonly translations = inject(Translations);
  private readonly sizes = inject(ByteSizes);
  private readonly failures = inject(FailureTexts);
  private readonly service = inject(ServerCleaning);

  readonly agent = input.required<Agent>();
  readonly canManage = input.required<boolean>();

  private readonly agentPk = computed(() => this.agent().id);
  private readonly runs = this.service.runs(this.agentPk);
  protected readonly cleaning = this.service.cleanNow(this.agentPk);

  protected readonly able = computed(() => this.agent().capabilities.includes(COLLECTOR_CAPABILITY));
  protected readonly freedTotal = computed(() => this.sizes.bytes(this.runs.data()?.freed_bytes ?? 0));
  protected readonly groups = computed(() => CleaningRuns.grouped(this.runs.data()?.runs ?? []).map(group => ({
    id: group[0].id,
    run: group[0],
    quiet: CleaningRuns.isQuiet(group[0])
      ? this.translations.translate('agents:cleaning.nothing', {
        count: group.length,
        when: CleaningRuns.when(group[0].created_at, this.translations.language()),
      })
      : '',
  })));

  protected cleanNow(): void {
    this.cleaning.mutate(undefined, {
      onSuccess: result => toast(this.resultText(result)),
      onError: error => toast.error(this.translations.translate('agents:cleaning.failed'), {
        description: this.failures.messageOf(error, error.message),
      }),
    });
  }

  private resultText({ run }: CleanResult): string {
    if (!run) {
      return this.translations.translate('agents:cleaning.busy');
    }
    if (!run.removed.length) {
      return this.translations.translate('agents:cleaning.nothingNow');
    }
    return this.translations.translate('agents:cleaning.done', {
      count: run.removed.length,
      size: this.sizes.bytes(run.freed_bytes),
    });
  }
}
