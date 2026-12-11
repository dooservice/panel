import { Component, inject, output } from '@angular/core';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';
import { BrnSelectValue } from '@spartan-ng/brain/select';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Select } from '@shared/ui/select';
import { SelectContent } from '@shared/ui/select-content';
import { SelectItem } from '@shared/ui/select-item';
import { SelectTrigger } from '@shared/ui/select-trigger';

/** Emits the language picked, for the page to switch to and save. */
@Component({
  selector: 'ds-language-card',
  imports: [
    BrnPopoverContent, BrnSelectValue, TranslatePipe, Select,
    SelectContent, SelectItem, SelectTrigger,
  ],
  host: { class: 'block' },
  template: `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">{{ 'settings:language.title' | translate }}</h3>
      </div>
      <div class="card-content">
        <p class="text-sm text-muted-foreground mb-3">{{ 'settings:language.description' | translate }}</p>
        <ds-select [value]="translations.language()" [itemToString]="nativeName" (valueChange)="choose($event)">
          <button dsSelectTrigger type="button" class="w-full"><span brnSelectValue></span></button>
          <ds-select-content *brnPopoverContent>
            @for (language of translations.languages; track language.code) {
              <ds-select-item [value]="language.code">{{ language.native }}</ds-select-item>
            }
          </ds-select-content>
        </ds-select>
      </div>
      <div class="card-footer"></div>
    </div>
  `,
})
export class LanguageCard {
  protected readonly translations = inject(Translations);

  readonly languageChange = output<string>();

  protected readonly nativeName = (code: string): string =>
    this.translations.languages.find(language => language.code === code)?.native ?? code;

  protected choose(language: string | null | undefined): void {
    if (language) {
      this.languageChange.emit(language);
    }
  }
}
