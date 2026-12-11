import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideRefreshCw } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Badge } from '@shared/ui/badge';
import { Button } from '@shared/ui/button';
import { ZoneCombobox } from '@shared/ui/zone-combobox';
import { ServerUpdates } from '../data/server-updates';
import type { Agent, BadgeText, UpdateSchedule } from '../domain/agent.model';
import { UpdateClock } from '../domain/update-clock';
import { HoursField } from '../ui/hours-field';

@Component({
  selector: 'ds-update-settings-card',
  imports: [NgIcon, TranslatePipe, Button, ZoneCombobox, HoursField, Badge],
  viewProviders: [provideIcons({ lucideRefreshCw })],
  template: `
    <div class="card">
      <div class="card-header flex-row flex-wrap items-center justify-between gap-2">
        <h3 class="card-title flex items-center gap-2">
          <ng-icon name="lucideRefreshCw" size="1rem" class="text-muted-foreground" />
          {{ 'agents:server.updatesSettings' | translate }}
        </h3>
        <ds-badge [variant]="status().variant">{{ status().label | translate }}</ds-badge>
      </div>
      <div class="card-content grid gap-6">
        <fieldset class="grid gap-3">
          <legend class="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{{ 'agents:server.receiveTitle' | translate }}</legend>
          <label class="flex items-start gap-2.5 text-sm">
            <input #earlyBox type="checkbox" class="mt-0.5 h-4 w-4" [checked]="early()" (change)="early.set(earlyBox.checked)" />
            <span>
              <b class="font-medium">{{ 'agents:server.earlyLabel' | translate }}</b>
              <span class="block text-xs text-muted-foreground">{{ 'agents:server.earlyHint' | translate }}</span>
            </span>
          </label>
        </fieldset>
        <fieldset class="grid gap-5 border-t border-border pt-5">
          <legend class="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{{ 'agents:server.installTitle' | translate }}</legend>
          <label class="flex items-start gap-2.5 text-sm">
            <input
              #automaticBox
              type="checkbox"
              class="mt-0.5 h-4 w-4"
              [checked]="schedule().automatic"
              (change)="change({ automatic: automaticBox.checked })"
            />
            <span>
              <b class="font-medium">{{ 'agents:server.automatic' | translate }}</b>
              <span class="block text-xs text-muted-foreground">{{ 'agents:server.automaticHint' | translate }}</span>
            </span>
          </label>
          <div class="grid gap-1.5 text-sm">
            <span class="font-medium">{{ 'agents:server.timezone' | translate }}</span>
            <ds-zone-combobox [value]="zone()" (valueChange)="change({ timezone: $event })" />
            @if (!agent().update_schedule.timezone) {
              <span class="text-xs text-amber-700 dark:text-amber-400">{{ 'agents:server.zoneUnsaved' | translate: { zone: systemZone() || 'UTC' } }}</span>
            }
          </div>
          <ds-hours-field
            [label]="'agents:server.maintenance' | translate"
            [hint]="'agents:server.maintenanceField' | translate"
            [window]="schedule().maintenance_window"
            (windowChange)="change({ maintenance_window: $event })"
          />
          <p class="text-xs text-muted-foreground">{{ 'agents:server.agentRestarts' | translate }}</p>
        </fieldset>
        <div>
          <button dsButton [loading]="savingSchedule.isPending() || savingEarly.isPending()" (click)="save()">
            {{ 'agents:server.save' | translate }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class UpdateSettingsCard {
  private readonly translations = inject(Translations);
  private readonly failures = inject(FailureTexts);
  private readonly updates = inject(ServerUpdates);

  readonly agent = input.required<Agent>();

  private readonly agentPk = computed(() => this.agent().id);
  protected readonly savingSchedule = this.updates.setSchedule(this.agentPk);
  protected readonly savingEarly = this.updates.earlyUpdates(this.agentPk);

  private readonly savedSchedule = computed(() => this.agent().update_schedule, {
    equal: (one, other) => JSON.stringify(one) === JSON.stringify(other),
  });
  protected readonly schedule = linkedSignal(() => this.savedSchedule());
  private readonly savedEarly = computed(() => this.agent().early_updates);
  protected readonly early = linkedSignal(() => this.savedEarly());
  protected readonly systemZone = computed(() => this.agent().platform.system_timezone);
  protected readonly zone = computed(() => this.schedule().timezone || UpdateClock.browserZone() || this.systemZone() || 'UTC');
  protected readonly status = computed((): BadgeText => {
    const agent = this.agent();
    if (!agent.schedule_supported) {
      return { variant: 'warning', label: 'agents:server.needsAgent' };
    }
    return agent.schedule_applied
      ? { variant: 'success', label: 'agents:server.appliedOnServer' }
      : { variant: 'warning', label: 'agents:server.notApplied' };
  });

  protected change(values: Partial<UpdateSchedule>): void {
    this.schedule.update(current => ({ ...current, ...values }));
  }

  protected async save(): Promise<void> {
    try {
      await this.savingSchedule.mutateAsync({ ...this.schedule(), timezone: this.zone(), agent_window: null });
      if (this.early() !== this.savedEarly()) {
        await this.savingEarly.mutateAsync(this.early());
      }
      toast(this.translations.translate('agents:server.saved'));
    } catch (error) {
      toast.error(this.translations.translate('agents:server.saveFailed'), {
        description: this.failures.messageOf(error, this.translations.translate('agents:update.unreachable')),
      });
    }
  }
}
