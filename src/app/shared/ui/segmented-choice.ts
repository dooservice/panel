import { Component, computed, input, output } from '@angular/core';

export interface SegmentedOption {
  value: string;
  label: string;
  disabled?: boolean;
  hint?: string;
}

/** One of a few values, side by side. */
@Component({
  selector: 'ds-segmented-choice',
  template: `
    @for (button of buttons(); track button.value) {
      <button
        type="button"
        class="flex-1 whitespace-nowrap px-2 py-1.5 text-center transition-colors border-l border-border first:border-l-0"
        [class]="button.classes"
        [disabled]="button.disabled"
        [attr.title]="button.hint ?? null"
        [attr.aria-pressed]="button.value === value()"
        (click)="choose.emit(button.value)"
      >
        {{ button.label }}
      </button>
    }
  `,
  host: { class: 'flex overflow-hidden rounded-md border border-border text-sm' },
})
export class SegmentedChoice {
  readonly options = input.required<SegmentedOption[]>();
  readonly value = input.required<string>();
  readonly choose = output<string>();

  protected readonly buttons = computed(() => this.options().map(option => ({ ...option, classes: this.classesOf(option) })));

  private classesOf(option: SegmentedOption): string {
    const look = option.value === this.value() ? 'bg-brand-teal font-medium text-white' : 'bg-card text-muted-foreground hover:bg-muted';
    return option.disabled ? `${look} cursor-not-allowed opacity-50 hover:bg-card` : look;
  }
}
