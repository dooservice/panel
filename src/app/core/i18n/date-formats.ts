import { Service, inject } from '@angular/core';
import { Translations } from './translations';

const SECOND = 1000;

@Service()
export class DateFormats {
  private readonly translations = inject(Translations);

  /** Each unit is rounded from the one before. */
  relative(isoDate: string): string {
    const format = new Intl.RelativeTimeFormat(this.translations.language(), { numeric: 'always' });
    const seconds = Math.round((new Date(isoDate).getTime() - Date.now()) / SECOND);
    const minutes = Math.round(seconds / 60);
    const hours = Math.round(minutes / 60);
    const days = Math.round(hours / 24);
    const months = Math.round(days / 30);

    if (Math.abs(seconds) < 60) {
      return format.format(seconds, 'second');
    }
    if (Math.abs(minutes) < 60) {
      return format.format(minutes, 'minute');
    }
    if (Math.abs(hours) < 24) {
      return format.format(hours, 'hour');
    }
    if (Math.abs(days) <= 7) {
      return format.format(days, 'day');
    }
    if (Math.abs(days) < 30) {
      return format.format(Math.round(days / 7), 'week');
    }
    if (Math.abs(months) < 12) {
      return format.format(months, 'month');
    }
    return format.format(Math.round(months / 12), 'year');
  }

  /** A date in the panel's language, in this browser's time zone; empty without one. */
  day(isoDate: string | null): string {
    return isoDate ? new Intl.DateTimeFormat(this.translations.language(), { dateStyle: 'medium' }).format(new Date(isoDate)) : '';
  }

  /** A date and time in the panel's language, in this browser's time zone. */
  dayAndTime(isoDate: string): string {
    return new Intl.DateTimeFormat(this.translations.language(), { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(isoDate));
  }

  /** UTC when the environment has no time zone. */
  inTimeZone(isoDate: string, timeZone: string): string {
    return new Intl.DateTimeFormat(this.translations.language(), {
      timeZone: timeZone || 'UTC',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoDate));
  }
}
