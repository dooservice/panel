import { Component, booleanAttribute, computed, input, output, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTriangleAlert } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';

@Component({
  selector: 'ds-delete-org-card',
  imports: [NgIcon, TranslatePipe, Button, Input],
  viewProviders: [provideIcons({ lucideTriangleAlert })],
  template: `
    <div class="card border-red-200">
      <div class="card-content p-5">
        <p class="mb-1 flex items-center gap-1.5 text-sm font-semibold text-red-700">
          <ng-icon name="lucideTriangleAlert" size="1rem" />
          {{ 'orgs:settings.delete' | translate }}
        </p>
        <p class="mb-3 text-xs text-muted-foreground">{{ 'orgs:settings.deleteHint' | translate }}</p>

        <div class="flex flex-wrap items-center gap-2">
          <div class="min-w-[16rem] flex-1">
            <input
              #typed
              dsInput
              [attr.aria-label]="'orgs:settings.delete' | translate"
              [placeholder]="'orgs:settings.deleteConfirm' | translate: { name: name() }"
              (input)="confirmation.set(typed.value)"
            />
          </div>
          <button dsButton variant="destructive" type="button" [disabled]="!matches()" [loading]="deleting()" (click)="confirmed.emit()">
            {{ 'orgs:settings.delete' | translate }}
          </button>
        </div>

        @if (failure()) {
          <p class="mt-2 text-sm text-red-600">{{ failure() }}</p>
        }
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class DeleteOrgCard {
  readonly name = input.required<string>();
  readonly deleting = input(false, { transform: booleanAttribute });
  readonly failure = input('');
  readonly confirmed = output();

  protected readonly confirmation = signal('');
  protected readonly matches = computed(() => this.confirmation() === this.name());
}
