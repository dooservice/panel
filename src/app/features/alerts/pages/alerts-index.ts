import { Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ActiveOrganization } from '@core/session/active-organization';
import { DashboardLayout } from '@features/shell';
import { AlertList } from './alert-list';

@Component({
  selector: 'ds-alerts-index',
  imports: [TranslatePipe, DashboardLayout, AlertList],
  template: `
    <ds-dashboard-layout [title]="'alerts:title' | translate" [breadcrumbs]="breadcrumbs()">
      <div data-tour="alerts">
        <ds-alert-list />
      </div>
    </ds-dashboard-layout>
  `,
})
export class AlertsIndex {
  private readonly organization = inject(ActiveOrganization);
  private readonly translations = inject(Translations);

  protected readonly breadcrumbs = computed(() => {
    const org = this.organization.current();
    const title = { label: this.translations.translate('alerts:title') };
    return org ? [{ label: org.name }, title] : [title];
  });
}
