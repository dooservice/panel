import { Component, computed, inject, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCirclePlus } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ActiveOrganization } from '@core/session/active-organization';
import { Button } from '@shared/ui/button';
import type { CloudCredential, CloudName } from '../domain/cloud.model';
import { CLOUD_LABEL } from '../domain/constants';
import { CloudMark } from '../ui/cloud-mark';
import { CloudInventory } from './cloud-inventory';
import { CloudKeyForm } from './cloud-key-form';

@Component({
  selector: 'ds-cloud-panel',
  imports: [NgIcon, TranslatePipe, Button, CloudMark, CloudInventory, CloudKeyForm],
  viewProviders: [provideIcons({ lucideCirclePlus })],
  template: `
    <div class="card">
      <div class="card-content space-y-4 p-5">
        <div class="flex flex-wrap items-center gap-3">
          <img [dsCloudMark]="cloud()" alt="" class="h-9 w-9 shrink-0" />
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold">{{ label() }}</p>
            <p class="text-xs text-muted-foreground">
              @if (credential(); as connected) {
                {{ 'agents:clouds.connected' | translate: { hint: connected.token_hint } }}
              } @else {
                {{ 'agents:create.clouds.' + cloud() | translate }}
              }
            </p>
          </div>
          @if (credential() && allowed()) {
            <button dsButton type="button" (click)="create.emit()">
              <ng-icon name="lucideCirclePlus" size="1rem" />
              {{ 'agents:clouds.create' | translate }}
            </button>
          }
        </div>

        @if (credential()) {
          <ds-cloud-inventory [cloud]="cloud()" [allowed]="allowed()" />
        } @else if (allowed()) {
          <ds-cloud-key-form [cloud]="cloud()" />
        } @else {
          <p class="text-sm text-muted-foreground">{{ 'agents:enrol.needAdmin' | translate }}</p>
        }
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class CloudPanel {
  private readonly organization = inject(ActiveOrganization);

  readonly cloud = input.required<CloudName>();
  readonly credential = input.required<CloudCredential | null>();
  readonly create = output();

  protected readonly label = computed(() => CLOUD_LABEL[this.cloud()]);
  protected readonly allowed = this.organization.canManage;
}
