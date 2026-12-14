/**
 * What a build adds to the panel, by replacing this file with one that exports the same
 * constants. This one adds nothing.
 */
import type { Routes } from '@angular/router';
import type {
  AuditWording, ComponentLoader, FailureWording, MenuLink, PanelLink, ProjectRule,
} from './extension.model';

/** Extra text files under locales/<language>/panel/. */
export const TEXT_NAMESPACES: readonly string[] = [];

export const MEMBER_ROUTES: Routes = [];

export const DASHBOARD_ROUTES: Routes = [];

export const SHELL_BANNER: ComponentLoader | null = null;

/** Shown to those who manage the organization. */
export const ORG_MENU_ITEMS: readonly MenuLink[] = [];

export const ORG_SETTINGS_CARDS: readonly ComponentLoader[] = [];

/** Offered on a backup location not in use, to those who manage the organization. */
export const STORAGE_OFFER: PanelLink | null = null;

/** Drawn next to a project's name, with the project as its `project` input. */
export const PROJECT_BADGE: ComponentLoader | null = null;

/** Called while a project's page is built, so the rule may inject what it reads. */
export const PROJECT_RULE: (() => ProjectRule) | null = null;

export const FAILURE_WORDING: FailureWording | null = null;

export const AUDIT_WORDING: AuditWording | null = null;
