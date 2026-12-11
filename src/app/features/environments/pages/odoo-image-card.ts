import { Component, computed, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePackageCheck } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Jobs, JobStatus } from '@features/jobs';
import { ProjectPermissions } from '@features/projects';
import { Button } from '@shared/ui/button';
import { Environments } from '../data/environments';
import { ProjectServers } from '../data/project-servers';
import { ProvisionProgress } from '../data/provision-progress';
import type { Environment } from '../domain/environment.model';

const RENEW_IMAGE_KIND = 'env.renew_image';

@Component({
  selector: 'ds-odoo-image-card',
  imports: [NgIcon, TranslatePipe, Button],
  viewProviders: [provideIcons({ lucidePackageCheck })],
  template: `
    @if (image(); as image) {
      <div class="card">
        <div class="card-content flex flex-wrap items-center justify-between gap-3 px-5 py-3">
          <p class="flex min-w-0 items-center gap-2 text-sm" [attr.title]="image.pending ? ('environments:image.when' | translate) : null">
            <ng-icon name="lucidePackageCheck" size="1rem" class="shrink-0 text-muted-foreground" />
            {{ line() | translate: lineValues() }}
          </p>
          @if (image.pending && canOperate()) {
            <button dsButton variant="outline" type="button" [loading]="busy()" (click)="start()">
              {{ (image.rejected ? 'environments:image.retry' : 'environments:image.now') | translate }}
            </button>
          }
        </div>
      </div>
    }
  `,
  host: { class: 'block' },
})
export class OdooImageCard {
  private readonly translations = inject(Translations);
  private readonly failures = inject(FailureTexts);
  private readonly jobs = inject(Jobs);

  readonly projectId = input.required<string>();
  readonly env = input.required<Environment>();

  protected readonly canOperate = inject(ProjectPermissions).can('environment:operate', this.projectId);
  private readonly renew = inject(Environments).renewImage(this.projectId);
  protected readonly image = inject(ProjectServers).odooImage(this.projectId, () => this.env().id, () => this.env().odoo_version);
  private readonly renewal = inject(ProvisionProgress).track();
  private readonly underway = computed(() => (this.jobs.open.data() ?? []).some(item =>
    item.kind === RENEW_IMAGE_KIND && item.environment_id === this.env().id && JobStatus.isRunning(item)));
  protected readonly busy = computed(() =>
    this.renew.isPending() || this.renewal.state().status === 'running' || this.underway());
  protected readonly line = computed(() => {
    const image = this.image();
    if (image?.rejected) {
      return 'environments:image.rejected';
    }
    return image?.pending ? 'environments:image.available' : 'environments:image.current';
  });
  protected readonly lineValues = computed(() => ({
    version: this.env().odoo_version, current: this.image()?.current ?? '', available: this.image()?.pinned ?? '',
  }));

  protected start(): void {
    if (this.busy()) {
      return;
    }
    this.renew.mutate(this.env().id, {
      onSuccess: dispatched => {
        this.renewal.follow(dispatched);
        toast(this.translations.translate('environments:image.requested'), {
          description: this.translations.translate('environments:image.requestedDetail'),
        });
      },
      onError: error => toast.error(this.translations.translate('environments:image.failed'), {
        description: this.failures.messageOf(error, error.message),
      }),
    });
  }
}
