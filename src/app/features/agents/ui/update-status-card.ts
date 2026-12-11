import { Component, booleanAttribute, computed, inject, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { StatusDot } from '@shared/ui/status-dot';
import type { Agent, UpdateState } from '../domain/agent.model';
import { UPDATE_TONES } from '../domain/constants';
import { UpdateClock } from '../domain/update-clock';
import { ServerSection } from './server-section';

@Component({
  selector: 'ds-update-status-card',
  imports: [TranslatePipe, Button, StatusDot, ServerSection],
  template: `
    <ds-server-section [title]="'agents:server.updatesTitle' | translate">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <span class="text-xl font-semibold">
          {{ running() ? ('agents:server.platformName' | translate: { name: running() }) : ('agents:server.noPlatform' | translate) }}
          @if (coming()) {
            <span class="text-brand-teal"> → {{ coming() }}</span>
          }
        </span>
        <ds-status-dot [tone]="tone()" [label]="'agents:server.state.' + state() | translate" />
      </div>
      @if (state() === 'failed') {
        <p class="text-sm text-red-700 dark:text-red-400">{{ failure() }}</p>
      }
      <div class="border-t border-border pt-2.5">
        <dl class="grid text-sm">
          <div class="flex items-center justify-between gap-4 border-t border-border py-2.5 first:border-0 first:pt-0 last:pb-0">
            <dt class="text-muted-foreground">{{ 'agents:server.nextMaintenance' | translate }}</dt>
            <dd class="min-w-0 truncate text-right tabular-nums">{{ nextMaintenance() }}</dd>
          </div>
          <div class="flex items-center justify-between gap-4 border-t border-border py-2.5 first:border-0 first:pt-0 last:pb-0">
            <dt class="text-muted-foreground">{{ 'agents:server.maintenanceHours' | translate }}</dt>
            <dd class="min-w-0 truncate text-right tabular-nums">{{ hours() }}</dd>
          </div>
        </dl>
      </div>
      @if (updateOffered() || sharedOffered()) {
        <div class="flex flex-wrap items-center gap-3">
          @if (updateOffered()) {
            <button dsButton [loading]="updateWaiting()" [disabled]="updateWaiting()" (click)="updateNow.emit()">
              {{ 'agents:server.updateNow' | translate }}
            </button>
          }
          @if (sharedOffered()) {
            <button dsButton variant="outline" [loading]="sharedWaiting()" [title]="'agents:server.applySharedHint' | translate" (click)="applyShared.emit()">
              {{ 'agents:server.applyShared' | translate }}
            </button>
          }
          @if (updateWaiting()) {
            <span class="text-xs text-muted-foreground">{{ 'agents:update.waiting' | translate }}</span>
          }
        </div>
      }
      @if (sharedOffered()) {
        <p class="text-xs text-muted-foreground">{{ 'agents:server.applySharedHint' | translate }}</p>
      }
    </ds-server-section>
  `,
  host: { class: 'block' },
})
export class UpdateStatusCard {
  private readonly translations = inject(Translations);

  readonly agent = input.required<Agent>();
  readonly state = input.required<UpdateState>();
  readonly rolledBack = input(false, { transform: booleanAttribute });
  readonly updateOffered = input(false, { transform: booleanAttribute });
  readonly updateWaiting = input(false, { transform: booleanAttribute });
  readonly sharedOffered = input(false, { transform: booleanAttribute });
  readonly sharedWaiting = input(false, { transform: booleanAttribute });
  readonly updateNow = output();
  readonly applyShared = output();

  protected readonly tone = computed(() => UPDATE_TONES[this.state()]);
  protected readonly running = computed(() => this.agent().platform.adopted || this.agent().platform.applied || '');
  protected readonly coming = computed(() => {
    const latest = this.agent().latest_platform;
    return latest && latest !== this.running() ? latest : '';
  });
  protected readonly nextMaintenance = computed(() => UpdateClock.nextMaintenance(this.agent(), this.translations.language()));
  protected readonly hours = computed(() => {
    const window = this.agent().update_schedule.maintenance_window;
    return `${UpdateClock.hourLabel(window.start_hour)} – ${UpdateClock.hourLabel(window.end_hour)}`;
  });
  protected readonly failure = computed(() => {
    const agent = this.agent();
    if (this.rolledBack()) {
      return this.translations.translate('agents:server.agentRolledBack', { version: agent.update_failed });
    }
    const step = agent.platform.failed_step;
    const piece = this.translations.translate(`agents:platform.piece.${step}`, { defaultValue: step });
    return this.translations.translate('agents:server.pieceRolledBack', { piece });
  });
}
