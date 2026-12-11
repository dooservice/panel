import { Component, computed, inject, input } from '@angular/core';
import { ByteSizes } from '@core/i18n/byte-sizes';
import { MEGABYTE } from '@core/i18n/i18n.constants';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { SLOW_STATEMENTS_SHOWN } from '../domain/constants';
import type { DatabaseHealth } from '../domain/resources.model';
import { HealthTables } from './health-tables';
import { HealthWarnings } from './health-warnings';

@Component({
  selector: 'ds-database-health-report',
  imports: [TranslatePipe, HealthTables, HealthWarnings],
  template: `
    @if (health().reachable) {
      <div class="space-y-4">
        @if (hasWarnings()) {
          <ds-health-warnings [findings]="health().findings" [scannedTables]="scannedTables()" />
        }
        @if (slowStatements().length > 0) {
          <div>
            <p class="mb-2 text-xs font-medium text-muted-foreground">{{ 'resources:health.slowTitle' | translate }}</p>
            <ul class="space-y-1.5">
              @for (statement of slowStatements(); track statement.query) {
                <li class="grid gap-0.5">
                  <code class="truncate text-xs text-foreground" [title]="statement.query">{{ statement.query }}</code>
                  <span class="text-xs tabular-nums text-muted-foreground">{{ 'resources:health.slowFigures' | translate: statement.figures }}</span>
                </li>
              }
            </ul>
          </div>
        }
        <ds-health-tables [tables]="health().tables" [totalBytes]="health().total_bytes" />
        <p class="text-xs text-muted-foreground">{{ 'resources:health.readOnly' | translate }}</p>
      </div>
    } @else {
      <div class="space-y-2 py-1">
        <p class="text-sm text-muted-foreground">{{ 'resources:health.unreachable' | translate }}</p>
        @if (health().error) {
          <pre class="overflow-x-auto rounded-md bg-muted px-3 py-2 text-xs text-foreground">{{ health().error }}</pre>
        }
        @if (health().total_bytes > 0) {
          <p class="text-xs text-muted-foreground">{{ 'resources:health.sizeAnyway' | translate: sizeAnyway() }}</p>
        }
      </div>
    }
  `,
})
export class DatabaseHealthReport {
  private readonly sizes = inject(ByteSizes);

  readonly health = input.required<DatabaseHealth>();

  protected readonly scannedTables = computed(() => this.health().scanned_tables);
  protected readonly hasWarnings = computed(() => this.health().findings.length > 0 || this.scannedTables().length > 0);
  protected readonly slowStatements = computed(() =>
    this.health().slow_statements.slice(0, SLOW_STATEMENTS_SHOWN).map(statement => ({
      query: statement.query,
      figures: {
        mean: statement.mean_ms.toLocaleString(),
        calls: statement.calls.toLocaleString(),
        total: Math.round(statement.total_ms / 1000).toLocaleString(),
      },
    })));
  protected readonly sizeAnyway = computed(() => ({ value: this.sizes.amount(this.health().total_bytes / MEGABYTE) }));
}
