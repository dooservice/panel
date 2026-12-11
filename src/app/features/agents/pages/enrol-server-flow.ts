import { Component, inject, output, signal } from '@angular/core';
import { FormField, FormRoot, type TreeValidationResult, form } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideServer, lucideTriangleAlert } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ActiveOrganization } from '@core/session/active-organization';
import { Button } from '@shared/ui/button';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { Input } from '@shared/ui/input';
import { Enrollment } from '../data/enrollment';
import type { IssuedEnrollmentToken } from '../domain/enrollment.model';
import { InstallInstructions } from '../ui/install-instructions';

@Component({
  selector: 'ds-enrol-server-flow',
  imports: [
    FormField, FormRoot, NgIcon, TranslatePipe, Button, DialogBody, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
    Input, InstallInstructions,
  ],
  viewProviders: [provideIcons({ lucideServer, lucideTriangleAlert })],
  template: `
    @if (issued(); as token) {
      <div dsDialogHeader>
        <h2 dsDialogTitle>{{ 'agents:enrol.readyTitle' | translate }}</h2>
        <p dsDialogDescription>{{ 'agents:enrol.readyDescription' | translate }}</p>
      </div>
      <div dsDialogBody class="space-y-4">
        <div class="rounded-lg border border-amber-300 bg-amber-50 p-3">
          <p class="flex items-start gap-2 text-xs text-amber-900">
            <ng-icon name="lucideTriangleAlert" size="1rem" class="mt-px shrink-0" />
            <span>{{ 'agents:enrol.onceWarning' | translate }}</span>
          </p>
        </div>
        <ds-install-instructions [token]="token.token" />
      </div>
      <div dsDialogFooter>
        <button dsButton type="button" (click)="done.emit()">{{ 'agents:enrol.done' | translate }}</button>
      </div>
    } @else {
      <div dsDialogHeader>
        <h2 dsDialogTitle>{{ 'agents:enrol.title' | translate }}</h2>
        <p dsDialogDescription>{{ 'agents:enrol.description' | translate }}</p>
      </div>
      <form [formRoot]="labelForm">
        <div dsDialogBody class="space-y-4">
          @if (allowed()) {
            <p class="text-xs text-muted-foreground">{{ 'agents:enrol.joining' | translate: { org: organization.current()?.name } }}</p>
            <label class="block space-y-1.5">
              <span class="text-sm font-medium">{{ 'agents:enrol.label' | translate }}</span>
              <input dsInput [placeholder]="'agents:enrol.labelPlaceholder' | translate" [formField]="labelForm.label" />
              <span class="text-xs text-muted-foreground">{{ 'agents:enrol.labelHint' | translate }}</span>
            </label>
          } @else {
            <p class="text-sm text-muted-foreground">{{ 'agents:enrol.needAdmin' | translate }}</p>
          }

          @if (issuing.isError()) {
            <p class="text-sm text-red-600">{{ 'agents:enrol.failed' | translate }}</p>
          }
        </div>
        <div dsDialogFooter>
          <button dsButton variant="outline" type="button" (click)="done.emit()">{{ 'common:cancel' | translate }}</button>
          <button dsButton type="submit" [loading]="issuing.isPending()" [disabled]="!allowed()">
            <ng-icon name="lucideServer" size="1rem" />
            {{ 'agents:enrol.issue' | translate }}
          </button>
        </div>
      </form>
    }
  `,
  host: { class: 'contents' },
})
export class EnrolServerFlow {
  protected readonly organization = inject(ActiveOrganization);

  readonly done = output();

  protected readonly issuing = inject(Enrollment).issue();
  protected readonly issued = signal<IssuedEnrollmentToken | null>(null);
  private readonly values = signal({ label: '' });
  protected readonly labelForm = form(this.values, { submission: { action: () => this.issue() } });
  protected readonly allowed = this.organization.canManage;

  private async issue(): Promise<TreeValidationResult> {
    this.issuing.mutate(this.values().label.trim(), { onSuccess: token => this.issued.set(token) });
    return undefined;
  }
}
