import { Component, computed, inject, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePencil } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ByteSizes } from '@core/i18n/byte-sizes';
import { ServerUsage } from '@features/resources';
import type { CreateProjectValues, ReviewBlock, WizardStepId } from '../domain/create-project.model';
import { LANGUAGES, LocalizationOptions, TIMEZONES } from '../domain/localization-options';

@Component({
  selector: 'ds-review-step',
  imports: [NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucidePencil })],
  template: `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">{{ 'projects:createForm.wizard.reviewTitle' | translate }}</h3>
        <p class="card-description">{{ 'projects:createForm.wizard.reviewDescription' | translate }}</p>
      </div>
      <div class="card-content space-y-3">
        @for (block of blocks(); track block.step) {
          <div class="rounded-md border border-border px-4 py-3">
            <div class="flex items-center justify-between mb-2">
              <p class="text-sm font-semibold text-foreground">{{ block.title }}</p>
              <button type="button" class="inline-flex items-center gap-1 text-xs font-medium text-brand-teal hover:underline" (click)="edit.emit(block.step)">
                <ng-icon name="lucidePencil" size="0.75rem" />{{ 'projects:createForm.wizard.edit' | translate }}
              </button>
            </div>
            <dl class="space-y-1">
              @for (line of block.lines; track line.label) {
                <div class="flex items-baseline justify-between gap-4 text-sm">
                  <dt class="text-muted-foreground shrink-0">{{ line.label }}</dt>
                  <dd class="text-foreground text-right truncate" [class.font-mono]="line.mono">{{ line.value }}</dd>
                </div>
              }
            </dl>
          </div>
        }
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class ReviewStep {
  private readonly translations = inject(Translations);
  private readonly sizes = inject(ByteSizes);

  readonly values = input.required<CreateProjectValues>();
  readonly server = input.required<string>();
  readonly repository = input.required<string>();
  readonly edit = output<WizardStepId>();

  private readonly capacity = inject(ServerUsage).capacity(() => this.values().agent_pk);
  private readonly tier = computed(() => this.capacity.data()?.tiers?.find(one => one.workers === this.values().production_workers));

  protected readonly blocks = computed<ReviewBlock[]>(() => {
    const values = this.values();
    const text = (key: string, options?: Record<string, number>) => this.translations.translate(`projects:${key}`, options);
    return [
      {
        title: text('createForm.wizard.steps.basics'),
        step: 'basics',
        lines: [
          { label: text('createForm.projectName'), value: values.name, mono: true },
          { label: text('createForm.odooVersion'), value: values.odoo_version, mono: true },
          { label: text('createForm.server'), value: this.server() },
        ],
      },
      {
        title: text('createForm.wizard.steps.resources'),
        step: 'resources',
        lines: [
          { label: text('resources.title'), value: text('resources.workers', { count: values.production_workers }) },
          { label: text('resources.memory'), value: this.memory() },
        ],
      },
      {
        title: text('createForm.adminAccount'),
        step: 'admin',
        lines: [
          { label: text('createForm.email'), value: values.admin_email },
          { label: text('createForm.password'), value: '••••••••' },
          { label: text('createForm.timezone'), value: LocalizationOptions.labelOf(TIMEZONES, values.timezone) },
          { label: text('createForm.language'), value: LocalizationOptions.labelOf(LANGUAGES, values.language) },
        ],
      },
      {
        title: text('createForm.repository'),
        step: 'repository',
        lines: [{ label: text('createForm.repository'), value: this.repository() }],
      },
    ];
  });

  private memory(): string {
    const tier = this.tier();
    if (!tier) {
      return '—';
    }
    const ceiling = this.translations.translate('resources:workers.upTo', { value: this.sizes.gigabytes(tier.ceiling_gb, 1) });
    return `${this.sizes.gigabytes(tier.memory_gb, 1)} · ${ceiling}`;
  }
}
