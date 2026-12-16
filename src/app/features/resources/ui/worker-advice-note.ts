import { Component, computed, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLightbulb } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import type { WorkerAdvice } from '../domain/resources.model';

/** A tier change worth making, why, and a button that picks it. */
@Component({
  selector: 'ds-worker-advice-note',
  imports: [NgIcon, TranslatePipe, Button],
  viewProviders: [provideIcons({ lucideLightbulb })],
  template: `
    <ng-icon name="lucideLightbulb" size="0.875rem" class="mt-0.5 shrink-0 text-brand-teal" />
    <p class="min-w-0 flex-1">
      {{ 'resources:advice.' + advice().reason | translate: figures() }}
      @if (!advice().fits) {
        <span class="text-muted-foreground">{{ 'resources:advice.noRoom' | translate }}</span>
      }
    </p>
    @if (advice().fits && editable()) {
      <button dsButton type="button" variant="outline" class="w-auto" (click)="choose.emit(advice().suggested)">
        {{ 'resources:advice.choose' | translate: { count: advice().suggested } }}
      </button>
    }
  `,
  host: { class: 'flex flex-wrap items-start gap-2 rounded-md bg-muted/50 px-3 py-2 text-xs text-foreground' },
})
export class WorkerAdviceNote {
  readonly advice = input.required<WorkerAdvice>();
  readonly editable = input.required<boolean>();
  readonly choose = output<number>();

  protected readonly figures = computed(() => ({ ...this.advice().figures, suggested: this.advice().suggested }));
}
