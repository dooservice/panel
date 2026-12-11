import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { ZoneCombobox } from '@shared/ui/zone-combobox';
import { ServerUpdates } from '../data/server-updates';
import type { Agent } from '../domain/agent.model';
import { DismissedZonePrompts } from '../domain/dismissed-zone-prompts';
import { UpdateClock } from '../domain/update-clock';

/** Shown while the server still updates on its system's clock, until saved or ignored. */
@Component({
  selector: 'ds-timezone-prompt',
  imports: [
    BrnDialogContent, TranslatePipe, Button, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader,
    DialogTitle, ZoneCombobox,
  ],
  template: `
    @if (shown()) {
      <div class="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-amber-500/40 bg-amber-500/5 px-6 py-4">
        <p class="text-sm">{{ 'agents:server.zonePending' | translate: { zone: systemZone() } }}</p>
        <div class="flex gap-2">
          <button dsButton variant="ghost" (click)="ignore()">{{ 'agents:server.ignore' | translate }}</button>
          <button dsButton variant="outline" (click)="asking.set(true)">{{ 'agents:server.configure' | translate }}</button>
        </div>
        <ds-dialog [(open)]="asking">
          <ds-dialog-content *brnDialogContent class="px-6">
            <div dsDialogHeader>
              <h2 dsDialogTitle>{{ 'agents:server.zoneTitle' | translate }}</h2>
              <p dsDialogDescription>{{ 'agents:server.zoneWhy' | translate }}</p>
            </div>
            <div dsDialogBody>
              <ds-zone-combobox [(value)]="zone" />
            </div>
            <div dsDialogFooter>
              <button dsButton variant="outline" (click)="asking.set(false)">{{ 'agents:server.later' | translate }}</button>
              <button dsButton [loading]="saving.isPending()" (click)="save()">{{ 'agents:server.save' | translate }}</button>
            </div>
          </ds-dialog-content>
        </ds-dialog>
      </div>
    }
  `,
  host: { class: 'contents' },
})
export class TimezonePrompt {
  private readonly translations = inject(Translations);
  private readonly failures = inject(FailureTexts);

  readonly agent = input.required<Agent>();

  private readonly agentPk = computed(() => this.agent().id);
  protected readonly saving = inject(ServerUpdates).setSchedule(this.agentPk);
  private readonly dismissed = linkedSignal(() => DismissedZonePrompts.includes(this.agentPk()));
  protected readonly asking = signal(false);
  protected readonly zone = signal(UpdateClock.browserZone() || 'UTC');
  protected readonly shown = computed(() => !this.agent().update_schedule.timezone && !this.dismissed());
  protected readonly systemZone = computed(() => this.agent().platform.system_timezone || 'UTC');

  protected ignore(): void {
    DismissedZonePrompts.remember(this.agentPk());
    this.dismissed.set(true);
  }

  protected save(): void {
    this.saving.mutate({ ...this.agent().update_schedule, timezone: this.zone() }, {
      onSuccess: () => {
        this.asking.set(false);
        toast(this.translations.translate('agents:server.saved'));
      },
      onError: error => toast.error(this.translations.translate('agents:server.saveFailed'), {
        description: this.failures.messageOf(error, this.translations.translate('agents:update.unreachable')),
      }),
    });
  }
}
