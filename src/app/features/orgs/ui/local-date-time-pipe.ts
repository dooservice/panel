import { Pipe, PipeTransform, inject } from '@angular/core';
import { DateFormats } from '@core/i18n/date-formats';

/** A date and time on this browser's own clock, in the person's language. */
@Pipe({ name: 'localDateTime', pure: false })
export class LocalDateTimePipe implements PipeTransform {
  private readonly dates = inject(DateFormats);
  private readonly timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  transform(isoDate: string): string {
    return this.dates.inTimeZone(isoDate, this.timeZone);
  }
}
