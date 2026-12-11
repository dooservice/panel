import { Component, booleanAttribute, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Spinner } from '@shared/ui/spinner';
import type { OdooVersionList } from '../domain/workspace.model';

@Component({
  selector: 'ds-odoo-version-picker',
  imports: [TranslatePipe, Spinner],
  template: `
    <div class="space-y-2">
      <span class="block text-sm font-medium text-foreground">{{ 'projects:createForm.odooVersion' | translate }}</span>
      @if (failed()) {
        <p class="text-sm text-red-600 dark:text-red-400">{{ 'projects:createForm.versionsFailed' | translate }}</p>
      } @else if (!versions()) {
        <svg dsSpinner class="h-4 w-4 text-muted-foreground" />
      }
      <div class="flex flex-wrap gap-2" role="radiogroup">
        @for (option of options(); track option.version) {
          <label
            class="relative cursor-pointer inline-flex items-center gap-2 rounded-md border px-3 h-9 text-sm font-mono font-medium transition-all"
            [class]="value() === option.version
              ? 'border-brand-orange bg-brand-orange-light text-brand-orange-dark ring-1 ring-brand-orange/20'
              : 'border-border bg-card text-foreground hover:border-zinc-300 dark:hover:border-zinc-600 hover:text-foreground'"
          >
            <input
              type="radio"
              name="odoo_version"
              class="sr-only"
              [value]="option.version"
              [checked]="value() === option.version"
              (change)="chosen.emit(option.version)"
            />
            {{ option.version }}
            @if (option.mark) {
              <span
                class="text-[10px] uppercase tracking-wide font-semibold rounded px-1 py-0.5 font-sans"
                [class]="option.preview
                  ? 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400'
                  : value() === option.version ? 'bg-brand-orange-light text-brand-orange-dark' : 'bg-muted text-muted-foreground'"
              >{{ 'projects:createForm.' + option.mark | translate }}</span>
            }
          </label>
        }
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class OdooVersionPicker {
  readonly versions = input<OdooVersionList>();
  readonly failed = input(false, { transform: booleanAttribute });
  readonly value = input.required<string>();
  readonly chosen = output<string>();

  protected readonly options = computed(() => {
    const list = this.versions();
    return (list?.versions ?? []).map(({ version, preview }) => ({
      version,
      preview,
      mark: preview ? 'preview' : version === list?.latest ? 'latest' : '',
    }));
  });
}
