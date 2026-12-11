import { Component } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';

/** The pulsing logo shown while the panel loads; its look is `.app-loading` in styles.css, shared with index.html. */
@Component({
  selector: 'ds-app-loading-screen',
  imports: [TranslatePipe],
  template: `
    <div class="app-loading" role="status" [attr.aria-label]="'common:loading' | translate">
      <img src="/logo.svg" width="56" height="56" alt="" />
    </div>
  `,
})
export class AppLoadingScreen {}
