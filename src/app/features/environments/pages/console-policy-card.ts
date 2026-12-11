import { Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ActiveOrganization } from '@core/session/active-organization';
import { Consoles } from '../data/consoles';

@Component({
  selector: 'ds-console-policy-card',
  imports: [TranslatePipe],
  template: `
    @if (shown() && policy.data(); as current) {
      <div class="card">
        <div class="card-content space-y-4 p-5">
          <div>
            <p class="text-sm font-semibold">{{ 'environments:productionConsole.policyTitle' | translate }}</p>
            <p class="text-xs text-muted-foreground">{{ 'environments:productionConsole.policyHint' | translate }}</p>
          </div>
          <label
            class="flex cursor-pointer items-start gap-3 text-sm aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
            [attr.aria-disabled]="locked()"
          >
            <input
              #allowAi
              type="checkbox"
              class="mt-0.5 accent-brand-teal"
              [checked]="current.production_ai"
              [disabled]="locked()"
              (change)="setPolicy.mutate({ production_ai: allowAi.checked })"
            />
            <span>
              <span class="font-medium">{{ 'environments:productionConsole.allowAi' | translate }}</span>
              <span class="block text-xs text-muted-foreground">{{ 'environments:productionConsole.allowAiHint' | translate }}</span>
            </span>
          </label>
          @if (!owner()) {
            <p class="text-xs text-muted-foreground">{{ 'environments:productionConsole.ownersOnly' | translate }}</p>
          }
        </div>
      </div>
    }
  `,
})
export class ConsolePolicyCard {
  private readonly organization = inject(ActiveOrganization);
  private readonly consoles = inject(Consoles);

  protected readonly policy = this.consoles.policy();
  protected readonly setPolicy = this.consoles.setPolicy();
  protected readonly owner = computed(() => this.organization.current()?.role === 'owner');
  protected readonly shown = this.organization.canManage;
  protected readonly locked = computed(() => !this.owner() || this.setPolicy.isPending());
}
