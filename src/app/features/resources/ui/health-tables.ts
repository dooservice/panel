import { Component, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizePipe } from '@core/i18n/byte-size-pipe';
import type { HealthTable } from '../domain/resources.model';

@Component({
  selector: 'ds-health-tables',
  imports: [TranslatePipe, ByteSizePipe],
  template: `
    <table class="w-full text-sm">
      <thead>
        <tr class="border-b border-border text-left text-xs text-muted-foreground">
          <th class="pb-2 font-medium">{{ 'resources:health.table' | translate }}</th>
          <th class="pb-2 text-right font-medium">{{ 'resources:health.rows' | translate }}</th>
          <th class="pb-2 text-right font-medium">{{ 'resources:health.size' | translate }}</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-border">
        @for (table of tables(); track table.name) {
          <tr>
            <td class="py-1.5 font-mono text-xs text-foreground">{{ table.name }}</td>
            <td class="py-1.5 text-right tabular-nums text-muted-foreground">{{ table.rows.toLocaleString() }}</td>
            <td class="py-1.5 text-right tabular-nums text-foreground">{{ table.bytes | byteSize }}</td>
          </tr>
        }
      </tbody>
      <tfoot>
        <tr>
          <td class="pt-3 text-xs text-muted-foreground">{{ 'resources:health.total' | translate }}</td>
          <td></td>
          <td class="pt-3 text-right font-medium tabular-nums text-foreground">{{ totalBytes() | byteSize }}</td>
        </tr>
      </tfoot>
    </table>
  `,
  host: { class: 'block overflow-x-auto' },
})
export class HealthTables {
  readonly tables = input.required<HealthTable[]>();
  readonly totalBytes = input.required<number>();
}
