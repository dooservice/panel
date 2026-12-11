import { Component, computed, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideUnplug } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { Clouds } from '../data/clouds';
import type { CloudName } from '../domain/cloud.model';
import { CloudMachine } from '../ui/cloud-machine';

@Component({
  selector: 'ds-cloud-inventory',
  imports: [NgIcon, TranslatePipe, Button, ContentSkeleton, CloudMachine],
  viewProviders: [provideIcons({ lucideUnplug })],
  template: `
    @if (inventory.isPending()) {
      <ds-content-skeleton />
    } @else {
      <div class="space-y-3">
        @if (inventory.isError()) {
          <p class="text-sm text-red-600">{{ 'agents:clouds.unreachable' | translate }}</p>
        } @else if (servers().length === 0) {
          <p class="text-sm text-muted-foreground">{{ 'agents:clouds.empty' | translate }}</p>
        } @else {
          <div class="divide-y rounded-lg border">
            @for (server of servers(); track server.provider_id) {
              <ds-cloud-machine [server]="server" />
            }
          </div>
          <p class="text-right text-xs text-muted-foreground">{{ 'agents:clouds.total' | translate: total() }}</p>
        }

        @if (allowed()) {
          <div class="flex justify-end">
            <button dsButton variant="destructive" type="button" [loading]="forgetting.isPending()" (click)="forgetting.mutate(cloud())">
              <ng-icon name="lucideUnplug" size="1rem" />
              {{ 'agents:clouds.forget' | translate }}
            </button>
          </div>
        }
      </div>
    }
  `,
})
export class CloudInventory {
  private readonly clouds = inject(Clouds);

  readonly cloud = input.required<CloudName>();
  readonly allowed = input.required<boolean>();

  protected readonly inventory = this.clouds.inventory(this.cloud);
  protected readonly forgetting = this.clouds.forgetCredential();
  protected readonly servers = computed(() => this.inventory.data() ?? []);
  protected readonly total = computed(() => {
    const servers = this.servers();
    return {
      count: servers.length,
      price: servers.reduce((sum, server) => sum + server.monthly_price, 0).toFixed(2),
      currency: servers.find(server => server.currency)?.currency ?? '',
    };
  });
}
