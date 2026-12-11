import { Component, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogFooter } from '@shared/ui/dialog-footer';
import type { CloudName } from '../domain/cloud.model';
import { CLOUD_LABEL } from '../domain/constants';
import { CloudMark } from './cloud-mark';

@Component({
  selector: 'ds-cloud-picker',
  imports: [TranslatePipe, Button, DialogBody, DialogFooter, CloudMark],
  template: `
    <div dsDialogBody class="space-y-2">
      @for (cloud of clouds(); track cloud) {
        <button
          type="button"
          class="flex w-full items-center gap-3 rounded-lg border p-3 text-left transition hover:border-zinc-400 hover:bg-muted"
          (click)="pick.emit(cloud)"
        >
          <img [dsCloudMark]="cloud" alt="" class="h-8 w-8 shrink-0 object-contain" />
          <span class="space-y-0.5">
            <span class="block text-sm font-medium">{{ labels[cloud] }}</span>
            <span class="block text-xs text-muted-foreground">{{ 'agents:create.clouds.' + cloud | translate }}</span>
          </span>
        </button>
      }
    </div>
    <div dsDialogFooter>
      <button dsButton variant="outline" type="button" (click)="cancelled.emit()">{{ 'common:cancel' | translate }}</button>
    </div>
  `,
  host: { class: 'contents' },
})
export class CloudPicker {
  readonly clouds = input.required<CloudName[]>();
  readonly pick = output<CloudName>();
  readonly cancelled = output();

  protected readonly labels = CLOUD_LABEL;
}
