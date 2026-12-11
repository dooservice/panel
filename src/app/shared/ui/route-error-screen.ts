import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTriangleAlert } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from './button';

@Component({
  selector: 'ds-route-error-screen',
  imports: [NgIcon, TranslatePipe, Button],
  viewProviders: [provideIcons({ lucideTriangleAlert })],
  template: `
    <ng-icon name="lucideTriangleAlert" size="1.5rem" class="text-red-600" />
    <p class="text-sm text-muted-foreground">{{ 'errors:internal_error' | translate }}</p>
    <button dsButton type="button" (click)="reload()">{{ 'common:retry' | translate }}</button>
  `,
  host: { role: 'alert', class: 'mx-auto flex w-full max-w-md flex-col items-center gap-3 px-6 py-16 text-center' },
})
export class RouteErrorScreen {
  private readonly document = inject(DOCUMENT);

  protected reload(): void {
    this.document.location.reload();
  }
}
