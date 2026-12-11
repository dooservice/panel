import type { Agent, UpdateWindow } from './agent.model';
import { HOUR_MS } from './constants';

/** Hours of a server's update windows, in the server's time zone. */
export class UpdateClock {
  static zoneOf(agent: Agent): string {
    return agent.update_schedule.timezone || agent.platform.system_timezone || 'UTC';
  }

  /** The browser's time zone; empty when it does not know it. */
  static browserZone(): string {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  }

  static hourLabel(hour: number): string {
    return `${String(hour).padStart(2, '0')}:00`;
  }

  /** Now, when the window is open; otherwise when it opens next. */
  static nextOpening(window: UpdateWindow, zone: string, now = new Date()): Date {
    const hour = UpdateClock.hourIn(zone, now);
    if (UpdateClock.contains(window, Math.floor(hour))) {
      return now;
    }
    const ahead = (window.start_hour - hour + 24) % 24;
    return new Date(now.getTime() + ahead * HOUR_MS);
  }

  static formatIn(moment: Date | string, zone: string, language: string, withDay = true): string {
    return new Intl.DateTimeFormat(language, {
      timeZone: zone,
      ...(withDay ? { weekday: 'short', day: 'numeric', month: 'short' } : {}),
      hour: '2-digit',
      minute: '2-digit',
    }).format(typeof moment === 'string' ? new Date(moment) : moment);
  }

  /** When the server's maintenance window opens next, as its own clock shows it. */
  static nextMaintenance(agent: Agent, language: string): string {
    const zone = UpdateClock.zoneOf(agent);
    return UpdateClock.formatIn(UpdateClock.nextOpening(agent.update_schedule.maintenance_window, zone), zone, language);
  }

  private static hourIn(zone: string, moment: Date): number {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(moment);
    const value = (type: string) => Number(parts.find(part => part.type === type)?.value ?? 0);
    return value('hour') + value('minute') / 60;
  }

  private static contains(window: UpdateWindow, hour: number): boolean {
    const { start_hour: start, end_hour: end } = window;
    return start <= end ? start <= hour && hour < end : hour >= start || hour < end;
  }
}
