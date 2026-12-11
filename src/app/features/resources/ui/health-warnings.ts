import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTriangleAlert } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { HealthFinding, ScannedTable } from '../domain/resources.model';

@Component({
  selector: 'ds-health-warnings',
  imports: [NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideTriangleAlert })],
  template: `
    @if (findings().length > 0) {
      <ul class="space-y-2">
        @for (finding of findings(); track finding.code) {
          <li class="flex items-start gap-2 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            <ng-icon name="lucideTriangleAlert" size="0.875rem" class="mt-0.5 shrink-0" />
            <span>
              <strong class="font-mono font-semibold">{{ finding.table }}</strong>
              —
              {{ 'resources:health.rowCount' | translate: { count: finding.count } }}
              <span class="mt-0.5 block opacity-90">{{ 'resources:health.advice.' + finding.code | translate: { defaultValue: '' } }}</span>
            </span>
          </li>
        }
      </ul>
    }
    @if (scannedTables().length > 0) {
      <ul class="space-y-2">
        @for (table of scannedTables(); track table.name) {
          <li class="flex items-start gap-2 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            <ng-icon name="lucideTriangleAlert" size="0.875rem" class="mt-0.5 shrink-0" />
            <span>
              <strong class="font-mono font-semibold">{{ table.name }}</strong>
              —
              {{ 'resources:health.scanned' | translate: { scans: table.seq_scans.toLocaleString(), rows: table.rows.toLocaleString() } }}
            </span>
          </li>
        }
      </ul>
    }
  `,
  host: { class: 'block space-y-4' },
})
export class HealthWarnings {
  readonly findings = input.required<HealthFinding[]>();
  readonly scannedTables = input.required<ScannedTable[]>();
}
