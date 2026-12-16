import { Service, inject } from '@angular/core';
import { AUDIT_WORDING } from '@app/extensions';
import { Translations } from '@core/i18n/translations';
import type { AuditEntry, AuditTarget } from './audit.model';
import { AI_TOOL_CALLED } from './constants';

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
    if (entry.action === AI_TOOL_CALLED) {
      const client = this.text(entry, 'client');
      return this.say(`activity.tools.${this.text(entry, 'tool')}`, { client, defaultValue: this.actionName(entry.action) });
    }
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
          detail: entry.action === AI_TOOL_CALLED ? this.aiDetail(entry) : this.named(entry, 'mode', 'activity.modes'),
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

  /** What the agent touched: the Odoo model or method, how many records, a refusal, the branch, and as whom. */
  private aiDetail(entry: AuditEntry): string {
    const model = this.text(entry, 'model');
    const method = this.text(entry, 'method');
    const records = entry.data['records'];
    const branch = this.text(entry, 'branch');
    const user = this.text(entry, 'odoo_user');
    return [
      method ? `${model}.${method}` : model,
      typeof records === 'number' ? this.say('activity.ai.records', { count: records }) : '',
      this.text(entry, 'refused') ? this.say('activity.ai.refused') : '',
      branch ? this.say('activity.ai.branch', { branch }) : '',
      user ? this.say('activity.ai.as', { user }) : '',
    ].filter(Boolean).join(' · ');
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
