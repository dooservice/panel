import { Component, computed, input, model, output, signal } from '@angular/core';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import type { RepoCandidate, SourceTab } from '../domain/submodule.model';
import { SubmoduleManual } from '../ui/submodule-manual';
import { SubmoduleConfigure } from './submodule-configure';
import { SubmodulePick } from './submodule-pick';

@Component({
  selector: 'ds-add-submodule-dialog',
  imports: [
    BrnDialogContent, TranslatePipe, Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle,
    SubmoduleConfigure, SubmoduleManual, SubmodulePick,
  ],
  template: `
    <ds-dialog [(open)]="open" (openChange)="picked.set(null)">
      <ds-dialog-content *brnDialogContent class="gap-0 sm:max-w-xl">
        <div dsDialogHeader>
          <h2 dsDialogTitle>{{ 'projects:submodules.add' | translate }}</h2>
          <p dsDialogDescription>{{ 'projects:submodules.addHint' | translate }}</p>
        </div>
        <div dsDialogBody class="space-y-5 py-5">
          <ol class="flex items-center gap-2 text-xs">
            @for (step of steps; track step; let index = $index) {
              <li class="flex items-center gap-2">
                <span
                  class="flex h-5 w-5 items-center justify-center rounded-full border text-[11px] font-medium"
                  [class]="index + 1 === current() ? 'border-brand-teal bg-brand-teal text-white' : 'border-border text-muted-foreground'"
                >{{ index + 1 }}</span>
                <span [class]="index + 1 === current() ? 'font-medium text-foreground' : 'text-muted-foreground'">{{ step | translate }}</span>
                @if (index === 0) {
                  <span class="mx-1 h-px w-6 bg-border"></span>
                }
              </li>
            }
          </ol>
          @if (picked(); as repository) {
            <ds-submodule-configure
              [projectId]="projectId()"
              [environmentId]="environmentId()"
              [envBranch]="envBranch()"
              [odooVersion]="odooVersion()"
              [repository]="repository"
              (back)="picked.set(null)"
              (added)="finish($event)"
            />
          } @else {
            <div class="space-y-4">
              <div role="tablist" class="grid grid-cols-2 gap-1 rounded-lg border border-border bg-muted/40 p-1 text-sm">
                @for (one of tabs; track one) {
                  <button
                    type="button"
                    role="tab"
                    class="rounded-md px-3 py-2 transition-colors"
                    [class]="tab() === one ? 'bg-background font-medium text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'"
                    [attr.aria-selected]="tab() === one"
                    (click)="tab.set(one)"
                  >
                    {{ 'projects:submodules.tab.' + one | translate }}
                  </button>
                }
              </div>
              @if (tab() === 'automatic') {
                <ds-submodule-pick [projectId]="projectId()" [environmentId]="environmentId()" (picked)="picked.set($event)" />
              } @else {
                <ds-submodule-manual (picked)="picked.set($event)" />
              }
            </div>
          }
        </div>
      </ds-dialog-content>
    </ds-dialog>
  `,
})
export class AddSubmoduleDialog {
  readonly open = model(false);
  readonly projectId = input.required<string>();
  readonly environmentId = input.required<string>();
  readonly envBranch = input.required<string>();
  readonly odooVersion = input.required<string>();
  readonly added = output<string>();

  protected readonly steps = ['projects:submodules.stepRepository', 'projects:submodules.stepConfigure'];
  protected readonly tabs: SourceTab[] = ['automatic', 'manual'];
  protected readonly picked = signal<RepoCandidate | null>(null);
  protected readonly tab = signal<SourceTab>('automatic');
  protected readonly current = computed(() => (this.picked() ? 2 : 1));

  protected finish(jobId: string): void {
    this.added.emit(jobId);
    this.picked.set(null);
    this.open.set(false);
  }
}
