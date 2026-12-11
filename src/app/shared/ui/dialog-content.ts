import { Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerX } from '@ng-icons/tabler-icons';
import { BrnDialogClose, BrnDialogRef } from '@spartan-ng/brain/dialog';
import { TranslatePipe } from '@core/i18n/translate-pipe';

@Component({
  selector: 'ds-dialog-content',
  imports: [NgIcon, BrnDialogClose, TranslatePipe],
  viewProviders: [provideIcons({ tablerX })],
  template: `
    <ng-content />
    <button
      type="button"
      brnDialogClose
      class="absolute right-4 top-6 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
    >
      <ng-icon name="tablerX" size="1rem" />
      <span class="sr-only">{{ 'common:close' | translate }}</span>
    </button>
  `,
  host: {
    class: 'relative flex flex-col w-screen max-w-md border bg-background py-4 shadow-lg duration-200 '
      + 'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 '
      + 'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg',
    '[attr.data-state]': 'dialogRef.state()',
  },
})
export class DialogContent {
  protected readonly dialogRef = inject(BrnDialogRef);
}
