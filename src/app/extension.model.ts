import type { Type } from '@angular/core';
import type { Failure } from '@core/http/failure.model';
import type { Translations } from '@core/i18n/translations';
import type { AuditEntry, AuditTarget } from '@features/orgs';
import type { Project } from '@features/projects';

/** Loaded the first time it is drawn, so what a build adds stays out of the first download. */
export type ComponentLoader = () => Promise<Type<unknown>>;

export interface PanelLink {
  readonly label: string;
  readonly link: string;
}

export interface MenuLink extends PanelLink {
  readonly icon: ComponentLoader;
}

export interface ProjectRule {
  blocksChanges(project: Project): boolean;
}

/** Null leaves the failure to the panel's own texts. */
export interface FailureWording {
  worded(failure: Failure, translations: Translations): string | null;
}

/** Null leaves the entry to the panel's own texts. */
export interface AuditWording {
  readonly actions: readonly string[];
  action(name: string, translations: Translations): string | null;
  target(entry: AuditEntry, translations: Translations): AuditTarget | null;
}
