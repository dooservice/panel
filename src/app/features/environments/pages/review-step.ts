import { Component, computed, inject, input } from '@angular/core';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ByteSizes } from '@core/i18n/byte-sizes';
import { Translations } from '@core/i18n/translations';
import { Backups } from '../data/backups';
import type { EnvWizard } from '../domain/env-wizard';
import type { Environment } from '../domain/environment.model';
import type { ReviewRow } from '../domain/wizard.model';

@Component({
  selector: 'ds-review-step',
  imports: [TranslatePipe],
  template: `
    <dl class="divide-y divide-border rounded-md border border-border">
      @for (row of rows(); track row.label) {
        <div class="flex items-baseline justify-between gap-4 px-3 py-2.5 text-sm">
          <dt class="text-muted-foreground">{{ row.label }}</dt>
          <dd class="text-right font-medium text-foreground">{{ row.value }}</dd>
        </div>
      }
      @if (!wizard().draft().neutralize && wizard().draft().data.source !== 'blank') {
        <p class="px-3 py-2.5 text-xs font-medium text-red-600">{{ 'environments:provisionDialog.neutralizeOff' | translate }}</p>
      }
    </dl>
  `,
  host: { class: 'block' },
})
export class ReviewStep {
  private readonly translations = inject(Translations);
  private readonly sizes = inject(ByteSizes);
  private readonly dates = inject(DateFormats);

  readonly wizard = input.required<EnvWizard>();
  readonly source = input.required<Environment | null>();
  readonly projectId = input.required<string>();
  readonly usualSource = input.required<string>();

  private readonly listed = inject(Backups).list(
    this.projectId, () => (this.wizard().draft().data.source === 'backup' ? this.source()?.id ?? '' : ''),
  );
  protected readonly rows = computed<ReviewRow[]>(() => {
    const { data, neutralize, adminEmail } = this.wizard().draft();
    const rows: ReviewRow[] = [];
    if (this.wizard().withRepository()) {
      rows.push({ label: this.text('wizard.review.branch'), value: this.branchText() });
    }
    rows.push({ label: this.text('wizard.review.data'), value: this.dataText() });
    rows.push({ label: this.text('wizard.review.neutralize'), value: this.text(neutralize ? 'wizard.review.yes' : 'wizard.review.no') });
    if (data.source === 'blank' && adminEmail.trim()) {
      rows.push({ label: this.text('provisionDialog.adminEmail'), value: adminEmail.trim() });
    }
    return rows;
  });

  private branchText(): string {
    const { branch } = this.wizard().draft();
    const name = this.wizard().branch().name;
    if (branch.mode === 'default') {
      return this.text('wizard.review.defaultBranch');
    }
    if (branch.mode === 'existing') {
      return name;
    }
    return this.text('wizard.review.newBranch', { name, from: branch.sourceBranch || this.usualSource() });
  }

  private dataText(): string {
    const { data } = this.wizard().draft();
    const backup = this.listed.data()?.backups.find(candidate => candidate.id === data.backupId);
    if (data.source === 'backup' && backup) {
      return this.text('wizard.review.fromBackup', {
        date: this.dates.inTimeZone(backup.created_at, this.source()?.config.timezone ?? ''),
        size: this.sizes.bytes(backup.size_bytes),
      });
    }
    return this.text(`wizard.review.${data.source}`, { name: this.source()?.name ?? '' });
  }

  private text(key: string, values?: Record<string, string>): string {
    return this.translations.translate(`environments:${key}`, values);
  }
}
