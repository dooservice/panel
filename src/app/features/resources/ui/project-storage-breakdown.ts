import { Component, booleanAttribute, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizePipe } from '@core/i18n/byte-size-pipe';
import type { StorageProject } from '../domain/resources.model';
import { ProjectStorageRows } from './project-storage-rows';

@Component({
  selector: 'ds-project-storage-breakdown',
  imports: [TranslatePipe, ByteSizePipe, ProjectStorageRows],
  template: `
    <table class="w-full min-w-[560px] text-sm">
      <thead>
        <tr class="border-b border-border text-left text-xs text-muted-foreground">
          <th class="pb-2 font-medium">{{ 'resources:table.project' | translate }}</th>
          <th class="pb-2 text-right font-medium">{{ 'resources:storage.database' | translate }}</th>
          <th class="pb-2 text-right font-medium">{{ 'resources:storage.filestore' | translate }}</th>
          <th class="pb-2 text-right font-medium">{{ 'resources:storage.backups' | translate }}</th>
          <th class="pb-2 text-right font-medium">{{ 'resources:table.total' | translate }}</th>
        </tr>
      </thead>
      @for (project of projects(); track project.project_id) {
        <tbody dsProjectStorageRows [project]="project" [expanded]="expanded()"></tbody>
      }
      <tfoot>
        <tr>
          <td class="pt-3 text-sm font-medium text-foreground">{{ 'resources:table.accounted' | translate }}</td>
          <td colspan="3"></td>
          <td class="py-2.5 pt-3 text-right font-medium tabular-nums text-foreground">{{ totalGb() | byteSize: 'gigabytes' }}</td>
        </tr>
      </tfoot>
    </table>
  `,
  host: { class: 'block overflow-x-auto' },
})
export class ProjectStorageBreakdown {
  readonly projects = input.required<StorageProject[]>();
  readonly totalGb = input.required<number>();
  readonly expanded = input(false, { transform: booleanAttribute });
}
