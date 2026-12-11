import { Service, inject } from '@angular/core';
import { AUDIT_WORDING } from '@app/extensions';
import { Translations } from '@core/i18n/translations';
import type { AuditEntry, AuditTarget } from './audit.model';

const SHORT_ID = 8;

@Service()
export class AuditTexts {
  private readonly translations = inject(Translations);

  who(entry: AuditEntry): string {
    if (entry.actor_kind === 'user') {
      return entry.actor || this.say('activity.formerUser');
    }
    return this.say(`activity.actors.${entry.actor_kind}`, { id: entry.actor });
  }

  action(entry: AuditEntry): string {
    return this.actionName(entry.action);
  }

  actionName(name: string): string {
    return AUDIT_WORDING?.action(name, this.translations) ?? this.say(`activity.actions.${name}`, { defaultValue: name });
  }

  target(entry: AuditEntry): AuditTarget {
    const extended = AUDIT_WORDING?.target(entry, this.translations);
    if (extended) {
      return extended;
    }
    const project = this.text(entry, 'project_name');
    switch (entry.subject_kind) {
      case 'member':
        return { name: entry.subject_name || this.say('activity.formerMember'), detail: this.named(entry, 'role', 'roles') };
      case 'org':
        return { name: this.text(entry, 'name') || this.say('activity.subjects.organization'), detail: '' };
      case 'environment': {
        const environment = this.text(entry, 'environment_name') || entry.subject_id.slice(0, SHORT_ID);
        return {
          name: project ? `${project} / ${environment}` : environment,
          detail: this.named(entry, 'mode', 'activity.modes'),
        };
      }
      case 'backup':
        return { name: project, detail: this.say('activity.backup', { id: entry.subject_id.slice(0, SHORT_ID) }) };
      case 'ai_connection':
        return { name: this.text(entry, 'client'), detail: '' };
      case 'repository':
      case 'server':
        return { name: entry.subject_id, detail: project };
      default:
        return { name: project, detail: '' };
    }
  }

  /** The text under `group` for the entry's `key` value, or nothing when the entry has none. */
  private named(entry: AuditEntry, key: string, group: string): string {
    const value = this.text(entry, key);
    return value ? this.say(`${group}.${value}`) : '';
  }

  private text(entry: AuditEntry, key: string): string {
    const value = entry.data[key];
    return typeof value === 'string' ? value : '';
  }

  private say(key: string, options?: Record<string, unknown>): string {
    return this.translations.translate(`orgs:${key}`, options);
  }
}
