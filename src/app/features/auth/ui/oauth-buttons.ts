import { Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerBrandGithub, tablerBrandGoogle } from '@ng-icons/tabler-icons';
import { AppConfig } from '@core/config/app-config';
import { API_PATH } from '@core/http/http.constants';
import { TranslatePipe } from '@core/i18n/translate-pipe';

@Component({
  selector: 'ds-oauth-buttons',
  imports: [NgIcon, TranslatePipe],
  viewProviders: [provideIcons({ tablerBrandGithub, tablerBrandGoogle })],
  template: `
    <div class="grid grid-cols-2 gap-3">
      <a [href]="githubUrl" class="btn-secondary flex items-center justify-center gap-2">
        <ng-icon name="tablerBrandGithub" size="1rem" />
        GitHub
      </a>
      <a [href]="googleUrl" class="btn-secondary flex items-center justify-center gap-2">
        <ng-icon name="tablerBrandGoogle" size="1rem" />
        Google
      </a>
    </div>
    <div class="relative my-5">
      <div class="absolute inset-0 flex items-center">
        <div class="w-full border-t border-neutral-200"></div>
      </div>
      <div class="relative flex justify-center text-xs">
        <span class="bg-card px-3 text-neutral-400">{{ 'auth:orContinueWith' | translate }}</span>
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class OAuthButtons {
  private readonly oauthUrl = `${inject(AppConfig).apiUrl}${API_PATH}/auth/oauth`;

  protected readonly githubUrl = `${this.oauthUrl}/github/start`;
  protected readonly googleUrl = `${this.oauthUrl}/google/start`;
}
