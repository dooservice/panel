import { Component, computed, inject, input, signal } from '@angular/core';
import { FormField, FormRoot, form, required, validate } from '@angular/forms/signals';
import { toast } from '@spartan-ng/brain/sonner';
import { TextRules } from '@core/forms/text-rules';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ProjectPermissions } from '@features/projects';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';
import { Button } from '@shared/ui/button';
import { CustomDomains } from '../data/custom-domains';
import { DOMAIN_STEPS } from '../domain/constants';
import type { Environment } from '../domain/environment.model';
import { DomainStatusBadge } from '../ui/domain-status-badge';

@Component({
  selector: 'ds-custom-domain-card',
  imports: [
    FormField, FormRoot, TranslatePipe, FieldErrorPipe, Button, DomainStatusBadge,
  ],
  template: `
    <div class="card">
      <div class="card-header">
        <div class="flex items-center justify-between">
          <h3 class="card-title text-base">{{ 'environments:domain.title' | translate }}</h3>
          @if (custom(); as custom) {
            <ds-domain-status-badge [status]="custom.status" />
          }
        </div>
      </div>
      <div class="card-content space-y-4">
        @if (custom(); as custom) {
          <div class="space-y-3">
            <p class="text-sm font-medium text-foreground dark:text-zinc-100">{{ custom.domain }}</p>
            @if (custom.status !== 'verified') {
              <div class="rounded-md border border-border dark:border-zinc-700 bg-muted dark:bg-zinc-800 p-4 space-y-3">
                <p class="text-sm font-medium text-foreground dark:text-zinc-300">{{ 'environments:domain.dnsRecord' | translate }}</p>
                <div class="grid grid-cols-3 gap-3">
                  @for (record of records(); track record.label) {
                    <div class="space-y-1">
                      <p class="text-xs font-medium text-muted-foreground dark:text-zinc-400">{{ record.label | translate }}</p>
                      <div class="rounded border border-border dark:border-zinc-700 bg-card dark:bg-zinc-900 px-2.5 py-1.5">
                        <span class="text-xs text-foreground dark:text-zinc-200 break-all">{{ record.value }}</span>
                      </div>
                    </div>
                  }
                </div>
              </div>
            } @else {
              <div class="rounded-md border border-brand-teal/20 bg-brand-teal-light px-3 py-2">
                <p class="text-xs text-brand-teal dark:text-teal-300">{{ 'environments:domain.domainActive' | translate }}</p>
              </div>
            }
            @if (custom.status === 'failed' && custom.verification_error) {
              <p
                class="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-md px-3 py-2"
              >
                {{ custom.verification_error }}
              </p>
            }
            <div class="flex items-center gap-2 pt-1">
              @if (custom.status !== 'verified') {
                <button dsButton variant="outline" type="button" [loading]="verifying.isPending()" (click)="verify()">
                  {{ 'environments:domain.verify' | translate }}
                </button>
              }
              @if (canManage()) {
                <button dsButton variant="destructive" type="button" [loading]="removing.isPending()" (click)="remove()">
                  {{ 'environments:domain.remove' | translate }}
                </button>
              }
            </div>
          </div>
        } @else if (canManage()) {
          <div class="space-y-4">
            <div class="rounded-md border border-brand-orange/10 bg-brand-orange-light p-4 space-y-3">
              <p class="text-xs font-semibold text-brand-orange-dark dark:text-orange-300 uppercase tracking-wide">
                {{ 'environments:domain.howTo' | translate }}
              </p>
              <ol class="space-y-2">
                @for (step of steps; track step; let index = $index) {
                  <li class="flex gap-2.5 text-xs text-brand-orange-dark dark:text-orange-300">
                    <span
                      class="flex-none flex items-center justify-center h-4 w-4 rounded-full bg-brand-orange-light text-brand-orange-dark dark:text-orange-300 font-bold text-[10px]"
                    >{{ index + 1 }}</span>
                    {{ 'environments:' + step | translate }}
                  </li>
                }
              </ol>
            </div>
            <form [formRoot]="domainForm" class="flex gap-2">
              <div class="flex-1">
                <input
                  type="text"
                  placeholder="odoo.mycompany.com"
                  class="w-full h-9 rounded-md border border-border dark:border-zinc-700 bg-card dark:bg-zinc-800 px-3 text-sm text-foreground dark:text-zinc-100 placeholder:text-muted-foreground dark:placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-transparent"
                  [formField]="domainForm.domain"
                />
                @if (domainForm.domain | fieldError; as error) {
                  <p class="text-xs text-red-600 mt-1">{{ error }}</p>
                }
              </div>
              <button dsButton type="submit" [loading]="setting.isPending()">{{ 'environments:domain.addDomain' | translate }}</button>
            </form>
          </div>
        } @else {
          <p class="py-6 text-center text-sm text-muted-foreground dark:text-zinc-400">{{ 'environments:domain.noneConfigured' | translate }}</p>
        }
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class CustomDomainCard {
  private readonly translations = inject(Translations);
  private readonly domains = inject(CustomDomains);

  readonly env = input.required<Environment>();
  readonly projectId = input.required<string>();

  protected readonly steps = DOMAIN_STEPS;
  protected readonly canManage = inject(ProjectPermissions).can('domain:manage', this.projectId);
  protected readonly setting = this.domains.set(this.projectId);
  protected readonly removing = this.domains.remove(this.projectId);
  protected readonly verifying = this.domains.verify(this.projectId);
  protected readonly custom = computed(() => this.env().config.custom_domain ?? null);
  protected readonly records = computed(() => [
    { label: 'environments:domain.type', value: 'CNAME' },
    { label: 'environments:domain.name', value: this.custom()?.domain ?? '' },
    { label: 'environments:domain.target', value: this.custom()?.expected_target ?? '' },
  ]);
  private readonly values = signal({ domain: '' });
  protected readonly domainForm = form(this.values, path => {
    required(path.domain);
    validate(path.domain, ({ value }) => (TextRules.isDomain(value())
      ? undefined
      : { kind: 'domain', message: this.translations.translate('environments:domain.validDomainError') }));
  }, {
    submission: { action: () => this.add() },
  });

  protected verify(): void {
    this.verifying.mutate(this.env().id, {
      onError: error => toast.error(this.translations.translate('environments:domain.verifyFailed'), { description: error.message }),
    });
  }

  protected remove(): void {
    this.removing.mutate(this.env().id, {
      onError: error => toast.error(this.translations.translate('environments:domain.removeFailed'), { description: error.message }),
    });
  }

  private async add(): Promise<undefined> {
    try {
      await this.setting.mutateAsync({ envId: this.env().id, domain: this.values().domain });
      this.domainForm().reset({ domain: '' });
    } catch (error) {
      toast.error(this.translations.translate('environments:domain.addFailed'), { description: error instanceof Error ? error.message : '' });
    }
    return undefined;
  }
}
