import { Component, input } from '@angular/core';
import type { BackupWhere } from '../domain/backup.model';
import { BackupPlace } from './backup-place';

@Component({
  selector: 'ds-backup-places',
  imports: [BackupPlace],
  template: `
    @for (place of places(); track place; let first = $first) {
      <span class="inline-flex items-center gap-1.5">
        @if (!first) {
          <span class="text-muted-foreground">·</span>
        }
        <ds-backup-place [place]="place" />
      </span>
    } @empty {
      <span class="text-muted-foreground">—</span>
    }
  `,
  host: { class: 'inline-flex flex-wrap items-center gap-x-1.5 gap-y-1' },
})
export class BackupPlaces {
  readonly places = input.required<BackupWhere[]>();
}
