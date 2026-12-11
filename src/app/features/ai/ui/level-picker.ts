import { Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { GrantLevel, LevelChoice } from '../domain/ai.model';
import { GRANT_LEVELS } from '../domain/constants';

@Component({
  selector: 'ds-level-picker',
  imports: [TranslatePipe],
  template: `
    <div
      role="radiogroup"
      [attr.aria-label]="'ai:consent.levelTitle' | translate"
      class="divide-y divide-border overflow-hidden rounded-md border border-border bg-card"
    >
      @for (choice of choices(); track choice.level) {
        <button
          type="button"
          role="radio"
          [attr.aria-checked]="choice.active"
          [disabled]="choice.locked"
          (click)="levelChange.emit(choice.level)"
          class="flex w-full items-start gap-2.5 px-3 py-2.5 text-left hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent"
        >
          <span
            class="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border"
            [class]="choice.active ? 'border-brand-teal bg-brand-teal' : 'border-zinc-300 dark:border-zinc-600'"
          >
            @if (choice.active) {
              <span class="h-1.5 w-1.5 rounded-full bg-white"></span>
            }
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-medium">{{ choice.titleKey | translate }}</span>
            <span class="block text-xs text-muted-foreground">{{ choice.lineKey | translate }}</span>
          </span>
        </button>
      }
    </div>
  `,
})
export class LevelPicker {
  readonly level = input.required<GrantLevel>();
  readonly allowed = input.required<Record<GrantLevel, boolean>>();
  readonly levelChange = output<GrantLevel>();

  protected readonly choices = computed<LevelChoice[]>(() =>
    GRANT_LEVELS.map(level => {
      const locked = !this.allowed()[level];
      return {
        level,
        active: level === this.level(),
        locked,
        titleKey: `ai:consent.${level}Title`,
        lineKey: locked ? `ai:consent.${level}None` : `ai:consent.${level}Line`,
      };
    }),
  );
}
