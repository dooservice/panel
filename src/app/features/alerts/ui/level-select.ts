import { Component, booleanAttribute, inject, input, output } from '@angular/core';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';
import { BrnSelectValue } from '@spartan-ng/brain/select';
import { Translations } from '@core/i18n/translations';
import { Select } from '@shared/ui/select';
import { SelectContent } from '@shared/ui/select-content';
import { SelectItem } from '@shared/ui/select-item';
import { SelectTrigger } from '@shared/ui/select-trigger';
import type { AlertLevel } from '../domain/alert.model';
import { LEVELS } from '../domain/constants';

@Component({
  selector: 'ds-level-select',
  imports: [BrnPopoverContent, BrnSelectValue, Select, SelectContent, SelectItem, SelectTrigger],
  template: `
    <ds-select [value]="value()" [disabled]="disabled()" [itemToString]="levelName" (valueChange)="choose($event)">
      <button dsSelectTrigger type="button" class="h-8 w-40 text-sm">
        <span brnSelectValue></span>
      </button>
      <ds-select-content *brnPopoverContent>
        @for (level of levels; track level) {
          <ds-select-item [value]="level">{{ levelName(level) }}</ds-select-item>
        }
      </ds-select-content>
    </ds-select>
  `,
})
export class LevelSelect {
  private readonly translations = inject(Translations);

  readonly value = input.required<AlertLevel>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly changed = output<AlertLevel>();

  protected readonly levels = LEVELS;
  protected readonly levelName = (level: AlertLevel): string => this.translations.translate(`alerts:audience.level.${level}`);

  protected choose(level: AlertLevel | null | undefined): void {
    if (level) {
      this.changed.emit(level);
    }
  }
}
