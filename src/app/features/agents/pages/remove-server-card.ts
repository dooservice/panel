import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTrash2 } from '@ng-icons/lucide';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { Dialog } from '@shared/ui/dialog';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogContent } from '@shared/ui/dialog-content';
import { DialogDescription } from '@shared/ui/dialog-description';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { DialogHeader } from '@shared/ui/dialog-header';
import { DialogTitle } from '@shared/ui/dialog-title';
import { Agents } from '../data/agents';
import type { Agent } from '../domain/agent.model';
import { AgentRules } from '../domain/agent-rules';

@Component({
  selector: 'ds-remove-server-card',
  imports: [
    NgIcon, BrnDialogContent, TranslatePipe, Button, Dialog, DialogBody, DialogContent, DialogDescription,
    DialogFooter, DialogHeader, DialogTitle,
  ],
  viewProviders: [provideIcons({ lucideTrash2 })],
  template: `
    <div class="card">
      <div class="card-content flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div class="min-w-0 space-y-1">
          <p class="text-sm font-medium text-foreground">{{ 'agents:remove.title' | translate }}</p>
          <p class="text-sm leading-relaxed text-muted-foreground">{{ 'agents:remove.hint' | translate }}</p>
        </div>
        <button
          dsButton
          variant="outline"
          class="shrink-0 border-red-300 text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
          (click)="confirming.set(true)"
        >
          <ng-icon name="lucideTrash2" size="1rem" class="shrink-0" />
          {{ 'agents:remove.action' | translate }}
        </button>
      </div>
    </div>

    <ds-dialog [(open)]="confirming">
      <ds-dialog-content *brnDialogContent>
        <div dsDialogHeader>
          <h2 dsDialogTitle>{{ 'agents:remove.title' | translate }}</h2>
        </div>
        <div dsDialogBody class="space-y-3">
          <p dsDialogDescription class="leading-relaxed">{{ 'agents:remove.description' | translate: { name: name() } }}</p>
          @if (failure()) {
            <p class="text-sm text-red-600 dark:text-red-400">{{ failure() }}</p>
          }
        </div>
        <div dsDialogFooter class="gap-2">
          <button dsButton variant="outline" (click)="confirming.set(false)">{{ 'agents:remove.cancel' | translate }}</button>
          <button dsButton variant="destructive" [loading]="removing.isPending()" (click)="remove()">
            <ng-icon name="lucideTrash2" size="1rem" class="shrink-0" />
            {{ 'agents:remove.confirm' | translate }}
          </button>
        </div>
      </ds-dialog-content>
    </ds-dialog>
  `,
})
export class RemoveServerCard {
  private readonly router = inject(Router);
  private readonly translations = inject(Translations);
  private readonly failures = inject(FailureTexts);

  readonly agent = input.required<Agent>();

  protected readonly removing = inject(Agents).remove();
  protected readonly confirming = signal(false);
  protected readonly name = computed(() => AgentRules.displayName(this.agent()));
  protected readonly failure = computed(() => {
    const error = this.removing.error();
    return error ? this.failures.messageOf(error, this.translations.translate('agents:remove.failed')) : '';
  });

  protected remove(): void {
    this.removing.mutate(this.agent().id, { onSuccess: () => this.router.navigateByUrl('/servers') });
  }
}
