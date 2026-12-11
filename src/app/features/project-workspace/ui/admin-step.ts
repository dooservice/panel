import { Component, computed, input } from '@angular/core';
import { FormField, type FieldTree } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLock, lucideSettings2 } from '@ng-icons/lucide';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';
import { BrnSelectValue } from '@spartan-ng/brain/select';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';
import { Select } from '@shared/ui/select';
import { SelectContent } from '@shared/ui/select-content';
import { SelectItem } from '@shared/ui/select-item';
import { SelectTrigger } from '@shared/ui/select-trigger';
import type { CreateProjectValues } from '../domain/create-project.model';
import { LANGUAGES, LocalizationOptions, TIMEZONES } from '../domain/localization-options';

@Component({
  selector: 'ds-admin-step',
  imports: [
    FormField, NgIcon, BrnPopoverContent, BrnSelectValue, TranslatePipe, FieldErrorPipe,
    Select, SelectContent, SelectItem, SelectTrigger,
  ],
  viewProviders: [provideIcons({ lucideLock, lucideSettings2 })],
  templateUrl: './admin-step.html',
  host: { class: 'block' },
})
export class AdminStep {
  readonly form = input.required<FieldTree<CreateProjectValues>>();

  protected readonly picks = computed(() => [
    {
      field: this.form().timezone,
      options: TIMEZONES,
      label: 'projects:createForm.timezone',
      placeholder: 'projects:createForm.selectTimezone',
      toText: (value: string): string => LocalizationOptions.labelOf(TIMEZONES, value),
    },
    {
      field: this.form().language,
      options: LANGUAGES,
      label: 'projects:createForm.language',
      placeholder: 'projects:createForm.selectLanguage',
      toText: (value: string): string => LocalizationOptions.labelOf(LANGUAGES, value),
    },
  ]);

  protected choose(field: FieldTree<string>, value: string | null | undefined): void {
    field().value.set(value ?? '');
    field().markAsTouched();
  }
}
