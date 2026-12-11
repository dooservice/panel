import { Component, computed, input, model } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { ConsentProject } from '../domain/ai.model';

@Component({
  selector: 'ds-project-picker',
  imports: [NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideCheck })],
  template: `
    <div class="flex items-center justify-between gap-3 border-b border-border px-3 py-2">
      <p class="text-sm font-medium">
        {{ 'ai:consent.projects' | translate }}
        <span class="ml-2 text-xs font-normal text-muted-foreground">
          {{ 'ai:consent.chosen' | translate: { count: chosen().length, total: projects().length } }}
        </span>
      </p>
      <button type="button" class="text-xs font-medium text-brand-teal hover:underline" (click)="toggleAll()">
        {{ (all() ? 'ai:consent.clearAll' : 'ai:consent.selectAll') | translate }}
      </button>
    </div>
    <ul class="max-h-52 divide-y divide-border overflow-y-auto">
      @for (project of projects(); track project.id) {
        <li>
          <button
            type="button"
            role="checkbox"
            [attr.aria-checked]="isChosen(project.id)"
            (click)="toggle(project.id)"
            class="flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-muted/50"
          >
            <span
              class="flex h-4 w-4 shrink-0 items-center justify-center rounded border"
              [class]="isChosen(project.id) ? 'border-brand-teal bg-brand-teal text-white' : 'border-zinc-300 dark:border-zinc-600'"
            >
              @if (isChosen(project.id)) {
                <ng-icon name="lucideCheck" size="0.75rem" strokeWidth="3" />
              }
            </span>
            <span class="min-w-0 flex-1 truncate text-sm">{{ project.name }}</span>
            <span class="shrink-0 text-xs text-muted-foreground">Odoo {{ project.odoo_version }}</span>
          </button>
        </li>
      }
    </ul>
  `,
  host: { class: 'block overflow-hidden rounded-md border border-border bg-card' },
})
export class ProjectPicker {
  readonly projects = input.required<ConsentProject[]>();
  readonly chosen = model.required<string[]>();

  protected readonly all = computed(() => this.projects().length > 0 && this.chosen().length === this.projects().length);

  protected isChosen(projectId: string): boolean {
    return this.chosen().includes(projectId);
  }

  protected toggle(projectId: string): void {
    this.chosen.update(chosen =>
      chosen.includes(projectId) ? chosen.filter(id => id !== projectId) : [...chosen, projectId],
    );
  }

  protected toggleAll(): void {
    this.chosen.set(this.all() ? [] : this.projects().map(project => project.id));
  }
}
