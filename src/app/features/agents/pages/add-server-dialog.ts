import { Component, model, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCloud, lucideServer } from '@ng-icons/lucide';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { CreateServerDialog } from './create-server-dialog';
import { EnrolServerFlow } from './enrol-server-flow';

type AddRoute = 'chooser' | 'create' | 'enrol';

@Component({
  selector: 'ds-add-server-dialog',
  imports: [
    NgIcon, BrnDialogContent, TranslatePipe, Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle,
    CreateServerDialog, EnrolServerFlow,
  ],
  viewProviders: [provideIcons({ lucideCloud, lucideServer })],
  template: `
    @switch (route()) {
      @case ('create') {
        <ds-create-server-dialog [open]="open()" (openChange)="close($event)" />
      }
      @case ('enrol') {
        <ds-dialog [open]="open()" (openChange)="close($event)">
          <ds-dialog-content *brnDialogContent class="sm:max-w-xl">
            <ds-enrol-server-flow (done)="close(false)" />
          </ds-dialog-content>
        </ds-dialog>
      }
      @default {
        <ds-dialog [open]="open()" (openChange)="close($event)">
          <ds-dialog-content *brnDialogContent class="sm:max-w-lg">
            <div dsDialogHeader>
              <h2 dsDialogTitle>{{ 'agents:add.title' | translate }}</h2>
              <p dsDialogDescription>{{ 'agents:add.description' | translate }}</p>
            </div>
            <div dsDialogBody class="space-y-2">
              <button type="button" [class]="choice" (click)="route.set('create')">
                <ng-icon name="lucideCloud" size="1.25rem" class="text-muted-foreground" />
                <span class="space-y-0.5">
                  <span class="block text-sm font-medium">{{ 'agents:add.create' | translate }}</span>
                  <span class="block text-xs text-muted-foreground">{{ 'agents:add.createDescription' | translate }}</span>
                </span>
              </button>
              <button type="button" [class]="choice" (click)="route.set('enrol')">
                <ng-icon name="lucideServer" size="1.25rem" class="text-muted-foreground" />
                <span class="space-y-0.5">
                  <span class="block text-sm font-medium">{{ 'agents:add.enrol' | translate }}</span>
                  <span class="block text-xs text-muted-foreground">{{ 'agents:add.enrolDescription' | translate }}</span>
                </span>
              </button>
            </div>
          </ds-dialog-content>
        </ds-dialog>
      }
    }
  `,
})
export class AddServerDialog {
  readonly open = model(false);

  protected readonly route = signal<AddRoute>('chooser');
  protected readonly choice = 'flex w-full items-start gap-3 rounded-lg border p-3 text-left transition hover:border-zinc-400 hover:bg-muted';

  protected close(open: boolean): void {
    if (open) {
      return;
    }
    this.open.set(false);
    this.route.set('chooser');
  }
}
