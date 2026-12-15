import { Component, computed, inject, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideActivity, lucideExternalLink } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureToast } from '@core/http/failure-toast';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { CopyButton } from '@shared/ui/copy-button';
import { StatusPages } from '../data/status-pages';
import type { Agent } from '../domain/agent.model';
import { STATUS_PAGE_BASE, STATUS_PAGE_TITLE_MAX } from '../domain/constants';

@Component({
  selector: 'ds-status-page-card',
  imports: [NgIcon, TranslatePipe, Button, CopyButton],
  viewProviders: [provideIcons({ lucideActivity, lucideExternalLink })],
  template: `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title flex items-center gap-2">
          <ng-icon name="lucideActivity" size="1rem" class="text-muted-foreground" />
          {{ 'agents:statusPage.title' | translate }}
        </h3>
      </div>
      <div class="card-content grid gap-4">
        <label class="flex items-start gap-2.5 text-sm" for="status-page-on">
          <input
            #publishBox
            id="status-page-on"
            type="checkbox"
            class="mt-0.5 h-4 w-4 rounded border-input"
            [checked]="enabled()"
            [disabled]="!page.data() || turningOn.isPending() || turningOff.isPending()"
            (change)="toggle(publishBox.checked)"
          />
          <span>
            <span class="font-medium">{{ 'agents:statusPage.publish' | translate }}</span>
            <span class="block text-xs text-muted-foreground">{{ 'agents:statusPage.hint' | translate }}</span>
          </span>
        </label>

        @if (enabled()) {
          <form class="flex flex-wrap items-end gap-2" (submit)="rename($event)">
            <div class="grid gap-1.5">
              <label for="status-page-title" class="text-xs font-medium text-muted-foreground">{{ 'agents:statusPage.name' | translate }}</label>
              <input
                #titleInput
                id="status-page-title"
                class="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand-teal/40 sm:w-80"
                [value]="title()"
                [maxLength]="titleMax"
                [placeholder]="'agents:statusPage.namePlaceholder' | translate"
                (input)="edited.set(titleInput.value)"
              />
            </div>
            <button dsButton type="submit" variant="outline" [loading]="turningOn.isPending()">{{ 'agents:statusPage.save' | translate }}</button>
          </form>

          <div class="flex flex-wrap items-center gap-2">
            <span class="truncate rounded-md border border-border bg-muted px-3 py-2 font-mono text-xs">{{ link() }}</span>
            <ds-copy-button [text]="link()" />
            <a [href]="link()" target="_blank" rel="noreferrer" class="text-muted-foreground hover:text-foreground" [title]="'agents:statusPage.open' | translate">
              <ng-icon name="lucideExternalLink" size="1rem" />
            </a>
          </div>

          <div class="grid gap-1">
            <button dsButton variant="outline" class="w-fit" [loading]="rotating.isPending()" (click)="rotate()">
              {{ 'agents:statusPage.rotate' | translate }}
            </button>
            <p class="text-xs text-muted-foreground">{{ 'agents:statusPage.rotateHint' | translate }}</p>
          </div>
        }
      </div>
    </div>
  `,
})
export class StatusPageCard {
  private readonly translations = inject(Translations);
  private readonly failureToast = inject(FailureToast);
  private readonly pages = inject(StatusPages);

  readonly agent = input.required<Agent>();

  private readonly agentPk = computed(() => this.agent().id);
  protected readonly page = this.pages.page(this.agentPk);
  protected readonly turningOn = this.pages.turnOn(this.agentPk);
  protected readonly rotating = this.pages.rotate(this.agentPk);
  protected readonly turningOff = this.pages.turnOff(this.agentPk);

  protected readonly titleMax = STATUS_PAGE_TITLE_MAX;
  protected readonly edited = signal<string | null>(null);
  protected readonly title = computed(() => this.edited() ?? this.page.data()?.title ?? '');
  protected readonly enabled = computed(() => this.page.data()?.enabled ?? false);
  protected readonly link = computed(() => (this.enabled() ? `${STATUS_PAGE_BASE}${this.page.data()?.slug}` : ''));

  protected toggle(on: boolean): void {
    if (on) {
      this.turningOn.mutate(this.title(), { onError: error => this.failed(error) });
    } else {
      this.turningOff.mutate(undefined, { onError: error => this.failed(error) });
    }
  }

  protected rename(event: Event): void {
    event.preventDefault();
    this.turningOn.mutate(this.title(), {
      onSuccess: () => toast(this.translations.translate('agents:statusPage.saved')),
      onError: error => this.failed(error),
    });
  }

  protected rotate(): void {
    this.rotating.mutate(undefined, { onError: error => this.failed(error) });
  }

  private failed(error: Error): void {
    this.failureToast.show('agents:statusPage.failed', error);
  }
}
