export class DayFormats {
  /** "09 Dec 2026". */
  static day(when: string | Date, language: string, timeZone: string): string {
    return new Intl.DateTimeFormat(language, { day: '2-digit', month: 'short', year: 'numeric', timeZone }).format(new Date(when));
  }

  /** "Wed, 09 Dec". */
  static shortDay(when: string | Date, language: string, timeZone: string): string {
    return new Intl.DateTimeFormat(language, { weekday: 'short', day: '2-digit', month: 'short', timeZone }).format(new Date(when));
  }

  /** "9 December 2026", for a heading. */
  static longDay(when: string, language: string, timeZone: string): string {
    return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'long', year: 'numeric', timeZone: timeZone || 'UTC' })
      .format(new Date(when));
  }

  /** "14:05" on this browser's clock. */
  static time(when: string, language: string): string {
    return new Date(when).toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit' });
  }
}
