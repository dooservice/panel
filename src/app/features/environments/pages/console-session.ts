import {
  Component, DestroyRef, type ElementRef, ViewEncapsulation, afterNextRender, computed, inject, input, linkedSignal, signal, viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideExternalLink, lucideTerminal } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { ConsoleController } from '../data/console-controller';
import { ConsoleMemory } from '../data/console-memory';
import { Consoles } from '../data/consoles';
import { ConsoleLinks } from '../domain/console-links';
import type { ConsolePhase, ConsoleTool } from '../domain/console.model';
import { TOOLS } from '../domain/constants';
import { ProductionBar } from './production-bar';
import { PublishedPullRequests } from './published-pull-requests';

@Component({
  selector: 'ds-console-session',
  imports: [NgIcon, TranslatePipe, Button, ProductionBar, PublishedPullRequests],
  viewProviders: [provideIcons({ lucideExternalLink, lucideTerminal })],
  styleUrl: './console-session.css',
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-3">
        <div class="inline-flex rounded-md border border-border bg-card p-0.5" role="radiogroup">
          @for (candidate of tools; track candidate) {
            <button
              type="button"
              role="radio"
              class="rounded px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed"
              [class]="tool() === candidate
                ? 'bg-brand-teal text-white'
                : 'text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:hover:text-muted-foreground'"
              [attr.aria-checked]="tool() === candidate"
              [disabled]="live()"
              (click)="tool.set(candidate)"
            >
              {{ 'environments:console.tools.' + candidate | translate }}
            </button>
          }
        </div>
        <span
          class="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border"
          [class]="phase() === 'live'
            ? 'bg-brand-teal-light border-brand-teal/30 text-brand-teal'
            : 'bg-muted dark:bg-zinc-800 border-border dark:border-zinc-700 text-muted-foreground dark:text-zinc-400'"
        >
          <span class="h-1.5 w-1.5 rounded-full" [class]="phase() === 'live' ? 'bg-brand-teal animate-pulse' : 'bg-zinc-300 dark:bg-zinc-600'"></span>
          {{ 'environments:console.phase.' + phase() | translate }}
        </span>
        @if (production()) {
          <ds-production-bar [projectId]="projectId()" [environmentId]="environmentId()" [sessionId]="liveSessionId()" />
        }
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <ds-published-pull-requests [projectId]="projectId()" [environmentId]="environmentId()" />
        @if (live()) {
          <button dsButton variant="outline" type="button" (click)="end()">{{ 'environments:console.close' | translate }}</button>
        } @else {
          <button dsButton type="button" [loading]="opening.isPending()" (click)="start()">
            <ng-icon name="lucideTerminal" size="0.875rem" />
            {{ (phase() === 'idle' ? 'environments:console.open' : 'environments:console.openAnother') | translate }}
          </button>
        }
      </div>
    </div>

    @if (login(); as url) {
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-md border border-brand-teal/30 bg-brand-teal-light px-3 py-2 text-sm text-brand-teal">
        <span>{{ 'environments:console.loginRequested' | translate }}</span>
        <button dsButton type="button" (click)="openLogin(url)">
          <ng-icon name="lucideExternalLink" size="0.875rem" />
          {{ 'environments:console.openLogin' | translate }}
        </button>
      </div>
    }

    <div
      class="relative rounded-md border bg-zinc-950 p-2 h-[520px]"
      [class]="production() ? 'border-red-600 ring-2 ring-red-600/30' : 'border-zinc-700'"
    >
      <div #terminal class="h-full w-full"></div>
      @if (!live()) {
        <div class="absolute inset-0 flex items-center justify-center rounded-md bg-zinc-950/85 p-6 text-center text-sm text-zinc-400">
          {{ overlay() }}
        </div>
      }
    </div>
  `,
  host: { class: 'block space-y-3' },
})
export class ConsoleSession {
  private readonly consoles = inject(Consoles);
  private readonly translations = inject(Translations);
  private readonly failures = inject(FailureTexts);

  readonly projectId = input.required<string>();
  readonly environmentId = input.required<string>();
  readonly production = input.required<boolean>();

  protected readonly tools = TOOLS;
  protected readonly phase = signal<ConsolePhase>('idle');
  private readonly reason = signal('');
  protected readonly login = signal<string | null>(null);
  protected readonly tool = linkedSignal<ConsoleTool>(() => {
    const remembered = new ConsoleMemory(this.environmentId()).read()?.tool;
    return remembered && TOOLS.includes(remembered) ? remembered : 'shell';
  });
  protected readonly opening = this.consoles.open(this.projectId, this.environmentId);
  protected readonly live = computed(() => this.phase() === 'live' || this.phase() === 'opening');
  protected readonly liveSessionId = signal<string | null>(null);
  protected readonly overlay = computed(() => this.overlayText());
  private readonly terminal = viewChild.required<ElementRef<HTMLElement>>('terminal');
  /** Set once the terminal's element is drawn, before any button can be pressed. */
  private controller!: ConsoleController;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const controller = new ConsoleController(this.projectId(), this.environmentId(), this.consoles, {
        onPhase: (next, why) => this.phaseChanged(next, why, controller.sessionId),
        onLogin: url => this.login.set(ConsoleLinks.openLogin(url) ? null : url),
      });
      void controller.mount(this.terminal().nativeElement).then(() => controller.reattach());
      destroyRef.onDestroy(() => controller.dispose());
      this.controller = controller;
    });
  }

  protected start(): void {
    const tool = this.tool();
    const openFailed = this.translations.translate('environments:console.openFailed');
    this.opening.mutate({ ...this.controller.size(), tool, language: this.translations.language() }, {
      onSuccess: opened => void this.controller.connect(opened, tool),
      onError: error => toast.error(openFailed, { description: this.failures.messageOf(error, openFailed) }),
    });
  }

  protected end(): void {
    void this.controller.end();
  }

  protected openLogin(url: string): void {
    ConsoleLinks.openTerminalLink(url);
    this.login.set(null);
  }

  private phaseChanged(next: ConsolePhase, why: string | undefined, sessionId: string | null): void {
    this.phase.set(next);
    this.reason.set(why ?? '');
    this.liveSessionId.set(next === 'live' ? sessionId : null);
    if (next !== 'live') {
      this.login.set(null);
    }
  }

  private overlayText(): string {
    const phase = this.phase();
    if (phase === 'idle') {
      return this.translations.translate(this.production() ? 'environments:productionConsole.intro' : `environments:console.intro.${this.tool()}`);
    }
    if (phase === 'lost') {
      return this.translations.translate('environments:console.lost');
    }
    return this.translations.translate(`environments:console.ended.${this.reason() || 'exited'}`, {
      defaultValue: this.translations.translate('environments:console.ended.exited'),
    });
  }
}
