import { Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ActiveOrganization } from '@core/session/active-organization';
import { OrgMembers } from '@features/orgs';
import { AgentGrants } from '../data/agent-grants';
import { GrantList } from './grant-list';

/** For owners and admins. */
@Component({
  selector: 'ds-org-agents-card',
  imports: [TranslatePipe, GrantList],
  template: `
    @if (access.data(); as mcp) {
      <div class="card">
        <div class="card-content space-y-4 p-5">
          <div>
            <p class="text-sm font-semibold">{{ 'ai:org.title' | translate }}</p>
            <p class="text-xs text-muted-foreground">{{ 'ai:org.hint' | translate }}</p>
          </div>
          <label class="flex cursor-pointer items-start gap-3 text-sm aria-disabled:opacity-60" [attr.aria-disabled]="setAccess.isPending()">
            <input
              #allow
              type="checkbox"
              class="mt-0.5 accent-brand-teal"
              [checked]="mcp.enabled"
              [disabled]="setAccess.isPending()"
              (change)="saveAccess(allow)"
            />
            <span>
              <span class="font-medium">{{ 'ai:org.allow' | translate }}</span>
              <span class="block text-xs text-muted-foreground">{{ 'ai:org.allowHint' | translate }}</span>
            </span>
          </label>
          @if (mcp.grants.length > 0) {
            <div class="-mx-5 max-h-64 overflow-y-auto border-t border-border">
              <ds-grant-list [grants]="mcp.grants" [owners]="owners()" />
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class OrgAgentsCard {
  private readonly organization = inject(ActiveOrganization);
  private readonly grants = inject(AgentGrants);

  private readonly admin = this.organization.canManage;
  private readonly members = inject(OrgMembers).list(this.admin);

  protected readonly access = this.grants.organizationAccess(this.admin);
  protected readonly setAccess = this.grants.setOrganizationAccess();
  protected readonly owners = computed(
    () => new Map((this.members.data() ?? []).map(member => [member.user_id, member.email])),
  );

  /** Saves the box's new state, and puts it back if saving fails. */
  protected saveAccess(box: HTMLInputElement): void {
    this.setAccess.mutate(box.checked, { onError: () => (box.checked = !box.checked) });
  }
}
