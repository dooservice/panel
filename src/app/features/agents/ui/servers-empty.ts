import { Component, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCirclePlus, lucideServer } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { EmptyState } from '@shared/ui/empty-state';

@Component({
  selector: 'ds-servers-empty',
  imports: [NgIcon, TranslatePipe, Button, EmptyState],
  viewProviders: [provideIcons({ lucideCirclePlus, lucideServer })],
  template: `
    <ds-empty-state icon="lucideServer" [title]="'agents:empty.title' | translate" [hint]="'agents:empty.description' | translate">
      <button dsButton type="button" class="mt-1" (click)="add.emit()">
        <ng-icon name="lucideCirclePlus" size="1rem" />
        {{ 'agents:addServer' | translate }}
      </button>
    </ds-empty-state>
  `,
})
export class ServersEmpty {
  readonly add = output();
}
