import { Component, computed, input } from '@angular/core';
import { SPARKLINE_HEIGHT, SPARKLINE_WIDTH } from '../domain/constants';

/** Gaps are skipped, and fewer than two readings draw nothing. */
@Component({
  selector: 'ds-sparkline',
  template: `
    @if (shape(); as drawn) {
      <svg [attr.viewBox]="viewBox" preserveAspectRatio="none" class="mt-1 h-8 w-full text-brand-teal" aria-hidden="true">
        <polygon [attr.points]="drawn.area" class="fill-current opacity-10" />
        <polyline [attr.points]="drawn.line" fill="none" stroke="currentColor" stroke-width="1.2" vector-effect="non-scaling-stroke" />
      </svg>
    }
  `,
  host: { class: 'contents' },
})
export class Sparkline {
  readonly points = input.required<(number | null)[]>();

  protected readonly viewBox = `0 0 ${SPARKLINE_WIDTH} ${SPARKLINE_HEIGHT}`;
  protected readonly shape = computed(() => {
    const points = this.points();
    const known = points.flatMap((point, index) => (point === null ? [] : [{ index, point }]));
    if (known.length < 2) {
      return null;
    }
    const step = SPARKLINE_WIDTH / Math.max(points.length - 1, 1);
    const x = (index: number) => (index * step).toFixed(2);
    const y = (point: number) => (SPARKLINE_HEIGHT - (Math.min(point, 100) / 100) * SPARKLINE_HEIGHT).toFixed(2);
    const line = known.map(({ index, point }) => `${x(index)},${y(point)}`).join(' ');
    const area = `${x(known[0].index)},${SPARKLINE_HEIGHT} ${line} ${x(known[known.length - 1].index)},${SPARKLINE_HEIGHT}`;
    return { line, area };
  });
}
