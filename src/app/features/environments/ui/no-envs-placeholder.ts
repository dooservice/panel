import { Component } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';

@Component({
  selector: 'ds-no-envs-placeholder',
  imports: [TranslatePipe],
  template: `
    <p class="text-sm text-muted-foreground font-medium">{{ 'environments:noEnvs.title' | translate }}</p>
    <p class="text-xs text-muted-foreground max-w-xs">{{ 'environments:noEnvs.description' | translate }}</p>
  `,
  host: { class: 'flex flex-col items-center justify-center py-16 gap-4 text-center border border-dashed border-border rounded-sm' },
})
export class NoEnvsPlaceholder {}
