import { Pipe, PipeTransform, inject } from '@angular/core';
import { DateFormats } from '@core/i18n/date-formats';

@Pipe({ name: 'relativeTime', pure: false })
export class RelativeTimePipe implements PipeTransform {
  private readonly dates = inject(DateFormats);

  transform(isoDate: string): string {
    return this.dates.relative(isoDate);
  }
}
