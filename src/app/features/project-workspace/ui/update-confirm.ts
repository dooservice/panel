import { Component, booleanAttribute, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { DeploymentFacts } from '@features/environments';
import { Button } from '@shared/ui/button';
import type { UpdatePlan } from '../domain/submodule.model';

@Component({
  selector: 'ds-update-confirm',
  imports: [TranslatePipe, Button],
  template: `
    <div class="space-y-3 border-t border-border bg-muted/40 px-3 py-3">
      <p class="text-sm font-medium text-foreground">
        {{ (production() ? 'projects:submodules.confirmProduction' : 'projects:submodules.confirmTitle') | translate }}
      </p>
      @if (moves()) {
        <ul class="overflow-hidden rounded-md border border-border bg-card">
          @for (change of changes(); track change.submodule_id) {
            <li class="flex items-center gap-3 border-b border-border/60 px-3 py-2 last:border-0">
              <span class="min-w-0 flex-1 truncate text-sm text-foreground">{{ change.name }}</span>
              <span class="font-mono text-xs text-muted-foreground">{{ change.pinned || '—' }}</span>
              <span class="text-xs text-muted-foreground">→</span>
              <span class="font-mono text-xs font-medium text-brand-teal">{{ change.tip }}</span>
            </li>
          }
        </ul>
      }
      <p class="text-xs text-muted-foreground">
        {{ (moves() ? 'projects:submodules.commitNote' : 'projects:submodules.behindNote') | translate: { branch: branch() } }}
        @if (production()) {
          {{ 'projects:submodules.productionNote' | translate }}
        }
      </p>
      <div class="flex justify-end gap-2">
        <button dsButton variant="outline" type="button" [disabled]="pending()" (click)="cancelled.emit()">
          {{ 'projects:submodules.cancel' | translate }}
        </button>
        <button dsButton type="button" [loading]="pending()" (click)="confirmed.emit()">
          {{ (moves() ? 'projects:submodules.confirm' : 'projects:submodules.deployOnly') | translate }}
        </button>
      </div>
    </div>
  `,
})
export class UpdateConfirm {
  readonly plan = input.required<UpdatePlan>();
  readonly branch = input.required<string>();
  readonly production = input(false, { transform: booleanAttribute });
  readonly pending = input(false, { transform: booleanAttribute });
  readonly cancelled = output();
  readonly confirmed = output();

  protected readonly changes = computed(() => this.plan().changes.map(change => ({
    ...change,
    pinned: DeploymentFacts.shortSha(change.pinned),
    tip: DeploymentFacts.shortSha(change.tip),
  })));
  protected readonly moves = computed(() => this.plan().changes.length > 0);
}
