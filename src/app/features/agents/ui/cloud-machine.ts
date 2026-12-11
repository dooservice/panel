import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { CloudServer } from '../domain/cloud.model';

@Component({
  selector: 'ds-cloud-machine',
  imports: [TranslatePipe],
  template: `
    <span
      class="h-2 w-2 shrink-0 rounded-full"
      [class]="server().running ? 'bg-emerald-500' : 'bg-zinc-400'"
      [title]="(server().running ? 'agents:online' : 'agents:offline') | translate"
    ></span>
    <div class="min-w-0 flex-1">
      <p class="truncate text-sm font-medium">
        {{ server().name }}@if (server().enrolled) {
          <span class="ml-2 rounded bg-brand-teal-light px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-brand-teal">
            {{ 'agents:clouds.here' | translate }}
          </span>
        }
      </p>
      <p class="truncate text-xs text-muted-foreground">{{ details() }}</p>
    </div>
    @if (server().monthly_price > 0) {
      <p class="shrink-0 text-sm tabular-nums">
        {{ 'agents:clouds.monthly' | translate: { price: server().monthly_price, currency: server().currency } }}
      </p>
    }
  `,
  host: { class: 'flex flex-wrap items-center gap-3 px-3 py-2.5' },
})
export class CloudMachine {
  readonly server = input.required<CloudServer>();

  protected readonly details = computed(() => {
    const { size, region, ip } = this.server();
    return [size, region, ip].filter(Boolean).join(' · ');
  });
}
