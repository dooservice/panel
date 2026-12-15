import { Component, booleanAttribute, computed, inject, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideRefreshCw, lucideShieldCheck } from '@ng-icons/lucide';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Badge } from '@shared/ui/badge';
import { Button } from '@shared/ui/button';
import type { ServerCertificate } from '../domain/agent.model';

@Component({
  selector: 'ds-certificate-card',
  imports: [NgIcon, TranslatePipe, Badge, Button],
  viewProviders: [provideIcons({ lucideRefreshCw, lucideShieldCheck })],
  template: `
    <div class="card">
      <div class="card-header">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h3 class="card-title flex items-center gap-2">
            <ng-icon name="lucideShieldCheck" size="1rem" class="text-muted-foreground" />
            {{ 'agents:certificate.title' | translate }}
          </h3>
          <button dsButton variant="outline" [loading]="issuing()" (click)="issue.emit()">
            <ng-icon name="lucideRefreshCw" size="1rem" />
            {{ 'agents:certificate.issue' | translate }}
          </button>
        </div>
      </div>
      <div class="card-content space-y-2 text-sm">
        @if (certificate()?.expires_at; as expiresAt) {
          <p class="flex flex-wrap items-center gap-2">
            <ds-badge variant="success">{{ 'agents:certificate.valid' | translate }}</ds-badge>
            <span class="text-muted-foreground">{{ 'agents:certificate.until' | translate: { date: dates.day(expiresAt) } }}</span>
          </p>
          <p class="text-xs text-muted-foreground">{{ 'agents:certificate.covers' | translate: { domains: covered() } }}</p>
        } @else {
          <p class="text-sm text-muted-foreground">{{ 'agents:certificate.none' | translate }}</p>
        }
        <p class="text-xs text-muted-foreground">{{ 'agents:certificate.explanation' | translate }}</p>
      </div>
    </div>
  `,
})
export class CertificateCard {
  protected readonly dates = inject(DateFormats);

  readonly certificate = input<ServerCertificate>();
  readonly issuing = input(false, { transform: booleanAttribute });
  readonly issue = output();

  protected readonly covered = computed(() => this.certificate()?.covered.join(', ') || '—');
}
