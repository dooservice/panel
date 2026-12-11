import { Component, computed, inject, signal } from '@angular/core';
import { Translations } from '@core/i18n/translations';
import { ActiveOrganization } from '@core/session/active-organization';
import { DashboardLayout } from '@features/shell';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { Clouds } from '../data/clouds';
import type { CloudName } from '../domain/cloud.model';
import { CloudPanel } from './cloud-panel';
import { CreateServerDialog } from './create-server-dialog';

@Component({
  selector: 'ds-clouds-page',
  imports: [DashboardLayout, ContentSkeleton, CloudPanel, CreateServerDialog],
  template: `
    <ds-dashboard-layout [title]="title()" [description]="description()" [breadcrumbs]="breadcrumbs()">
      @if (overview.isPending()) {
        <ds-content-skeleton />
      } @else {
        <div class="space-y-4">
          @for (panel of panels(); track panel.cloud) {
            <ds-cloud-panel [cloud]="panel.cloud" [credential]="panel.credential" (create)="creating.set(panel.cloud)" />
          }
        </div>
      }

      <ds-create-server-dialog [open]="creating() !== null" [cloud]="creating()" (openChange)="closed($event)" />
    </ds-dashboard-layout>
  `,
})
export class CloudsPage {
  private readonly translations = inject(Translations);
  private readonly organization = inject(ActiveOrganization);

  protected readonly overview = inject(Clouds).overview();
  protected readonly creating = signal<CloudName | null>(null);

  protected readonly title = computed(() => this.translations.translate('agents:clouds.title'));
  protected readonly description = computed(() => this.translations.translate('agents:clouds.subtitle'));
  protected readonly breadcrumbs = computed(() => {
    const org = this.organization.current();
    return [...(org ? [{ label: org.name }] : []), { label: this.title() }];
  });
  protected readonly panels = computed(() => {
    const overview = this.overview.data();
    return (overview?.clouds ?? []).map(cloud => ({
      cloud,
      credential: overview?.credentials.find(entry => entry.cloud === cloud) ?? null,
    }));
  });

  protected closed(open: boolean): void {
    if (!open) {
      this.creating.set(null);
    }
  }
}
