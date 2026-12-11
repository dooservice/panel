import { Component, input } from '@angular/core';
import { STATUS_DOT_TONES } from './ui.constants';

export type StatusTone = keyof typeof STATUS_DOT_TONES;

@Component({
  selector: 'ds-status-dot',
  template: `
    <span class="h-1.5 w-1.5 shrink-0 rounded-full" [class]="tones[tone()]"></span>
    {{ label() }}
  `,
  host: { class: 'inline-flex items-center gap-1.5 whitespace-nowrap' },
})
export class StatusDot {
  readonly tone = input.required<StatusTone>();
  readonly label = input.required<string>();

  protected readonly tones = STATUS_DOT_TONES;
}
