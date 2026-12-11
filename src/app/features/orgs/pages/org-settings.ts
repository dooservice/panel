import { Component, computed, inject } from '@angular/core';
import { ORG_SETTINGS_CARDS } from '@app/extensions';
import { FailureTexts } from '@core/http/failure-texts';
import { Translations } from '@core/i18n/translations';
import { ActiveOrganization } from '@core/session/active-organization';
import { OrgAgentsCard } from '@features/ai';
import { ConsolePolicyCard } from '@features/environments';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { LazyOutlet } from '@shared/ui/lazy-outlet';
import { Organizations } from '../data/organizations';
import { DeleteOrgCard } from '../ui/delete-org-card';
import { OrgLayout } from './org-layout';
import { RenameOrgCard } from './rename-org-card';

/** Only an owner may delete the organization. */
@Component({
  selector: 'ds-org-settings',
  imports: [ContentSkeleton, DeleteOrgCard, RenameOrgCard, OrgLayout, ConsolePolicyCard, LazyOutlet, OrgAgentsCard],
  template: `
    <ds-org-layout tab="general">
      @if (organization.current(); as org) {
        <div class="max-w-2xl space-y-4">
          <ds-rename-org-card />
          <div class="flex flex-col gap-4">
            @defer {
              <ds-console-policy-card />
              @for (card of cards; track $index) {
                <ds-lazy-outlet [load]="card" />
              }
              <ds-org-agents-card />
            } @placeholder {
              <ds-content-skeleton [rows]="2" />
            }
          </div>
          @if (org.role === 'owner' && !org.personal) {
            <ds-delete-org-card [name]="org.name" [deleting]="remove.isPending()" [failure]="deleteFailure()" (confirmed)="remove.mutate(org.id)" />
          }
        </div>
      }
    </ds-org-layout>
  `,
})
export class OrgSettings {
  private readonly failures = inject(FailureTexts);
  private readonly translations = inject(Translations);
  protected readonly organization = inject(ActiveOrganization);
  protected readonly cards = ORG_SETTINGS_CARDS;

  protected readonly remove = inject(Organizations).remove();
  protected readonly deleteFailure = computed(() => {
    const error = this.remove.error();
    return error ? this.failures.messageOf(error, this.translations.translate('orgs:settings.deleteFailed')) : '';
  });
}
