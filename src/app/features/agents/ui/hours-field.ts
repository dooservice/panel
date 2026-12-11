import { Component, input, model } from '@angular/core';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';
import { BrnSelectValue } from '@spartan-ng/brain/select';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Select } from '@shared/ui/select';
import { SelectContent } from '@shared/ui/select-content';
import { SelectItem } from '@shared/ui/select-item';
import { SelectTrigger } from '@shared/ui/select-trigger';
import type { UpdateWindow } from '../domain/agent.model';
import { HOURS } from '../domain/constants';
import { UpdateClock } from '../domain/update-clock';

@Component({
  selector: 'ds-hours-field',
  imports: [BrnPopoverContent, BrnSelectValue, TranslatePipe, Select, SelectContent, SelectItem, SelectTrigger],
  template: `
    @if (label()) {
      <span class="font-medium">
        {{ label() }}
        @if (hint()) {
          <span class="font-normal text-muted-foreground">· {{ hint() }}</span>
        }
      </span>
    }
    <div class="flex flex-wrap items-center gap-2">
      <ds-select [value]="window().start_hour" [itemToString]="hourLabel" (valueChange)="choose('start_hour', $event)">
        <button dsSelectTrigger type="button" class="w-28 tabular-nums" [attr.aria-label]="label()">
          <span brnSelectValue></span>
        </button>
        <ds-select-content *brnPopoverContent class="max-h-64">
          @for (hour of hours; track hour) {
            <ds-select-item [value]="hour">{{ hourLabel(hour) }}</ds-select-item>
          }
        </ds-select-content>
      </ds-select>
      <span class="text-muted-foreground">{{ 'agents:server.to' | translate }}</span>
      <ds-select [value]="window().end_hour" [itemToString]="hourLabel" (valueChange)="choose('end_hour', $event)">
        <button dsSelectTrigger type="button" class="w-28 tabular-nums" [attr.aria-label]="label()">
          <span brnSelectValue></span>
        </button>
        <ds-select-content *brnPopoverContent class="max-h-64">
          @for (hour of hours; track hour) {
            <ds-select-item [value]="hour">{{ hourLabel(hour) }}</ds-select-item>
          }
        </ds-select-content>
      </ds-select>
    </div>
  `,
  host: { class: 'grid gap-1.5 text-sm' },
})
export class HoursField {
  readonly label = input('');
  readonly hint = input('');
  readonly window = model.required<UpdateWindow>();

  protected readonly hours = HOURS;
  protected readonly hourLabel = UpdateClock.hourLabel;

  protected choose(key: keyof UpdateWindow, hour: number | null | undefined): void {
    if (hour !== null && hour !== undefined) {
      this.window.set({ ...this.window(), [key]: hour });
    }
  }
}
