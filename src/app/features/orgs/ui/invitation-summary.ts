import { Component, computed, input } from '@angular/core';
import { RichText } from '@shared/ui/rich-text';
import { RoleBadge } from '@shared/ui/role-badge';
import type { InvitationPreview } from '../domain/invitation.model';

@Component({
  selector: 'ds-invitation-summary',
  imports: [RichText, RoleBadge],
  template: `
    <p class="text-sm text-foreground" dsRichText="orgs:invitation.summary" [values]="names()"></p>
    <div class="flex items-center justify-center gap-2 text-xs text-muted-foreground">
      <ds-role-badge [role]="invitation().role" />
      <span class="truncate">{{ invitation().email }}</span>
    </div>
  `,
  host: { class: 'block space-y-2 text-center' },
})
export class InvitationSummary {
  readonly invitation = input.required<InvitationPreview>();

  protected readonly names = computed(() => ({ inviter: this.invitation().inviter_name, org: this.invitation().org_name }));
}
