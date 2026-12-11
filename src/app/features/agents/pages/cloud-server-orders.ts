import { Component, computed, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideTrash2 } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { Spinner } from '@shared/ui/spinner';
import { CloudServers } from '../data/cloud-servers';
import { CLOUD_LABEL } from '../domain/constants';

@Component({
  selector: 'ds-cloud-server-orders',
  imports: [NgIcon, TranslatePipe, Button, Spinner],
  viewProviders: [provideIcons({ lucideCircleAlert, lucideTrash2 })],
  template: `
    @if (pending().length > 0) {
      <div class="card">
        <div class="card-content space-y-3 p-4">
          <div>
            <p class="text-sm font-semibold">{{ 'agents:orders.title' | translate }}</p>
            <p class="text-xs text-muted-foreground">{{ 'agents:orders.discardHint' | translate }}</p>
          </div>
          @for (server of pending(); track server.id) {
            <div class="flex items-center gap-3 rounded-lg border p-3">
              @if (server.state === 'failed') {
                <ng-icon name="lucideCircleAlert" size="1rem" class="shrink-0 text-red-600" />
              } @else {
                <svg dsSpinner class="h-4 w-4 shrink-0 text-muted-foreground" />
              }

              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium">{{ server.name }}</p>
                <p class="truncate text-xs text-muted-foreground">
                  {{ labels[server.cloud] }} · {{ server.region }} · {{ server.ip || ('agents:orders.' + server.state | translate) }}
                </p>
                @if (server.detail) {
                  <p class="mt-0.5 text-xs text-red-600">{{ server.detail }}</p>
                }
              </div>

              <button dsButton variant="ghost" type="button" (click)="discarding.mutate(server.id)">
                <ng-icon name="lucideTrash2" size="1rem" />
                {{ 'agents:orders.discard' | translate }}
              </button>
            </div>
          }
        </div>
      </div>
    }
  `,
  host: { class: 'contents' },
})
export class CloudServerOrders {
  private readonly cloudServers = inject(CloudServers);

  private readonly servers = this.cloudServers.list();
  protected readonly discarding = this.cloudServers.discard();
  protected readonly labels = CLOUD_LABEL;
  protected readonly pending = computed(() => (this.servers.data() ?? []).filter(server => server.state !== 'ready'));
}
