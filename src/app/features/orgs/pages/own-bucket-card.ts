import { Component, computed, inject, input, signal } from '@angular/core';
import { FormField, FormRoot, form, validateStandardSchema } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHardDrive, lucideTriangleAlert } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureToast } from '@core/http/failure-toast';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';
import { Badge } from '@shared/ui/badge';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { InputField } from '@shared/ui/input-field';
import { OrgStorage } from '../data/org-storage';
import { DEFAULT_STORAGE_REGION } from '../domain/constants';
import type { BackupStorage, StorageValues } from '../domain/storage.model';
import { StorageSchemas } from '../domain/storage-schemas';

@Component({
  selector: 'ds-own-bucket-card',
  imports: [
    FormField, FormRoot, NgIcon, TranslatePipe, FieldErrorPipe, Badge, Button,
    Input, InputField,
  ],
  viewProviders: [provideIcons({ lucideHardDrive, lucideTriangleAlert })],
  template: `
    <div class="card">
      <div class="card-header flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between">
        <div class="space-y-1">
          <h3 class="card-title flex items-center gap-2 font-sans text-base font-semibold">
            <ng-icon name="lucideHardDrive" size="1rem" />
            {{ 'orgs:backupStorage.ownBucket' | translate }}
            <ds-badge [variant]="own() ? 'success' : 'muted'">
              {{ (own() ? 'orgs:backupStorage.configured' : 'orgs:backupStorage.notConfigured') | translate }}
            </ds-badge>
          </h3>
          <p class="card-description">{{ 'orgs:backupStorage.ownBucketHint' | translate }}</p>
        </div>
        @if (!editing()) {
          <button dsButton variant="outline" type="button" class="shrink-0" (click)="editing.set(true)">
            {{ (own() ? 'orgs:backupStorage.replace' : 'orgs:backupStorage.configure') | translate }}
          </button>
        }
      </div>

      @if (own() && !editing()) {
        <div class="card-content flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <dl class="grid flex-1 gap-4 text-sm sm:grid-cols-4">
            @for (fact of facts(); track fact.label) {
              <div class="min-w-0">
                <dt class="text-xs text-muted-foreground">{{ fact.label | translate }}</dt>
                <dd class="mt-1 truncate font-mono text-sm">{{ fact.value }}</dd>
              </div>
            }
          </dl>
          <button dsButton variant="outline" type="button" [loading]="forget.isPending()" (click)="forget.mutate()">
            {{ 'orgs:backupStorage.remove' | translate }}
          </button>
        </div>
      }

      @if (editing()) {
        <form [formRoot]="storageForm">
          <div class="card-content space-y-4">
            <ds-input-field for="endpoint" [label]="'orgs:backupStorage.endpoint' | translate" [error]="storageForm.endpoint | fieldError">
              <input dsInput id="endpoint" placeholder="https://s3.amazonaws.com" [formField]="storageForm.endpoint" />
            </ds-input-field>
            <div class="grid gap-4 sm:grid-cols-2">
              <ds-input-field for="bucket" [label]="'orgs:backupStorage.bucket' | translate" [error]="storageForm.bucket | fieldError">
                <input dsInput id="bucket" [formField]="storageForm.bucket" />
              </ds-input-field>
              <ds-input-field for="region" [label]="'orgs:backupStorage.region' | translate" [error]="storageForm.region | fieldError">
                <input dsInput id="region" [formField]="storageForm.region" />
              </ds-input-field>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <ds-input-field for="access_key" [label]="'orgs:backupStorage.accessKey' | translate" [error]="storageForm.access_key | fieldError">
                <input dsInput id="access_key" [formField]="storageForm.access_key" />
              </ds-input-field>
              <ds-input-field for="secret_key" [label]="'orgs:backupStorage.secretKey' | translate" [error]="storageForm.secret_key | fieldError">
                <input dsInput id="secret_key" type="password" [formField]="storageForm.secret_key" />
              </ds-input-field>
            </div>
            <p class="flex items-start gap-2 rounded-sm border border-amber-500/40 bg-amber-500/5 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
              <ng-icon name="lucideTriangleAlert" size="0.875rem" class="mt-0.5 shrink-0" />
              {{ 'orgs:backupStorage.secretWarning' | translate }}
            </p>
          </div>
          <div class="card-footer justify-end gap-2">
            <button dsButton variant="outline" type="button" (click)="editing.set(false)">{{ 'orgs:backupStorage.cancel' | translate }}</button>
            <button dsButton type="submit" [loading]="save.isPending()">{{ 'orgs:backupStorage.save' | translate }}</button>
          </div>
        </form>
      }
    </div>
  `,
  host: { class: 'block' },
})
export class OwnBucketCard {
  private readonly schemas = inject(StorageSchemas);
  private readonly failureToast = inject(FailureToast);
  private readonly translations = inject(Translations);
  private readonly orgStorage = inject(OrgStorage);

  readonly storage = input.required<BackupStorage>();

  protected readonly save = this.orgStorage.save();
  protected readonly forget = this.orgStorage.forget();
  protected readonly editing = signal(false);
  protected readonly own = computed(() => this.storage().own_storage);
  protected readonly facts = computed(() => {
    const own = this.own();
    return own ? [
      { label: 'orgs:backupStorage.endpoint', value: own.endpoint },
      { label: 'orgs:backupStorage.bucket', value: own.bucket },
      { label: 'orgs:backupStorage.region', value: own.region },
      { label: 'orgs:backupStorage.accessKey', value: `••••${own.access_key_hint}` },
    ] : [];
  });

  private readonly values = signal<StorageValues>({
    endpoint: '', access_key: '', secret_key: '', bucket: '', region: DEFAULT_STORAGE_REGION,
  });

  protected readonly storageForm = form(this.values, path => {
    validateStandardSchema(path.endpoint, this.schemas.endpoint);
    validateStandardSchema(path.access_key, this.schemas.accessKey);
    validateStandardSchema(path.secret_key, this.schemas.secretKey);
    validateStandardSchema(path.bucket, this.schemas.bucket);
    validateStandardSchema(path.region, this.schemas.region);
  }, {
    submission: { action: async () => this.saveBucket() },
  });

  private saveBucket(): void {
    const values = this.values();
    this.save.mutate(values, {
      onSuccess: () => {
        this.storageForm().reset({ ...values, secret_key: '' });
        this.editing.set(false);
        toast(this.translations.translate('orgs:backupStorage.saved'));
      },
      onError: error => this.failureToast.show('orgs:backupStorage.saveFailed', error),
    });
  }
}
