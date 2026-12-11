import { Component, booleanAttribute, computed, inject, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Badge } from '@shared/ui/badge';
import { Button } from '@shared/ui/button';
import type { MfaStatus } from '../domain/auth.model';

@Component({
  selector: 'ds-two-factor-card',
  imports: [TranslatePipe, Badge, Button],
  template: `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title flex items-center gap-2">
          {{ 'settings:security.title' | translate }}
          @if (status()?.enabled) {
            <ds-badge variant="success">{{ 'settings:security.on' | translate }}</ds-badge>
          }
        </h3>
      </div>
      <div class="card-content space-y-4">
        <p class="text-sm text-muted-foreground">{{ 'settings:security.description' | translate }}</p>
        @if (codesLeft()) {
          <p class="text-sm">{{ codesLeft() }}</p>
        }
        <div class="flex flex-wrap gap-2">
          <button dsButton type="button" variant="outline" [loading]="renewing()" (click)="renew.emit()">
            {{ 'settings:security.newCodes' | translate }}
          </button>
          <button dsButton type="button" variant="outline" (click)="changeApp.emit()">
            {{ 'settings:security.changeApp' | translate }}
          </button>
        </div>
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class TwoFactorCard {
  private readonly translations = inject(Translations);

  readonly status = input<MfaStatus>();
  readonly renewing = input(false, { transform: booleanAttribute });
  readonly renew = output();
  readonly changeApp = output();

  protected readonly codesLeft = computed(() => {
    const status = this.status();
    return status ? this.translations.translate('settings:security.codesLeft', { count: status.recovery_codes_left }) : '';
  });
}
