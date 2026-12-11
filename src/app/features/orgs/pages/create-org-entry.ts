import { Component, type ElementRef, effect, inject, output, signal, viewChild } from '@angular/core';
import { FormField, FormRoot, type TreeValidationResult, form, validateStandardSchema } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { FieldSchemas } from '@core/forms/field-schemas';
import { ServerFieldErrors } from '@core/forms/server-field-errors';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { InputField } from '@shared/ui/input-field';
import { Organizations } from '../data/organizations';
import type { OrgNameValues } from '../domain/orgs.model';

/**
 * The switcher's last entry: a button that opens, in place, the form creating an organization.
 * It is not a menu item, so choosing it keeps the menu open; hovering takes the focus, and its highlight, from the menu.
 */
@Component({
  selector: 'ds-create-org-entry',
  imports: [FormField, FormRoot, NgIcon, TranslatePipe, FieldErrorPipe, Button, Input, InputField],
  viewProviders: [provideIcons({ lucidePlus })],
  template: `
    @if (creating()) {
      <form class="flex flex-col gap-2 p-1" [formRoot]="createForm" (keydown)="$event.stopPropagation()">
        <ds-input-field [error]="createForm.name | fieldError">
          <input
            #nameInput
            dsInput
            [attr.aria-label]="'orgs:create.new' | translate"
            [placeholder]="'orgs:create.namePlaceholder' | translate"
            [formField]="createForm.name"
          />
        </ds-input-field>
        <div class="flex gap-2">
          <button dsButton variant="outline" type="button" class="w-full" (click)="creating.set(false)">{{ 'common:cancel' | translate }}</button>
          <button dsButton type="submit" class="w-full" [loading]="create.isPending()">{{ 'orgs:create.action' | translate }}</button>
        </div>
      </form>
    } @else {
      <button
        #entry
        type="button"
        class="relative flex w-full cursor-pointer select-none items-center font-medium px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground"
        (mouseenter)="entry.focus()"
        (click)="creating.set(true)"
      >
        <ng-icon name="lucidePlus" size="1rem" class="mr-2 shrink-0" />
        {{ 'orgs:create.new' | translate }}
      </button>
    }
  `,
})
export class CreateOrgEntry {
  private readonly schemas = inject(FieldSchemas);
  private readonly serverErrors = inject(ServerFieldErrors);

  readonly created = output<string>();

  protected readonly create = inject(Organizations).create();
  protected readonly creating = signal(false);
  private readonly values = signal<OrgNameValues>({ name: '' });
  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');

  protected readonly createForm = form(this.values, path => {
    validateStandardSchema(path.name, this.schemas.displayName);
  }, {
    submission: { action: () => this.save() },
  });

  constructor() {
    effect(() => this.nameInput()?.nativeElement.focus());
  }

  private async save(): Promise<TreeValidationResult> {
    try {
      const org = await this.create.mutateAsync(this.values().name.trim());
      this.created.emit(org.id);
      return undefined;
    } catch (error) {
      return this.serverErrors.of(error, this.createForm);
    }
  }
}
