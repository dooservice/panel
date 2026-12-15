import { Component, computed, input, output } from '@angular/core';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { FailureNote } from '@shared/ui/failure-note';
import { QUICK_PROGRESS } from '../domain/constants';
import type { ProgressMode, ProvisionTracker } from '../domain/environment.model';
import { StepIndicator } from './step-indicator';

/** Closing it leaves the job running. */
@Component({
  selector: 'ds-provision-progress-modal',
  imports: [
    BrnDialogContent, TranslatePipe, Button, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
    FailureNote, StepIndicator,
  ],
  template: `
    <ds-dialog [open]="shown().status !== 'idle'" (closed)="dismiss()">
      <ds-dialog-content *brnDialogContent class="sm:max-w-md">
        <div dsDialogHeader>
          <h2 dsDialogTitle>{{ 'environments:provision.' + mode() + '.title' | translate }}</h2>
        </div>
        <div dsDialogBody class="space-y-5">
          <p dsDialogDescription>{{ 'environments:provision.' + mode() + '.' + phase() | translate }}</p>
          <div class="space-y-5">
            <ul class="space-y-3">
              @for (step of steps(); track step.label) {
                <li class="flex items-center gap-3">
                  <ds-step-indicator [done]="step.done" [active]="step.active" [failed]="step.failed" />
                  <span class="text-sm font-medium" [class]="step.textClass">{{ step.label }}</span>
                </li>
              }
            </ul>
            <div class="space-y-1.5">
              <div class="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  [class]="barClass()"
                  [class.animate-pulse]="waitingForFirstStage()"
                  [style.width.%]="waitingForFirstStage() ? 15 : shown().pct"
                ></div>
              </div>
              <p class="text-xs text-muted-foreground text-right">{{ shown().pct }}%</p>
            </div>
            @if (shown().status === 'failed' && shown().error; as error) {
              <ds-failure-note [failure]="error" class="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2" />
            }
            @if (phase() === 'running' && !quick()) {
              <p class="text-xs text-muted-foreground">{{ 'environments:provision.takesMinutes' | translate }}</p>
            }
          </div>
        </div>
        <div dsDialogFooter>
          <button dsButton variant="outline" type="button" class="w-full sm:w-auto" (click)="dismiss()">
            {{ (phase() === 'running' ? 'environments:provision.inBackground' : 'common:close') | translate }}
          </button>
        </div>
      </ds-dialog-content>
    </ds-dialog>
  `,
})
export class ProvisionProgressModal {
  readonly tracker = input.required<ProvisionTracker>();
  readonly mode = input<ProgressMode>('provision');
  readonly dismissed = output();

  protected readonly shown = computed(() => this.tracker().state());

  protected readonly quick = computed(() => QUICK_PROGRESS.includes(this.mode()));
  protected readonly phase = computed(() => {
    const { status } = this.shown();
    if (status === 'completed') {
      return 'done';
    }
    return status === 'failed' ? 'failed' : 'running';
  });
  protected readonly waitingForFirstStage = computed(() => this.phase() === 'running' && this.shown().pct === 0);
  protected readonly barClass = computed(() => {
    const phase = this.phase();
    if (phase === 'done') {
      return 'bg-brand-teal';
    }
    return phase === 'failed' ? 'bg-red-500' : 'bg-brand-orange';
  });
  protected readonly steps = computed(() => {
    const { stage, stages } = this.shown();
    const isDone = this.phase() === 'done';
    const isFailed = this.phase() === 'failed';
    const activeIndex = stages.indexOf(stage);
    return stages.map((label, index) => {
      const done = isDone || index < activeIndex;
      const active = !isDone && index === activeIndex;
      const failed = isFailed && index === activeIndex;
      return { label, done, active, failed, textClass: this.stepText(done, active, failed) };
    });
  });

  protected dismiss(): void {
    this.tracker().dismiss();
    this.dismissed.emit();
  }

  private stepText(done: boolean, active: boolean, failed: boolean): string {
    if (done) {
      return 'text-brand-teal';
    }
    if (active) {
      return 'text-brand-orange-dark';
    }
    return failed ? 'text-red-700' : 'text-muted-foreground';
  }
}
