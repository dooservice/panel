import { Component, booleanAttribute, computed, effect, inject, input, output } from '@angular/core';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { RichText } from '@shared/ui/rich-text';
import { WizardNav } from '@shared/ui/wizard-nav';
import { WizardSteps } from '@shared/ui/wizard-steps';
import type { EnvWizard } from '../domain/env-wizard';
import type { Environment } from '../domain/environment.model';
import type { DataSource } from '../domain/wizard.model';
import { BranchPicker } from '../ui/branch-picker';
import { SettingsStep } from '../ui/settings-step';
import { DataSourceField } from './data-source-field';
import { ReviewStep } from './review-step';

/** Closing it starts the wizard over. */
@Component({
  selector: 'ds-env-wizard-dialog',
  imports: [
    BrnDialogContent, TranslatePipe, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, RichText,
    WizardNav, WizardSteps,
    BranchPicker, SettingsStep, DataSourceField, ReviewStep,
  ],
  template: `
    <ds-dialog [open]="open()" (closed)="closed.emit()">
      <ds-dialog-content *brnDialogContent class="sm:max-w-lg">
        <div dsDialogHeader>
          <h2 dsDialogTitle>{{ title() }}</h2>
          @if (descriptionKey(); as key) {
            <p dsDialogDescription [dsRichText]="key" [values]="descriptionValues()"></p>
          }
        </div>
        <div dsDialogBody class="space-y-5">
          <ds-wizard-steps [steps]="steps()" [current]="wizard().index()" (stepClick)="wizard().goTo($event)" />
          @switch (wizard().step()) {
            @case ('branch') {
              <ds-branch-picker
                [value]="wizard().draft().branch"
                [branches]="wizard().branches()"
                [usualSource]="usualSource()"
                (valueChange)="wizard().change({ branch: $event })"
              />
            }
            @case ('data') {
              <ds-data-source-field
                [env]="source()"
                [projectId]="projectId()"
                [sources]="sources()"
                [value]="wizard().draft().data"
                (valueChange)="wizard().change({ data: $event })"
              />
            }
            @case ('settings') {
              <ds-settings-step [wizard]="wizard()" />
            }
            @case ('review') {
              <ds-review-step
                [wizard]="wizard()"
                [source]="source()"
                [projectId]="projectId()"
                [usualSource]="usualSource()"
              />
            }
          }
        </div>
        <div dsDialogFooter class="block">
          <ds-wizard-nav
            [backLabel]="'environments:wizard.back' | translate"
            [nextLabel]="last() ? submitLabel() : ('environments:wizard.next' | translate)"
            [canBack]="wizard().index() > 0"
            [nextDisabled]="!wizard().canNext()"
            [loading]="last() && submitting()"
            (back)="wizard().back()"
            (next)="last() ? submitted.emit() : wizard().next()"
          />
        </div>
      </ds-dialog-content>
    </ds-dialog>
  `,
})
export class EnvWizardDialog {
  private readonly translations = inject(Translations);

  readonly open = input.required<boolean>();
  readonly title = input.required<string>();
  /** A rich text key, with `descriptionValues`. */
  readonly descriptionKey = input('');
  readonly descriptionValues = input<Record<string, string>>({});
  readonly wizard = input.required<EnvWizard>();
  /** The environment a copy starts from. */
  readonly source = input.required<Environment | null>();
  readonly projectId = input.required<string>();
  readonly sources = input.required<DataSource[]>();
  readonly usualSource = input.required<string>();
  readonly submitLabel = input.required<string>();
  readonly submitting = input(false, { transform: booleanAttribute });
  readonly submitted = output();
  readonly closed = output();

  protected readonly last = computed(() => this.wizard().step() === 'review');
  protected readonly steps = computed(() => this.wizard().steps().map(id => ({
    id, label: this.translations.translate(`environments:wizard.steps.${id}`),
  })));

  constructor() {
    effect(() => {
      if (!this.open()) {
        this.wizard().reset();
      }
    });
  }
}
