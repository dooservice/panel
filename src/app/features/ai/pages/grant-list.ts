import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { AgentGrants } from '../data/agent-grants';
import type { Grant, GrantRowView } from '../domain/ai.model';
import { GrantRow } from '../ui/grant-row';

/** With `owners`, each name is followed by whose account it is on. */
@Component({
  selector: 'ds-grant-list',
  imports: [TranslatePipe, GrantRow],
  template: `
    @if (rows().length === 0) {
      <p class="px-6 py-4 text-sm text-muted-foreground">{{ 'ai:connections.none' | translate }}</p>
    } @else {
      <ul class="divide-y divide-border">
        @for (row of rows(); track row.grant.id) {
          <li
            dsGrantRow
            [grant]="row.grant"
            [label]="row.label"
            [revoking]="revoking() === row.grant.id"
            (revoke)="revoke.mutate(row.grant.id)"
          ></li>
        }
      </ul>
    }
  `,
})
export class GrantList {
  readonly grants = input.required<Grant[]>();
  readonly owners = input<ReadonlyMap<string, string> | null>(null);

  protected readonly revoke = inject(AgentGrants).revoke();
  protected readonly revoking = computed(() => this.revoke.isPending() ? this.revoke.variables() : null);
  protected readonly rows = computed<GrantRowView[]>(() => {
    const owners = this.owners();
    return this.grants().map(grant => ({
      grant,
      label: owners ? `${grant.client_name} · ${owners.get(grant.user_id) ?? ''}` : grant.client_name,
    }));
  });
}
