import { Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideGitBranch } from '@ng-icons/lucide';
import { AppConfig } from '@core/config/app-config';
import { API_PATH } from '@core/http/http.constants';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { GitHub } from '../data/github';

@Component({
  selector: 'ds-github-card',
  imports: [NgIcon, TranslatePipe, Button],
  viewProviders: [provideIcons({ lucideGitBranch })],
  template: `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title flex items-center gap-2">
          <ng-icon name="lucideGitBranch" size="1rem" />{{ 'github:card.title' | translate }}
        </h3>
      </div>
      <div class="card-content">
        @if (status.isPending()) {
          <p class="text-sm text-muted-foreground">{{ 'github:card.loading' | translate }}</p>
        } @else if (status.data()?.connected) {
          <div class="flex items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <span class="h-2 w-2 rounded-full bg-brand-teal shrink-0"></span>
              <div>
                <p class="text-sm font-medium text-foreground">{{ 'github:card.connected' | translate }}</p>
                <p class="text-xs text-muted-foreground">&#64;{{ status.data()?.login }}</p>
              </div>
            </div>
            <button
              dsButton
              type="button"
              variant="outline"
              [loading]="disconnect.isPending()"
              (click)="disconnect.mutate()"
              class="text-xs h-7 px-2 text-red-600 border-red-200 hover:bg-red-50"
            >{{ 'github:card.disconnect' | translate }}</button>
          </div>
        } @else {
          <div class="flex items-center justify-between">
            <p class="text-sm text-muted-foreground">{{ 'github:card.connectDesc' | translate }}</p>
            <a
              [href]="connectUrl"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              <ng-icon name="lucideGitBranch" size="0.875rem" />{{ 'github:card.connectBtn' | translate }}
            </a>
          </div>
        }
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class GitHubCard {
  private readonly github = inject(GitHub);

  protected readonly status = this.github.status();
  protected readonly disconnect = this.github.disconnect();
  protected readonly connectUrl = `${inject(AppConfig).apiUrl}${API_PATH}/github/oauth/start`;
}
