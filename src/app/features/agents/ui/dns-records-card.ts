import { Component, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCopy } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';

@Component({
  selector: 'ds-dns-records-card',
  imports: [NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideCopy })],
  template: `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">{{ 'agents:records.title' | translate }}</h3>
      </div>
      <div class="card-content space-y-2">
        <p class="text-sm text-muted-foreground">{{ 'agents:records.weCreate' | translate }}</p>
        @if (domains().length === 0) {
          <p class="text-sm text-muted-foreground">{{ 'agents:records.none' | translate }}</p>
        } @else {
          <ul class="divide-y divide-border rounded-md border border-border">
            @for (fqdn of domains(); track fqdn) {
              <li class="flex items-center justify-between gap-3 px-3 py-2 text-[13px]">
                <code class="font-mono text-xs">A · {{ fqdn }} → {{ serverIp() }}</code>
                <button type="button" class="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground" (click)="copy(fqdn)">
                  <ng-icon name="lucideCopy" size="0.875rem" />
                  {{ 'agents:records.copy' | translate }}
                </button>
              </li>
            }
          </ul>
        }
      </div>
    </div>
  `,
})
export class DnsRecordsCard {
  private readonly translations = inject(Translations);

  readonly domains = input.required<string[]>();
  readonly serverIp = input.required<string>();

  protected copy(fqdn: string): void {
    void navigator.clipboard.writeText(`${fqdn}. IN A ${this.serverIp()}`);
    toast(this.translations.translate('agents:records.copied'));
  }
}
