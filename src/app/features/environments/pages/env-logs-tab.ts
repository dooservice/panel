import { Component, type ElementRef, afterRenderEffect, computed, inject, input, signal, viewChild } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideRefreshCw } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { Logs } from '../data/logs';
import type { Environment } from '../domain/environment.model';
import { TabNotice } from '../ui/tab-notice';

@Component({
  selector: 'ds-env-logs-tab',
  imports: [NgIcon, TranslatePipe, Button, TabNotice],
  viewProviders: [provideIcons({ lucideRefreshCw })],
  template: `
    @if (!env()) {
      <ds-tab-notice>{{ 'environments:selectFirst' | translate }}</ds-tab-notice>
    } @else if (env()?.runtime_state !== 'running') {
      <ds-tab-notice>{{ 'environments:logs.mustBeRunning' | translate }}</ds-tab-notice>
    } @else {
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border transition-colors"
              [class]="streaming()
                ? 'bg-brand-teal-light border-brand-teal/30 text-brand-teal'
                : 'bg-muted dark:bg-zinc-800 border-border dark:border-zinc-700 text-muted-foreground dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600'"
              (click)="streaming.set(!streaming())"
            >
              <span
                class="h-1.5 w-1.5 rounded-full"
                [class]="streaming() ? 'bg-brand-teal animate-pulse' : 'bg-zinc-300 dark:bg-zinc-600'"
              ></span>
              {{ (streaming() ? 'environments:logs.live' : 'environments:logs.paused') | translate }}
            </button>
            @if (tail.data()) {
              <span class="text-xs text-muted-foreground">{{ 'environments:logs.lines' | translate: { count: lines().length } }}</span>
            }
          </div>
          <button dsButton variant="outline" type="button" (click)="tail.refetch()">
            <ng-icon name="lucideRefreshCw" size="0.875rem" [class.animate-spin]="tail.isFetching()" />
            {{ 'environments:logs.refresh' | translate }}
          </button>
        </div>
        <div class="rounded-md border border-zinc-700 bg-zinc-950 overflow-auto max-h-[500px] p-4 font-mono text-xs leading-5">
          @for (line of lines(); track $index) {
            <div class="text-zinc-300 whitespace-pre-wrap break-all">{{ line }}</div>
          } @empty {
            <span class="text-muted-foreground">{{ 'environments:logs.noLogs' | translate }}</span>
          }
          <div #bottom></div>
        </div>
      </div>
    }
  `,
})
export class EnvLogsTab {
  readonly env = input.required<Environment | null>();
  readonly projectId = input.required<string>();

  protected readonly streaming = signal(false);
  protected readonly tail = inject(Logs).tail(this.projectId, () => this.env()?.id ?? '', this.streaming);
  protected readonly lines = computed(() => this.tail.data()?.logs?.split('\n').filter(Boolean) ?? []);
  private readonly bottom = viewChild<ElementRef<HTMLElement>>('bottom');

  constructor() {
    afterRenderEffect(() => {
      if (this.tail.data()) {
        this.bottom()?.nativeElement.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
}
