import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DateFormats } from '@core/i18n/date-formats';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Badge } from '@shared/ui/badge';
import type { Proposal } from '../domain/ai.model';
import { PROPOSAL_TONES } from '../domain/constants';

@Component({
  selector: 'ds-proposal-summary',
  imports: [RouterLink, TranslatePipe, Badge],
  template: `
    <div class="flex items-center justify-center gap-2 text-muted-foreground">
      <a [routerLink]="projectLink()" class="hover:text-brand-teal">
        {{ 'ai:proposal.where' | translate: { project: proposal().project_name, environment: proposal().environment_name } }}
      </a>
      <ds-badge [variant]="tone()">{{ stateKey() | translate }}</ds-badge>
    </div>

    <div class="divide-y divide-border rounded-md border border-border bg-card">
      <div class="px-3 py-2.5">
        <p class="text-xs text-muted-foreground">{{ 'ai:proposal.reason' | translate }}</p>
        <p class="mt-0.5 whitespace-pre-line">{{ proposal().reason }}</p>
      </div>
      @if (proposal().action === 'restore') {
        <div class="px-3 py-2.5">
          <p class="text-xs text-muted-foreground">{{ 'ai:proposal.backup' | translate }}</p>
          <p class="mt-0.5 font-mono text-xs">{{ proposal().backup_id }}</p>
        </div>
      }
      @if (proposal().action === 'rollback' && proposal().revision !== null) {
        <div class="px-3 py-2.5">{{ 'ai:proposal.revision' | translate: { revision: proposal().revision } }}</div>
      }
      <div class="flex justify-between gap-3 px-3 py-2.5 text-xs text-muted-foreground">
        <span>{{ 'ai:proposal.askedBy' | translate: { name: proposal().requested_by } }}</span>
        @if (proposal().state === 'pending') {
          <span>{{ 'ai:proposal.expires' | translate: { when: expiresIn() } }}</span>
        }
      </div>
    </div>
  `,
  host: { class: 'block space-y-4' },
})
export class ProposalSummary {
  private readonly dates = inject(DateFormats);

  readonly proposal = input.required<Proposal>();

  protected readonly projectLink = computed(() => `/projects/${this.proposal().project_id}`);
  protected readonly tone = computed(() => PROPOSAL_TONES[this.proposal().state]);
  protected readonly stateKey = computed(() => `ai:proposal.states.${this.proposal().state}`);
  protected readonly expiresIn = computed(() => this.dates.relative(this.proposal().expires_at));
}
