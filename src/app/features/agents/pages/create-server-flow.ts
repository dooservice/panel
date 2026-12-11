import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ActiveOrganization } from '@core/session/active-organization';
import { Button } from '@shared/ui/button';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { Spinner } from '@shared/ui/spinner';
import { Clouds } from '../data/clouds';
import type { CloudName } from '../domain/cloud.model';
import { CloudPicker } from '../ui/cloud-picker';
import { CloudKeyForm } from './cloud-key-form';
import { MachinePicker } from './machine-picker';

@Component({
  selector: 'ds-create-server-flow',
  imports: [
    TranslatePipe, Button, DialogBody, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Spinner, CloudPicker,
    CloudKeyForm, MachinePicker,
  ],
  template: `
    <div dsDialogHeader>
      <h2 dsDialogTitle>{{ 'agents:create.title' | translate }}</h2>
      <p dsDialogDescription>{{ 'agents:create.description' | translate }}</p>
    </div>

    @if (!allowed()) {
      <div dsDialogBody>
        <p class="text-sm text-muted-foreground">{{ 'agents:enrol.needAdmin' | translate }}</p>
      </div>
      <div dsDialogFooter>
        <button dsButton type="button" (click)="done.emit()">{{ 'agents:enrol.done' | translate }}</button>
      </div>
    } @else if (overview.isPending()) {
      <div dsDialogBody class="flex justify-center py-10">
        <svg dsSpinner class="h-5 w-5 text-muted-foreground" />
      </div>
    } @else if (cloud(); as chosenCloud) {
      @if (connected()) {
        <ds-machine-picker [cloud]="chosenCloud" (back)="cloud.set(null)" (done)="done.emit()" />
      } @else {
        <ds-cloud-key-form [cloud]="chosenCloud" dialog (back)="cloud.set(null)" />
      }
    } @else {
      <ds-cloud-picker [clouds]="overview.data()?.clouds ?? []" (pick)="cloud.set($event)" (cancelled)="done.emit()" />
    }
  `,
  host: { class: 'contents' },
})
export class CreateServerFlow {
  private readonly organization = inject(ActiveOrganization);

  readonly chosen = input<CloudName | null>(null);
  readonly done = output();

  protected readonly overview = inject(Clouds).overview();
  protected readonly cloud = linkedSignal(() => this.chosen());
  protected readonly allowed = this.organization.canManage;
  protected readonly connected = computed(() =>
    this.overview.data()?.credentials.some(credential => credential.cloud === this.cloud()) ?? false);
}
