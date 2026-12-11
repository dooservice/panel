import { Component, booleanAttribute, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { ConsoleNotice } from '../domain/console.model';
import { PRODUCTION_CAPABILITY } from '../domain/constants';
import type { Environment } from '../domain/environment.model';
import { ProductionCopyNotice } from '../ui/production-copy-notice';
import { TabNotice } from '../ui/tab-notice';
import { ConsoleSession } from './console-session';

/** Wrap it in `@defer` so xterm loads lazily. */
@Component({
  selector: 'ds-env-console-tab',
  imports: [TranslatePipe, ProductionCopyNotice, TabNotice, ConsoleSession],
  template: `
    @if (env() && production() && !canProduction()) {
      <ds-production-copy-notice [canCopy]="canCopy()" [copying]="copying()" (copyRequested)="copyRequested.emit()" />
    } @else if (notice(); as notice) {
      <ds-tab-notice>{{ 'environments:' + notice.key | translate: notice.values }}</ds-tab-notice>
    } @else {
      @for (sessionEnvId of session(); track sessionEnvId) {
        <ds-console-session [projectId]="projectId()" [environmentId]="sessionEnvId" [production]="production()" />
      }
    }
  `,
})
export class EnvConsoleTab {
  readonly env = input.required<Environment | null>();
  readonly projectId = input.required<string>();
  readonly capabilities = input.required<string[]>();
  readonly canProduction = input(false, { transform: booleanAttribute });
  readonly canCopy = input(false, { transform: booleanAttribute });
  readonly copying = input(false, { transform: booleanAttribute });
  readonly copyRequested = output();

  protected readonly production = computed(() => this.env()?.mode === 'production');
  protected readonly notice = computed<ConsoleNotice | null>(() => {
    const env = this.env();
    if (!env) {
      return { key: 'selectFirst' };
    }
    if (env.runtime_state !== 'running') {
      return { key: 'console.mustBeRunning' };
    }
    if (this.production() && !this.capabilities().includes(PRODUCTION_CAPABILITY)) {
      return { key: 'console.productionNotYet' };
    }
    if (!this.capabilities().includes(`operator/${env.odoo_version}`)) {
      return { key: 'console.notReady', values: { version: env.odoo_version } };
    }
    return null;
  });
  /** The environment the session is for, as a one-item list: another environment draws a new session. */
  protected readonly session = computed(() => [this.env()?.id ?? '']);
}
