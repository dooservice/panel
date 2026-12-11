import { Pipe, PipeTransform, inject } from '@angular/core';
import { DateFormats } from '@core/i18n/date-formats';

@Pipe({ name: 'envDateTime', pure: false })
export class EnvDateTimePipe implements PipeTransform {
  private readonly dates = inject(DateFormats);

  transform(isoDate: string | null, timeZone: string): string {
    return isoDate === null ? '—' : this.dates.inTimeZone(isoDate, timeZone);
  }
}
