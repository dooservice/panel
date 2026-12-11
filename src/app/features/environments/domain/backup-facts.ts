import type { Backup, BackupWhere, KeptReason } from './backup.model';
import { CHECK_WEEK_MS, HOUR_MS, MANUAL_KEPT, PRE_DEPLOY_HOURS, WINDOW_ORDER } from './constants';

export class BackupFacts {
  static placesOf(backup: Backup): BackupWhere[] {
    const onServer = backup.on_server ?? backup.storage_type === 'local';
    const offServer = [...new Set((backup.copies ?? []).map(copy => copy.place))];
    return onServer ? ['server', ...offServer] : offServer;
  }

  /** Why a completed backup is still kept; `all` places a manual one among the others. */
  static keptBy(backup: Backup, all: Backup[], production: boolean): KeptReason | null {
    const reasons = backup.kept_as;
    if (!reasons || backup.status !== 'completed') {
      return null;
    }
    const mode = production ? 'production' : 'development';
    if (reasons.includes('pre_deploy')) {
      const until = new Date(new Date(backup.created_at).getTime() + PRE_DEPLOY_HOURS[mode] * HOUR_MS);
      return { key: 'kept.until', values: { date: until.toISOString() } };
    }
    if (reasons.includes('manual')) {
      const manual = all.filter(other => other.kept_as?.includes('manual'));
      return { key: 'kept.manual', values: { position: manual.indexOf(backup) + 1, total: MANUAL_KEPT[mode] } };
    }
    const window = WINDOW_ORDER.find(name => reasons.includes(name));
    if (window) {
      return { key: `kept.${window}` };
    }
    if (reasons.includes('suspicious')) {
      return { key: 'kept.suspicious' };
    }
    return { key: reasons.includes('floor') ? 'kept.floor' : 'kept.leaving' };
  }

  static lastStoredAt(backups: Backup[], place: BackupWhere): string | null {
    if (place === 'server') {
      return backups.find(backup => backup.on_server)?.created_at ?? null;
    }
    const stored = backups.flatMap(backup => (backup.copies ?? []).filter(copy => copy.place === place).map(copy => copy.stored_at));
    return stored.sort().at(-1) ?? null;
  }

  /** The Sunday noon the next restore check runs; next week's when this Sunday's already ran. */
  static nextSunday(lastCheck: string | null, from: Date = new Date()): Date {
    const day = new Date(from);
    day.setHours(12, 0, 0, 0);
    day.setDate(day.getDate() + ((7 - day.getDay()) % 7));
    const ranThisWeek = lastCheck !== null && from.getTime() - new Date(lastCheck).getTime() < CHECK_WEEK_MS;
    if (ranThisWeek && from.getDay() === 0) {
      day.setDate(day.getDate() + 7);
    }
    return day;
  }
}
