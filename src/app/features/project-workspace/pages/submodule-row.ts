import { Component, booleanAttribute, computed, inject, input, output, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideChevronDown, lucideCircleCheck, lucideExternalLink, lucideGlobe, lucideKeyRound, lucideLock, lucideRefreshCw, lucideTrash,
  lucideTriangleAlert,
} from '@ng-icons/lucide';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Badge } from '@shared/ui/badge';
import { Button } from '@shared/ui/button';
import { Submodules } from '../data/submodules';
import { DeploymentFacts } from '@features/environments';
import { LONG_SHA } from '../domain/constants';
import type { Submodule, SubmoduleFact } from '../domain/submodule.model';
import { DeployKeyFields } from '../ui/deploy-key-fields';
import { SubmoduleNotice } from '../ui/submodule-notice';

/** The confirmation of an update asked for it is projected under the row. */
@Component({
  selector: 'ds-submodule-row',
  imports: [NgIcon, TranslatePipe, Badge, Button, DeployKeyFields, SubmoduleNotice],
  viewProviders: [provideIcons({
    lucideChevronDown, lucideCircleCheck, lucideExternalLink, lucideGlobe, lucideKeyRound, lucideLock, lucideRefreshCw, lucideTrash,
    lucideTriangleAlert,
  })],
  templateUrl: './submodule-row.html',
  host: { class: 'block border-b border-border/60 last:border-0', '[class]': "open() ? 'bg-muted/30' : ''" },
})
export class SubmoduleRow {
  private readonly translations = inject(Translations);
  private readonly dates = inject(DateFormats);
  private readonly submodules = inject(Submodules);

  readonly projectId = input.required<string>();
  readonly environmentId = input.required<string>();
  readonly submodule = input.required<Submodule>();
  readonly busy = input(false, { transform: booleanAttribute });
  readonly checking = input(false, { transform: booleanAttribute });
  readonly canManage = input(false, { transform: booleanAttribute });
  readonly update = output();
  readonly started = output<string>();

  protected readonly removal = this.submodules.remove(this.projectId, this.environmentId);
  protected readonly keyInstall = this.submodules.installKey(this.projectId, this.environmentId);
  protected readonly open = signal(false);
  protected readonly removing = signal(false);

  protected readonly loaded = computed(() => this.submodule().state === 'loaded');
  protected readonly apart = computed(() => this.submodule().on_github !== 'declared');
  protected readonly github = computed(() => `https://github.com/${this.submodule().name}`);
  protected readonly pasteKey = computed(() => {
    const { read_with, key_installed, public_key } = this.submodule();
    return read_with === 'deploy_key' && !key_installed && Boolean(public_key);
  });
  protected readonly facts = computed<SubmoduleFact[]>(() => {
    const submodule = this.submodule();
    const text = (key: string) => this.translations.translate(`projects:submodules.${key}`);
    return [
      { label: text('path'), value: submodule.path, mono: true },
      { label: text('url'), value: submodule.repo_url, mono: true },
      { label: text('branch'), value: submodule.branch || '—', mono: true },
      {
        label: text('commit'),
        value: submodule.commit ? submodule.commit.slice(0, LONG_SHA) : '—',
        mono: true,
        href: submodule.commit ? `${this.github()}/commit/${submodule.commit}` : undefined,
      },
      { label: text('readWith.label'), value: text(`readWith.${submodule.read_with}`), mono: false },
      {
        label: text('syncedAt'),
        value: submodule.synced_at ? this.dates.relative(submodule.synced_at) : text('neverSynced'),
        mono: false,
      },
    ];
  });
  protected readonly shortCommit = computed(() => (this.submodule().commit ? DeploymentFacts.shortSha(this.submodule().commit) : '—'));

  protected installKey(): void {
    this.keyInstall.mutate(this.submodule().id, { onError: error => this.submodules.showFailure('keyFailed', error) });
  }

  protected remove(): void {
    this.removal.mutate(this.submodule().id, {
      onSuccess: job => {
        this.removing.set(false);
        this.started.emit(job.job_id);
      },
      onError: error => this.submodules.showFailure('removeFailed', error),
    });
  }
}
