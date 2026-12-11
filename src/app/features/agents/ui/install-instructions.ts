import { Component, computed, inject, input, signal } from '@angular/core';
import { AppConfig } from '@core/config/app-config';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { CopyButton } from '@shared/ui/copy-button';
import { INSTALL_SYSTEMS } from '../domain/constants';
import type { InstallSystem } from '../domain/enrollment.model';
import { OsMark } from './os-mark';

/** Windows needs its own script, since WSL sits behind a NAT only Windows can open; the token is an argument, never written to a config file. */
@Component({
  selector: 'ds-install-instructions',
  imports: [TranslatePipe, CopyButton, OsMark],
  template: `
    <div class="flex gap-1 border-b border-border">
      @for (candidate of systems; track candidate) {
        <button
          type="button"
          class="-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm transition-colors"
          [class]="candidate === system()
            ? 'border-brand-teal font-medium text-brand-teal'
            : 'border-transparent text-muted-foreground hover:text-foreground'"
          (click)="system.set(candidate)"
        >
          <svg [dsOsMark]="candidate" class="h-4 w-4 shrink-0" />
          {{ 'agents:install.' + candidate + '.title' | translate }}
        </button>
      }
    </div>

    <div>
      <p class="text-sm font-medium">{{ 'agents:install.' + system() + '.where' | translate }}</p>
      <p class="text-xs text-muted-foreground">{{ 'agents:install.' + system() + '.hint' | translate }}</p>
    </div>

    <div class="rounded-lg border border-brand-orange/40 bg-brand-orange-light px-3 py-2 dark:bg-brand-orange/10">
      <p class="text-sm font-medium text-brand-orange-dark dark:text-brand-orange">
        {{ 'agents:install.' + system() + '.requires' | translate }}
      </p>
      @if (system() === 'linux') {
        <p class="mt-0.5 text-xs text-muted-foreground">{{ 'agents:install.linux.requiresWhy' | translate }}</p>
      }
    </div>

    @if (system() === 'linux') {
      <label class="flex items-start gap-2">
        <input
          type="checkbox"
          class="mt-0.5 h-4 w-4 shrink-0 accent-brand-teal"
          [checked]="privateNetwork()"
          (change)="privateNetwork.set(!privateNetwork())"
        />
        <span>
          <span class="block text-sm">{{ 'agents:install.private.title' | translate }}</span>
          <span class="block text-xs text-muted-foreground">{{ 'agents:install.private.hint' | translate }}</span>
        </span>
      </label>
    }

    <div class="relative rounded-lg border bg-zinc-950 p-3 pr-11">
      <pre class="overflow-x-auto text-xs leading-relaxed text-zinc-100"><code>{{ command() }}</code></pre>
      <div class="absolute right-2 top-2">
        <ds-copy-button [text]="command()" />
      </div>
    </div>

    <p class="text-xs text-muted-foreground">{{ 'agents:install.then' | translate }}</p>
  `,
  host: { class: 'block space-y-3' },
})
export class InstallInstructions {
  private readonly config = inject(AppConfig);

  readonly token = input.required<string>();

  protected readonly systems = INSTALL_SYSTEMS;
  protected readonly system = signal<InstallSystem>('linux');
  protected readonly privateNetwork = signal(false);
  protected readonly command = computed(() => this.system() === 'windows' ? this.windowsCommand() : this.linuxCommand());

  private windowsCommand(): string {
    return [
      `$env:DOOSERVICE_TOKEN="${this.token()}"`,
      `$env:DOOSERVICE_ORCHESTRATOR="${this.orchestratorUrl()}"`,
      `irm ${this.config.releasesUrl}/install-wsl.ps1 | iex`,
    ].join('\n');
  }

  private linuxCommand(): string {
    const privateNetwork = this.privateNetwork();
    return [
      `curl -fsSL ${this.config.releasesUrl}/install.sh | sudo bash -s -- \\`,
      `  --token ${this.token()} \\`,
      `  --orchestrator ${this.orchestratorUrl()}${privateNetwork ? ' \\' : ''}`,
      ...(privateNetwork ? ['  --private'] : []),
    ].join('\n');
  }

  private orchestratorUrl(): string {
    let url = this.config.apiUrl;
    while (url.endsWith('/')) {
      url = url.slice(0, -1);
    }
    return url;
  }
}
