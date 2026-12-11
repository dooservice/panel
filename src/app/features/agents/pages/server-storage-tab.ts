import { Component, computed, inject, input, signal } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizes } from '@core/i18n/byte-sizes';
import { ServerStorage } from '@features/resources';
import { Button } from '@shared/ui/button';
import type { Agent } from '../domain/agent.model';
import { ServerSection } from '../ui/server-section';
import { CleaningSection } from './cleaning-section';
import { FreeSpaceDialog } from './free-space-dialog';

@Component({
  selector: 'ds-server-storage-tab',
  imports: [TranslatePipe, ServerStorage, Button, ServerSection, CleaningSection, FreeSpaceDialog],
  template: `
    <ds-server-storage [agentPk]="agent().id" [usedGb]="agent().disk_used_gb" [totalGb]="agent().disk_total_gb" />
    <ds-cleaning-section [agent]="agent()" [canManage]="canManage()" />
    @if (agent().gitd_installed) {
      <ds-server-section>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="font-semibold">{{ 'agents:server.gitdCache' | translate }}</h3>
            <p class="text-sm text-muted-foreground">{{ 'agents:server.gitdCacheHint' | translate }}</p>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-2xl font-semibold tabular-nums">{{ poolsSize() }}</span>
            @if (canManage() && agent().online) {
              <button dsButton variant="outline" (click)="freeing.set(true)">{{ 'agents:gitd.freeSpace' | translate }}</button>
            }
          </div>
        </div>
        <p class="text-xs text-muted-foreground">
          @if (agent().gitd_version) {
            {{ 'agents:server.gitdVersion' | translate: { version: agent().gitd_version } }}
          } @else {
            {{ 'agents:gitd.silent' | translate }}
          }
        </p>
        <ds-free-space-dialog [agentPk]="agent().id" [(open)]="freeing" />
      </ds-server-section>
    }
  `,
  host: { class: 'grid gap-4' },
})
export class ServerStorageTab {
  private readonly sizes = inject(ByteSizes);

  readonly agent = input.required<Agent>();
  readonly canManage = input.required<boolean>();

  protected readonly freeing = signal(false);
  protected readonly poolsSize = computed(() => this.sizes.bytes(this.agent().gitd_pools_bytes));
}
