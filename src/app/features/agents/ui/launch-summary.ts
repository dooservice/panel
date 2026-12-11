import { Component, booleanAttribute, computed, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideServer } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogFooter } from '@shared/ui/dialog-footer';
import type { CloudName, ServerSize } from '../domain/cloud.model';
import { CLOUD_LABEL, SERVER_IMAGE } from '../domain/constants';

@Component({
  selector: 'ds-launch-summary',
  imports: [NgIcon, TranslatePipe, Button, DialogBody, DialogFooter],
  viewProviders: [provideIcons({ lucideServer })],
  template: `
    <div dsDialogBody class="space-y-4">
      <dl class="divide-y rounded-lg border text-sm">
        <div [class]="row">
          <dt class="text-xs text-muted-foreground">{{ 'agents:create.summary.name' | translate }}</dt>
          <dd class="text-right">{{ name() }}</dd>
        </div>
        <div [class]="row">
          <dt class="text-xs text-muted-foreground">{{ 'agents:create.summary.cloud' | translate }}</dt>
          <dd class="text-right">{{ label() }}</dd>
        </div>
        <div [class]="row">
          <dt class="text-xs text-muted-foreground">{{ 'agents:create.summary.region' | translate }}</dt>
          <dd class="text-right">{{ place() }}</dd>
        </div>
        <div [class]="row">
          <dt class="text-xs text-muted-foreground">{{ 'agents:create.summary.machine' | translate }}</dt>
          <dd class="text-right">{{ 'agents:create.summary.specs' | translate: specs() }}</dd>
        </div>
        <div [class]="row">
          <dt class="text-xs text-muted-foreground">{{ 'agents:create.summary.image' | translate }}</dt>
          <dd class="text-right">{{ image }}</dd>
        </div>
        <div [class]="row">
          <dt class="text-xs text-muted-foreground">{{ 'agents:create.summary.price' | translate }}</dt>
          <dd class="font-semibold tabular-nums">{{ 'agents:create.summary.monthly' | translate: price() }}</dd>
        </div>
      </dl>

      <div class="space-y-1.5 rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/30">
        <p class="text-xs text-amber-900 dark:text-amber-200">{{ 'agents:create.summary.billing' | translate: { cloud: label() } }}</p>
        <p class="text-xs text-amber-900 dark:text-amber-200">{{ 'agents:create.summary.neverDeleted' | translate: { cloud: label() } }}</p>
      </div>

      @if (failed()) {
        <p class="text-sm text-red-600">{{ 'agents:create.failed' | translate }}</p>
      }
    </div>
    <div dsDialogFooter>
      <button dsButton variant="outline" type="button" [disabled]="creating()" (click)="back.emit()">
        {{ 'agents:create.back' | translate }}
      </button>
      <button dsButton type="button" [loading]="creating()" (click)="launch.emit()">
        <ng-icon name="lucideServer" size="1rem" />
        {{ 'agents:create.launch' | translate }}
      </button>
    </div>
  `,
  host: { class: 'contents' },
})
export class LaunchSummary {
  readonly cloud = input.required<CloudName>();
  readonly name = input.required<string>();
  readonly place = input.required<string>();
  readonly size = input.required<ServerSize>();
  readonly failed = input(false, { transform: booleanAttribute });
  readonly creating = input(false, { transform: booleanAttribute });
  readonly back = output();
  readonly launch = output();

  protected readonly image = SERVER_IMAGE;
  protected readonly row = 'flex items-baseline justify-between gap-4 px-3 py-2';
  protected readonly label = computed(() => CLOUD_LABEL[this.cloud()]);
  protected readonly specs = computed(() => ({ vcpus: this.size().vcpus, memory: this.size().memory_gb, disk: this.size().disk_gb }));
  protected readonly price = computed(() => ({ price: this.size().monthly_price, currency: this.size().currency }));
}
