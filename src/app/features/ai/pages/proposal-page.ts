import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { AuthLayout } from '@features/auth';
import { Button } from '@shared/ui/button';
import { Proposals } from '../data/proposals';
import { ProposalSummary } from '../ui/proposal-summary';

@Component({
  selector: 'ds-proposal-page',
  imports: [RouterLink, TranslatePipe, AuthLayout, Button, ProposalSummary],
  template: `
    @if (proposal.isError()) {
      <ds-auth-layout [title]="'ai:proposal.goneTitle' | translate">
        <p class="text-sm text-muted-foreground">{{ goneText() }}</p>
      </ds-auth-layout>
    } @else if (proposal.data(); as current) {
      <ds-auth-layout [title]="title()" wide>
        <div class="space-y-4 text-sm">
          <ds-proposal-summary [proposal]="current" />

          @if (current.action === 'restore' && current.state === 'pending') {
            <p class="text-xs text-muted-foreground">{{ 'ai:proposal.backupFirst' | translate }}</p>
          }
          @if (failure(); as message) {
            <p class="text-red-600">{{ message }}</p>
          }

          @if (current.can_decide) {
            <div class="grid grid-cols-2 gap-2">
              <button dsButton variant="outline" type="button" class="h-9 w-full sm:w-full"
                [disabled]="decide.isPending()" [loading]="deciding() === 'reject'" (click)="decide.mutate('reject')">
                {{ 'ai:proposal.reject' | translate }}
              </button>
              <button dsButton type="button" class="h-9 w-full sm:w-full"
                [disabled]="decide.isPending()" [loading]="deciding() === 'approve'" (click)="decide.mutate('approve')">
                {{ 'ai:proposal.approve' | translate }}
              </button>
            </div>
          } @else if (current.state === 'pending') {
            <p class="text-center text-xs text-muted-foreground">{{ 'ai:proposal.noDecide' | translate }}</p>
          }
          @if (current.job_id) {
            <p class="text-center text-xs">
              <a [routerLink]="['/projects', current.project_id]" class="text-brand-teal hover:underline">{{ 'ai:proposal.follow' | translate }}</a>
            </p>
          }
        </div>
      </ds-auth-layout>
    }
  `,
})
export class ProposalPage {
  private readonly failures = inject(FailureTexts);
  private readonly translations = inject(Translations);
  private readonly proposals = inject(Proposals);

  readonly proposalId = input.required<string>();

  protected readonly proposal = this.proposals.one(this.proposalId);
  protected readonly decide = this.proposals.decide(this.proposalId);

  protected readonly deciding = computed(() => this.decide.isPending() ? this.decide.variables() : null);
  protected readonly title = computed(() => {
    const proposal = this.proposal.data();
    if (!proposal) {
      return '';
    }
    return this.translations.translate('ai:proposal.title', {
      client: proposal.client_name,
      action: this.translations.translate(`ai:proposal.actions.${proposal.action}`, { workers: proposal.workers }),
    });
  });
  protected readonly goneText = computed(() => this.failures.ofError(this.proposal.error()).message);
  protected readonly failure = computed(() => {
    const error = this.decide.error();
    return error ? this.failures.ofError(error).message : '';
  });
}
