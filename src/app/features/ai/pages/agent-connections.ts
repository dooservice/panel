import { Component, computed, inject } from '@angular/core';
import { AppConfig } from '@core/config/app-config';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { SettingsLayout } from '@features/auth';
import { CopyButton } from '@shared/ui/copy-button';
import { AgentGrants } from '../data/agent-grants';
import { SKILLS_INSTALL, SKILLS_URL } from '../domain/constants';
import { GrantList } from './grant-list';
import { OdooAuthorizationList } from './odoo-authorization-list';

@Component({
  selector: 'ds-agent-connections',
  imports: [TranslatePipe, SettingsLayout, CopyButton, GrantList, OdooAuthorizationList],
  template: `
    <ds-settings-layout>
      <div class="grid gap-6 xl:grid-cols-2">
        <div class="card">
          <div class="card-header"><h3 class="card-title">{{ 'ai:connections.howTitle' | translate }}</h3></div>
          <div class="card-content space-y-3 text-sm">
            <p class="text-muted-foreground">{{ 'ai:connections.howHint' | translate }}</p>
            <div class="flex items-center gap-2 rounded-md border border-border px-3 py-2 font-mono text-xs">
              <span class="min-w-0 flex-1 truncate">{{ mcpUrl }}</span>
              <ds-copy-button [text]="mcpUrl" />
            </div>
            <p class="text-xs text-muted-foreground">{{ 'ai:connections.readOnly' | translate }}</p>
            <p class="text-xs text-muted-foreground">
              {{ 'ai:connections.skills' | translate }}
              <a [href]="skillsUrl" target="_blank" rel="noreferrer" class="font-medium text-brand-teal hover:underline">dooservice-skills</a>
            </p>
            <div class="flex items-center gap-2 rounded-md border border-border px-3 py-2 font-mono text-xs">
              <span class="min-w-0 flex-1 truncate">{{ skillsInstall }}</span>
              <ds-copy-button [text]="skillsInstall" />
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h3 class="card-title">{{ 'ai:connections.title' | translate }}</h3></div>
          <div class="card-content max-h-96 overflow-y-auto px-0">
            <ds-grant-list [grants]="grants()" />
            <ds-odoo-authorization-list />
          </div>
        </div>
      </div>
    </ds-settings-layout>
  `,
})
export class AgentConnections {
  private readonly mine = inject(AgentGrants).mine();

  protected readonly mcpUrl = inject(AppConfig).mcpUrl;
  protected readonly skillsUrl = SKILLS_URL;
  protected readonly skillsInstall = SKILLS_INSTALL;
  protected readonly grants = computed(() => this.mine.data() ?? []);
}
