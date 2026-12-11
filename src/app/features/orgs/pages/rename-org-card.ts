import { Component, computed, inject, linkedSignal } from '@angular/core';
import { FormField, FormRoot, type TreeValidationResult, form, validateStandardSchema } from '@angular/forms/signals';
import { FieldSchemas } from '@core/forms/field-schemas';
import { ServerFieldErrors } from '@core/forms/server-field-errors';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ActiveOrganization } from '@core/session/active-organization';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { InputField } from '@shared/ui/input-field';
import { Organizations } from '../data/organizations';
import type { OrgNameValues } from '../domain/orgs.model';

@Component({
  selector: 'ds-rename-org-card',
  imports: [FormField, FormRoot, TranslatePipe, FieldErrorPipe, Button, Input, InputField],
  template: `
    <div class="card">
      <div class="card-content p-5">
        <p class="mb-1 text-sm font-semibold">{{ 'orgs:settings.name' | translate }}</p>
        <p class="mb-3 text-xs text-muted-foreground">{{ 'orgs:settings.nameHint' | translate }}</p>

        <form class="flex flex-wrap items-start gap-2" [formRoot]="form">
          <ds-input-field class="min-w-[16rem] flex-1" [error]="form.name | fieldError">
            <input dsInput [attr.aria-label]="'orgs:settings.name' | translate" [formField]="form.name" />
          </ds-input-field>
          <button dsButton type="submit" [loading]="rename.isPending()" [disabled]="!canSave()">{{ 'orgs:settings.save' | translate }}</button>
        </form>

        @if (rename.isSuccess()) {
          <p class="mt-2 text-sm text-emerald-700">{{ 'orgs:settings.saved' | translate }}</p>
        }
        @if (failed()) {
          <p class="mt-2 text-sm text-red-600">{{ 'orgs:settings.saveFailed' | translate }}</p>
        }
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class RenameOrgCard {
  private readonly schemas = inject(FieldSchemas);
  private readonly serverErrors = inject(ServerFieldErrors);
  private readonly organization = inject(ActiveOrganization);

  protected readonly rename = inject(Organizations).rename();
  private readonly currentName = computed(() => this.organization.current()?.name ?? '');
  private readonly value = linkedSignal<OrgNameValues>(() => ({ name: this.currentName() }));

  protected readonly form = form(this.value, path => {
    validateStandardSchema(path.name, this.schemas.displayName);
  }, {
    submission: { action: () => this.save() },
  });

  protected readonly canSave = computed(() => {
    const name = this.value().name.trim();
    return name !== '' && name !== this.currentName();
  });
  protected readonly failed = computed(() => this.rename.isError() && this.form.name().errors().length === 0);

  private async save(): Promise<TreeValidationResult> {
    try {
      await this.rename.mutateAsync(this.value().name.trim());
      return undefined;
    } catch (error) {
      return this.serverErrors.of(error, this.form);
    }
  }
}
