import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ProjectPermissions } from '@features/projects';
import { Environments } from '../data/environments';
import { ProvisionProgress } from '../data/provision-progress';
import type { Environment } from '../domain/environment.model';
import { DeleteEnvironmentCard } from '../ui/delete-environment-card';
import { ProvisionProgressModal } from '../ui/provision-progress-modal';
import { CustomDomainCard } from './custom-domain-card';
import { OdooImageCard } from './odoo-image-card';

@Component({
  selector: 'ds-env-settings-tab',
  imports: [
    RouterLink, TranslatePipe, DeleteEnvironmentCard, ProvisionProgressModal, CustomDomainCard,
    OdooImageCard,
  ],
  template: `
    <ds-provision-progress-modal [tracker]="removal" mode="delete" />
    @if (env(); as env) {
      <div class="space-y-4">
        <ds-odoo-image-card [projectId]="projectId()" [env]="env" />
        @if (env.mode === 'production') {
          <ds-custom-domain-card [env]="env" [projectId]="projectId()" />
          <div class="card">
            <div class="card-content flex flex-wrap items-center justify-between gap-3 p-5">
              <div class="min-w-0">
                <p class="text-sm font-medium text-foreground">{{ 'environments:workers.title' | translate }}</p>
                <p class="text-xs text-muted-foreground">{{ 'environments:workers.movedToResources' | translate }}</p>
              </div>
              <a class="btn-secondary shrink-0" [routerLink]="resourcesLink()">{{ 'environments:workers.goToResources' | translate }}</a>
            </div>
          </div>
        }
        @if (env.mode === 'development' && canDelete()) {
          <ds-delete-environment-card [name]="env.name" [deleting]="removing.isPending()" [(confirming)]="confirming" (confirmed)="remove(env)" />
        }
      </div>
    }
  `,
})
export class EnvSettingsTab {
  private readonly translations = inject(Translations);

  readonly env = input.required<Environment | null>();
  readonly projectId = input.required<string>();

  protected readonly removing = inject(Environments).remove(this.projectId);
  protected readonly removal = inject(ProvisionProgress).track();
  protected readonly canDelete = inject(ProjectPermissions).canWhenUnlocked('environment:delete', this.projectId);
  protected readonly confirming = signal(false);
  protected readonly resourcesLink = computed(() => `/projects/${this.projectId()}/resources`);

  protected remove(environment: Environment): void {
    this.removing.mutate(environment.id, {
      onSuccess: result => {
        this.confirming.set(false);
        this.removal.follow(result);
      },
      onError: error => toast.error(this.translations.translate('environments:settings.deleteFailed'), { description: error.message }),
    });
  }
}
