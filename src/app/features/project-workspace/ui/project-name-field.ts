import { Component, booleanAttribute, computed, input } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { NAME_CHECK_MIN_LENGTH } from '@features/projects';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';
import { ProjectNameText } from '../domain/project-name-text';

@Component({
  selector: 'ds-project-name-field',
  imports: [TranslatePipe, FieldErrorPipe],
  template: `
    @let error = field() | fieldError;
    <div class="space-y-1.5">
      <label for="name" class="text-sm font-medium text-foreground">{{ 'projects:createForm.projectName' | translate }}</label>
      <input
        #nameInput
        id="name"
        type="text"
        placeholder="my-odoo-project"
        class="h-9 w-full rounded-md border bg-card px-3 text-sm text-foreground transition placeholder:text-muted-foreground focus:border-transparent focus:outline-none focus:ring-2 focus:ring-brand-teal"
        [class.border-red-300]="error || taken()"
        [class.border-border]="!error && !taken()"
        [value]="name()"
        (input)="type(nameInput.value)"
        (blur)="field()().markAsTouched()"
      />
      @if (taken()) {
        <p class="text-xs text-red-600">{{ 'projects:createForm.nameTaken' | translate }}</p>
      } @else if (error) {
        <p class="text-xs text-red-600">{{ error }}</p>
      } @else if (checking() && name().length >= minLength) {
        <p class="text-xs text-muted-foreground">{{ 'projects:createForm.checkingName' | translate }}</p>
      } @else if (available() === true) {
        <p class="text-xs text-emerald-600">{{ 'projects:createForm.nameAvailable' | translate }}</p>
      }
      <p class="text-xs text-muted-foreground">{{ 'projects:createForm.projectNameHelper' | translate }}</p>
    </div>
  `,
  host: { class: 'block' },
})
export class ProjectNameField {
  readonly field = input.required<FieldTree<string>>();
  /** Whether the name is free where the project would go; undefined until it is checked. */
  readonly available = input<boolean>();
  readonly checking = input(false, { transform: booleanAttribute });

  protected readonly minLength = NAME_CHECK_MIN_LENGTH;
  protected readonly name = computed(() => this.field()().value());
  protected readonly taken = computed(() => this.available() === false);

  protected type(typed: string): void {
    const state = this.field()();
    state.value.set(ProjectNameText.normalize(typed));
    state.markAsTouched();
  }
}
