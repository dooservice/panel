import { Component, booleanAttribute, input, linkedSignal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown, lucideChevronRight } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizePipe } from '@core/i18n/byte-size-pipe';
import type { StorageProject } from '../domain/resources.model';

@Component({
  selector: 'tbody[dsProjectStorageRows]',
  imports: [NgIcon, TranslatePipe, ByteSizePipe],
  viewProviders: [provideIcons({ lucideChevronDown, lucideChevronRight })],
  template: `
    <tr>
      <td class="pt-3">
        <button type="button" class="flex items-center gap-1.5 text-sm font-medium text-foreground" (click)="open.set(!open())">
          <ng-icon class="text-muted-foreground" size="0.875rem" [name]="open() ? 'lucideChevronDown' : 'lucideChevronRight'" />
          {{ project().project_name }}
          <span class="text-xs font-normal text-muted-foreground">
            {{ 'resources:table.environmentCount' | translate: { count: project().environments.length } }}
          </span>
        </button>
      </td>
      <td colspan="3"></td>
      <td class="py-2.5 pt-3 text-right font-medium tabular-nums text-foreground">{{ project().total_gb | byteSize: 'gigabytes' }}</td>
    </tr>
    @if (open()) {
      @for (environment of project().environments; track environment.environment || environment.mode) {
        <tr>
          <td class="py-1.5 pl-6">
            <span class="text-muted-foreground">{{ environment.environment || '—' }}</span>
            <span class="ml-2 text-xs text-muted-foreground">
              {{ 'resources:mode.' + environment.mode | translate: { defaultValue: environment.mode } }}
            </span>
          </td>
          <td class="py-2.5 text-right tabular-nums text-muted-foreground">{{ environment.database_gb | byteSize: 'gigabytes' }}</td>
          <td class="py-2.5 text-right tabular-nums text-muted-foreground">{{ environment.filestore_gb | byteSize: 'gigabytes' }}</td>
          <td class="py-2.5 text-right tabular-nums text-muted-foreground">{{ environment.backup_gb | byteSize: 'gigabytes' }}</td>
          <td class="py-2.5 text-right tabular-nums text-muted-foreground">{{ environment.total_gb | byteSize: 'gigabytes' }}</td>
        </tr>
      }
    }
  `,
  host: { class: 'border-b border-border' },
})
export class ProjectStorageRows {
  readonly project = input.required<StorageProject>();
  readonly expanded = input(false, { transform: booleanAttribute });

  protected readonly open = linkedSignal(() => this.expanded());
}
