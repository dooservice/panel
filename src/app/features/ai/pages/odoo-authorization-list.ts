import { Component, computed, inject } from '@angular/core';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { AgentGrants } from '../data/agent-grants';

/** The environments where the person's AI reads Odoo as their own Odoo user; hidden while there are none. */
@Component({
  selector: 'ds-odoo-authorization-list',
  imports: [TranslatePipe, Button],
  template: `
    @if (authorizations().length > 0) {
      <p class="border-t border-border px-6 pt-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {{ 'ai:connections.odoo.title' | translate }}
      </p>
      <ul class="divide-y divide-border">
        @for (authorization of authorizations(); track authorization.id) {
          <li class="flex items-center gap-3 px-6 py-3">
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium">{{ authorization.environment_name }} · {{ authorization.odoo_name }}</p>
              <p class="text-xs text-muted-foreground">
                {{ authorization.odoo_login }} · {{ 'ai:connections.odoo.until' | translate: { date: dates.day(authorization.expires_at) } }}
              </p>
            </div>
            <button
              dsButton
              variant="ghost"
              type="button"
              [loading]="removing() === authorization.id"
              (click)="remove.mutate(authorization.id)"
            >
              {{ 'ai:connections.odoo.remove' | translate }}
            </button>
          </li>
        }
      </ul>
    }
  `,
})
export class OdooAuthorizationList {
  private readonly grants = inject(AgentGrants);
  private readonly list = this.grants.odooAuthorizations();

  protected readonly dates = inject(DateFormats);
  protected readonly remove = this.grants.removeOdooAuthorization();
  protected readonly removing = computed(() => (this.remove.isPending() ? this.remove.variables() : null));
  protected readonly authorizations = computed(() => this.list.data() ?? []);
}
