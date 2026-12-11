import { Component, inject } from '@angular/core';
import { BrnSonnerToaster } from '@spartan-ng/brain/sonner';
import { Theme } from '@core/theme/theme';

@Component({
  selector: 'ds-toaster',
  imports: [BrnSonnerToaster],
  template: `
    <brn-sonner-toaster
      [theme]="theme.choice()"
      position="top-center"
      [duration]="5000"
      richColors
      closeButton
      [style]="{ 'font-family': 'inherit' }"
    />
  `,
})
export class Toaster {
  protected readonly theme = inject(Theme);
}
