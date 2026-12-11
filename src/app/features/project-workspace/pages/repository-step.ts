import { Component, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideGitBranch } from '@ng-icons/lucide';
import { AppConfig } from '@core/config/app-config';
import { API_PATH } from '@core/http/http.constants';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { OwnerCombobox, RepoCombobox, RepoModeControl } from '@features/github';
import type { RepoSelection } from '../data/repo-selection';

@Component({
  selector: 'ds-repository-step',
  imports: [NgIcon, TranslatePipe, OwnerCombobox, RepoCombobox, RepoModeControl],
  viewProviders: [provideIcons({ lucideGitBranch })],
  template: `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title flex items-center gap-2">
          <ng-icon name="lucideGitBranch" size="1rem" />{{ 'projects:createForm.repository' | translate }}
        </h3>
        <p class="card-description">{{ 'projects:createForm.repoDescription' | translate }}</p>
      </div>
      <div class="card-content space-y-4">
        @if (!repo().connected()) {
          <div class="rounded-md border border-brand-orange/20 bg-brand-orange-light px-4 py-3 flex items-center justify-between">
            <p class="text-sm text-brand-orange-dark">{{ 'projects:createForm.connectGitHub' | translate }}</p>
            <a [href]="connectUrl" class="text-sm font-semibold text-brand-orange-dark underline underline-offset-2">
              {{ 'projects:createForm.connect' | translate }}
            </a>
          </div>
        }

        <ds-repo-mode-control [value]="repo().mode()" [disabled]="!repo().connected()" (valueChange)="repo().setMode($event)" />

        @if (repo().mode() === 'create') {
          <div class="space-y-1.5">
            <span class="block text-sm font-medium text-foreground">{{ 'projects:createForm.repository' | translate }}</span>
            <div class="grid grid-cols-1 sm:grid-cols-[minmax(0,200px)_minmax(0,1fr)] gap-2">
              <ds-owner-combobox [owners]="repo().owners()" [value]="repo().owner()" (valueChange)="repo().setOwner($event)" />
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground select-none text-sm">/</span>
                <input
                  #repoName
                  type="text"
                  placeholder="my-odoo-project"
                  [attr.aria-label]="'projects:createForm.repository' | translate"
                  [value]="repo().newRepoName()"
                  class="w-full h-9 rounded-md border border-border bg-card pl-7 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-transparent transition"
                  (input)="repo().setNewRepoName(repoName.value)"
                />
              </div>
            </div>
            <p class="text-xs text-muted-foreground">{{ 'projects:createForm.newRepoHelper' | translate }}</p>
          </div>
        }

        @if (repo().mode() === 'link') {
          <div class="grid grid-cols-1 sm:grid-cols-[minmax(0,200px)_minmax(0,1fr)] gap-3">
            <div class="space-y-1.5">
              <span class="block text-sm font-medium text-foreground">{{ 'projects:createForm.owner' | translate }}</span>
              <ds-owner-combobox [owners]="repo().owners()" [value]="repo().owner()" (valueChange)="repo().changeOwner($event)" />
            </div>
            <div class="space-y-1.5">
              <span class="block text-sm font-medium text-foreground">{{ 'projects:createForm.repository' | translate }}</span>
              <ds-repo-combobox
                [repos]="repo().repos()"
                [value]="repo().repo()"
                [loading]="repo().loadingRepos()"
                (valueChange)="repo().setRepo($event)"
              />
            </div>
          </div>
        }
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class RepositoryStep {
  readonly repo = input.required<RepoSelection>();

  protected readonly connectUrl = `${inject(AppConfig).apiUrl}${API_PATH}/github/oauth/start`;
}
