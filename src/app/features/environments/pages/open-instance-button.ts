import { Component, computed, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUpRight } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ProjectPermissions } from '@features/projects';
import { Environments } from '../data/environments';
import { ProjectServers } from '../data/project-servers';
import { CONNECT_CAPABILITY } from '../domain/constants';

const LOOK = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-brand-orange/20 bg-brand-orange-light text-xs '
  + 'font-semibold text-brand-orange-dark hover:border-brand-orange/30 transition-colors shadow-sm shrink-0 disabled:opacity-70';

/** Goes through a signed sign-in link when the person may use the console and the server can; otherwise a plain link. */
@Component({
  selector: 'ds-open-instance-button',
  imports: [NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ lucideArrowUpRight })],
  template: `
    @if (signsIn()) {
      <button type="button" [class]="look" [disabled]="connect.isPending()" [title]="'environments:connect.hint' | translate" (click)="open()">
        {{ 'environments:overview.openInstance' | translate }} <ng-icon name="lucideArrowUpRight" size="0.875rem" />
      </button>
    } @else {
      <a target="_blank" rel="noreferrer" [href]="url()" [class]="look">
        {{ 'environments:overview.openInstance' | translate }} <ng-icon name="lucideArrowUpRight" size="0.875rem" />
      </a>
    }
  `,
  host: { class: 'contents' },
})
export class OpenInstanceButton {
  readonly projectId = input.required<string>();
  readonly envId = input.required<string>();
  readonly url = input.required<string>();

  protected readonly look = LOOK;
  protected readonly connect = inject(Environments).connect(this.projectId);
  private readonly allowed = inject(ProjectPermissions).canWhenUnlocked('environment:console', this.projectId);
  private readonly capable = inject(ProjectServers).can(this.projectId, CONNECT_CAPABILITY);
  protected readonly signsIn = computed(() => this.allowed() && this.capable());

  /** The tab opens right on the click, while the browser allows it, and goes to the link once it arrives. */
  protected open(): void {
    const tab = window.open('', '_blank');
    const go = (target: string) => (tab ? (tab.location.href = target) : window.location.assign(target));
    this.connect.mutate(this.envId(), { onSuccess: ({ url }) => go(url), onError: () => go(this.url()) });
  }
}
