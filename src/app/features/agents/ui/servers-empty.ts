import { Component, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCirclePlus, lucideServer } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';

@Component({
  selector: 'ds-servers-empty',
  imports: [NgIcon, TranslatePipe, Button],
  viewProviders: [provideIcons({ lucideCirclePlus, lucideServer })],
  template: `
    <div class="card">
      <div class="card-content flex flex-col items-center gap-3 px-6 py-14 text-center">
        <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
          <ng-icon name="lucideServer" size="1.5rem" class="text-muted-foreground" />
        </div>
        <div class="space-y-1">
          <p class="text-sm font-semibold">{{ 'agents:empty.title' | translate }}</p>
          <p class="mx-auto max-w-sm text-xs text-muted-foreground">{{ 'agents:empty.description' | translate }}</p>
        </div>
        <button dsButton type="button" class="mt-1" (click)="add.emit()">
          <ng-icon name="lucideCirclePlus" size="1rem" />
          {{ 'agents:addServer' | translate }}
        </button>
      </div>
    </div>
  `,
})
export class ServersEmpty {
  readonly add = output();
}
