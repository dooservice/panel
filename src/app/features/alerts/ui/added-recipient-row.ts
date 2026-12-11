import { Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTrash2 } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Badge } from '@shared/ui/badge';
import { Button } from '@shared/ui/button';
import type { AlertLevel, AlertRecipient } from '../domain/alert.model';
import { LevelSelect } from './level-select';

@Component({
  selector: 'ds-added-recipient-row',
  imports: [NgIcon, TranslatePipe, Badge, Button, LevelSelect],
  viewProviders: [provideIcons({ lucideTrash2 })],
  template: `
    <div class="flex min-w-0 items-center gap-2">
      <span class="truncate text-sm">{{ recipient().email }}</span>
      @if (!recipient().confirmed) {
        <ds-badge variant="warning">{{ 'alerts:audience.pending' | translate }}</ds-badge>
      }
    </div>
    <div class="flex items-center gap-2">
      <ds-level-select [value]="recipient().level" (changed)="levelChange.emit($event)" />
      <button dsButton variant="ghost" type="button" [attr.aria-label]="'alerts:audience.remove' | translate" (click)="removed.emit()">
        <ng-icon name="lucideTrash2" size="1rem" />
      </button>
    </div>
  `,
  host: { class: 'flex items-center justify-between gap-4 px-6 py-3' },
})
export class AddedRecipientRow {
  readonly recipient = input.required<AlertRecipient>();
  readonly levelChange = output<AlertLevel>();
  readonly removed = output();
}
