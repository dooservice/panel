import { Component, computed, inject } from '@angular/core';
import { Translations } from '@core/i18n/translations';
import { DashboardLayout } from '@features/shell';
import { CreateProjectWizard } from './create-project-wizard';

@Component({
  selector: 'ds-project-create',
  imports: [DashboardLayout, CreateProjectWizard],
  template: `
    <ds-dashboard-layout [breadcrumbs]="breadcrumbs()">
      <ds-create-project-wizard />
    </ds-dashboard-layout>
  `,
})
export class ProjectCreate {
  private readonly translations = inject(Translations);

  protected readonly breadcrumbs = computed(() => [
    { label: this.translations.translate('projects:projects'), href: '/projects' },
    { label: this.translations.translate('projects:create') },
  ]);
}
