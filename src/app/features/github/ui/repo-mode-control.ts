import { Component, booleanAttribute, input, model } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLink, lucidePlus } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { RepoMode } from '../domain/github.model';

@Component({
  selector: 'ds-repo-mode-control',
  imports: [NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideLink, lucidePlus })],
  template: `
    <div role="tablist" class="inline-flex w-full p-1 rounded-lg bg-muted/80 border border-border">
      @for (mode of modes; track mode) {
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="value() === mode"
          [disabled]="mode !== 'none' && disabled()"
          (click)="value.set(mode)"
          class="flex-1 inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-md text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          [class]="value() === mode ? 'bg-card text-foreground shadow-sm ring-1 ring-zinc-200/50' : 'text-muted-foreground hover:text-foreground'"
        >
          @if (icons[mode]; as icon) {
            <ng-icon [name]="icon" size="0.875rem" />
          }
          {{ 'github:repoMode.' + mode | translate }}
        </button>
      }
    </div>
  `,
  host: { class: 'block' },
})
export class RepoModeControl {
  readonly value = model.required<RepoMode>();
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly modes: RepoMode[] = ['none', 'create', 'link'];
  protected readonly icons: Partial<Record<RepoMode, string>> = { create: 'lucidePlus', link: 'lucideLink' };
}
