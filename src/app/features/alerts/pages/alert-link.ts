import { Component, type OnInit, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { AuthLayout } from '@features/auth';
import { Spinner } from '@shared/ui/spinner';
import { Audience } from '../data/audience';
import type { AudienceLinkAction } from '../domain/alert.model';

@Component({
  selector: 'ds-alert-link',
  imports: [TranslatePipe, AuthLayout, Spinner],
  template: `
    <ds-auth-layout [title]="title() | translate">
      @if (outcome() === 'working') {
        <div class="flex justify-center"><svg dsSpinner /></div>
      } @else {
        <p class="text-center text-sm text-muted-foreground">{{ outcomeText() | translate }}</p>
      }
    </ds-auth-layout>
  `,
})
export class AlertLink implements OnInit {
  readonly action = input.required<AudienceLinkAction>();
  readonly token = input('');

  protected readonly link = inject(Audience).link();
  protected readonly title = computed(() => `alerts:link.${this.action()}.title`);
  protected readonly outcome = computed(() => {
    if (!this.token() || this.link.isError()) {
      return 'invalid';
    }
    return this.link.isSuccess() ? 'done' : 'working';
  });
  protected readonly outcomeText = computed(() =>
    this.outcome() === 'done' ? `alerts:link.${this.action()}.done` : 'alerts:link.invalid',
  );

  ngOnInit(): void {
    if (this.token()) {
      this.link.mutate({ action: this.action(), token: this.token() });
    }
  }
}
