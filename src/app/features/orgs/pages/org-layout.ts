import { Component, computed, inject, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideBuilding2, lucideHistory, lucideUsers } from '@ng-icons/lucide';
import { Translations } from '@core/i18n/translations';
import { ActiveOrganization } from '@core/session/active-organization';
import { DashboardLayout } from '@features/shell';
import { TabNav, type TabItem } from '@shared/ui/tab-nav';
import { OrgTabs } from '../domain/org-tabs';
import type { OrgTab } from '../domain/orgs.model';

@Component({
  selector: 'ds-org-layout',
  imports: [DashboardLayout, TabNav],
  viewProviders: [provideIcons({ lucideBuilding2, lucideHistory, lucideUsers })],
  template: `
    @if (organization.current(); as org) {
      <ds-dashboard-layout [title]="org.name" [description]="description()" [breadcrumbs]="[{ label: org.name }, { label: label(tab()) }]">
        <div class="space-y-6">
          <nav dsTabNav [items]="tabs()"></nav>
          <ng-content />
        </div>
      </ds-dashboard-layout>
    }
  `,
  host: { class: 'contents' },
})
export class OrgLayout {
  private readonly translations = inject(Translations);
  protected readonly organization = inject(ActiveOrganization);

  readonly tab = input.required<OrgTab>();
  readonly description = input('');

  protected readonly tabs = computed<TabItem[]>(() => {
    const org = this.organization.current();
    return org ? OrgTabs.of(org).map(({ id, path, icon }) => ({
      id, icon, to: path, label: this.label(id), active: id === this.tab(),
    })) : [];
  });

  protected label(tab: OrgTab): string {
    return this.translations.translate(`orgs:layout.tabs.${tab}`);
  }
}
