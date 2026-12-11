import { Component, booleanAttribute, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCopy } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';

@Component({
  selector: 'ds-production-copy-notice',
  imports: [NgIcon, TranslatePipe, Button],
  viewProviders: [provideIcons({ lucideCopy })],
  template: `
    <p class="max-w-md text-sm text-muted-foreground">{{ 'environments:productionConsole.notAllowed' | translate }}</p>
    @if (canCopy()) {
      <button dsButton type="button" [loading]="copying()" (click)="copyRequested.emit()">
        <ng-icon name="lucideCopy" size="0.875rem" />
        {{ 'environments:productionConsole.copy' | translate }}
      </button>
    }
  `,
  host: { class: 'flex flex-col items-center gap-4 rounded-md border border-dashed border-border py-14 text-center' },
})
export class ProductionCopyNotice {
  readonly canCopy = input(false, { transform: booleanAttribute });
  readonly copying = input(false, { transform: booleanAttribute });
  readonly copyRequested = output();
}
