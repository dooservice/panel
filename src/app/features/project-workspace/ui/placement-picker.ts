import { Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideServer } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { PlacementChoice } from '../domain/create-project.model';

@Component({
  selector: 'ds-placement-picker',
  imports: [NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideCheck, lucideServer })],
  template: `
    @if (choices().length === 0) {
      <div class="rounded-md border border-brand-orange/20 bg-brand-orange-light px-4 py-3 text-sm text-brand-orange-dark">
        {{ 'projects:createForm.noAgents' | translate }}
      </div>
    } @else {
      <div class="space-y-2">
        <div>
          <p class="text-sm font-medium text-foreground">{{ 'projects:createForm.yourServers' | translate }}</p>
          <p class="text-xs text-muted-foreground">{{ 'projects:createForm.yourServersHint' | translate }}</p>
        </div>
        <div class="grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup">
          @for (choice of choices(); track choice.id) {
            <button
              type="button"
              role="radio"
              class="flex items-center gap-3 rounded-md border px-3 py-2.5 text-left transition-all"
              [class]="value() === choice.id ? 'border-brand-teal bg-brand-teal-light ring-1 ring-brand-teal/20' : 'border-border bg-card hover:border-zinc-300'"
              [attr.aria-checked]="value() === choice.id"
              (click)="chosen.emit(choice.id)"
            >
              <ng-icon name="lucideServer" size="1rem" class="shrink-0 text-muted-foreground" />
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm leading-tight" [class]="value() === choice.id ? 'text-brand-teal' : 'text-foreground'">{{ choice.title }}</p>
                <p class="mt-0.5 truncate font-mono text-xs text-muted-foreground">{{ choice.subtitle }}</p>
                @if (choice.note) {
                  <p class="mt-0.5 truncate text-xs text-muted-foreground">{{ 'projects:createForm.memoryFree' | translate: { value: choice.note } }}</p>
                }
              </div>
              @if (value() === choice.id) {
                <ng-icon name="lucideCheck" size="1rem" class="shrink-0 text-brand-orange" />
              }
            </button>
          }
        </div>
        @if (error()) {
          <p class="text-sm text-red-600 dark:text-red-400">{{ error() }}</p>
        }
      </div>
    }
  `,
  host: { class: 'block' },
})
export class PlacementPicker {
  readonly choices = input.required<PlacementChoice[]>();
  readonly value = input.required<string>();
  readonly error = input<string>();
  readonly chosen = output<string>();
}
