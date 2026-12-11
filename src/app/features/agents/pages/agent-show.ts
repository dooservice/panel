import { Component, computed, effect, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideHardDrive, lucideInfo, lucideRefreshCw, lucideSettings2, lucideTriangleAlert } from '@ng-icons/lucide';
import { Translations } from '@core/i18n/translations';
import { ActiveOrganization } from '@core/session/active-organization';
import { AlertList, Alerts, OpenAlerts } from '@features/alerts';
import { DashboardLayout } from '@features/shell';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { type TabItem, TabNav } from '@shared/ui/tab-nav';
import { Agents } from '../data/agents';
import { AgentRules } from '../domain/agent-rules';
import { SERVER_TABS } from '../domain/constants';
import { ServerPills } from '../ui/server-pills';
import { RemoveServerCard } from './remove-server-card';
import { ServerNetworkCard } from './server-network-card';
import { ServerOverview } from './server-overview';
import { ServerStorageTab } from './server-storage-tab';
import { ServerUpdatesTab } from './server-updates-tab';
import { StatusPageCard } from './status-page-card';
import { TimezonePrompt } from './timezone-prompt';
import { UpdateSettingsCard } from './update-settings-card';

@Component({
  selector: 'ds-agent-show',
  imports: [
    AlertList, OpenAlerts, DashboardLayout, ContentSkeleton, TabNav, ServerPills, RemoveServerCard, ServerNetworkCard, ServerOverview,
    ServerStorageTab, ServerUpdatesTab, StatusPageCard, TimezonePrompt, UpdateSettingsCard,
  ],
  viewProviders: [provideIcons({ lucideHardDrive, lucideInfo, lucideRefreshCw, lucideSettings2, lucideTriangleAlert })],
  template: `
    @if (found.isPending()) {
      <ds-dashboard-layout [title]="serversLabel()">
        <ds-content-skeleton />
      </ds-dashboard-layout>
    } @else if (agent(); as server) {
      <ds-dashboard-layout [title]="name()" [description]="subtitle()" [breadcrumbs]="breadcrumbs()">
        <ds-server-pills actions [agent]="server" />
        <div class="grid gap-5">
          @if (canConfigure()) {
            <ds-timezone-prompt [agent]="server" />
          }
          <nav dsTabNav data-tour="server-nav" [items]="tabs()" (tabSelect)="go($event.id)"></nav>
          @switch (tab()) {
            @case ('overview') {
              <div data-tour="server-overview">
                <ds-server-overview [agent]="server" [canManage]="canConfigure()" (go)="go($event)" />
              </div>
            }
            @case ('updates') {
              <ds-server-updates-tab [agent]="server" [canManage]="canConfigure()" />
            }
            @case ('storage') {
              <ds-server-storage-tab [agent]="server" [canManage]="canConfigure()" />
            }
            @case ('alerts') {
              <div class="grid gap-4">
                <ds-open-alerts [scope]="scope()" />
                <ds-alert-list [scope]="scope()" />
              </div>
            }
            @case ('settings') {
              <div class="grid gap-4">
                <ds-update-settings-card [agent]="server" />
                <ds-server-network-card [agent]="server" />
                <ds-status-page-card [agent]="server" />
                <ds-remove-server-card [agent]="server" />
              </div>
            }
          }
        </div>
      </ds-dashboard-layout>
    }
  `,
})
export class AgentShow {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly translations = inject(Translations);
  private readonly organization = inject(ActiveOrganization);

  readonly agentPk = input.required<string>();

  protected readonly found = inject(Agents).one(this.agentPk);
  private readonly openAlerts = inject(Alerts).scoped(() => ({ agentId: this.agentPk() }));
  private readonly fragment = toSignal(this.route.fragment);

  protected readonly agent = computed(() => this.found.data() ?? null);
  protected readonly scope = computed(() => ({ agentId: this.agentPk() }));
  protected readonly serversLabel = computed(() => this.translations.translate('agents:servers'));
  protected readonly name = computed(() => {
    const agent = this.agent();
    return agent ? AgentRules.displayName(agent) : '';
  });
  protected readonly breadcrumbs = computed(() => [{ label: this.serversLabel(), href: '/servers' }, { label: this.name() }]);
  protected readonly subtitle = computed(() => {
    const agent = this.agent();
    if (!agent) {
      return '';
    }
    return [
      this.translations.translate(`agents:ownership.${agent.ownership}`),
      agent.region || this.translations.translate('agents:noRegion'),
      agent.server_ip || this.translations.translate('agents:detail.noAddress'),
    ].join(' · ');
  });
  protected readonly canConfigure = computed(() => this.organization.canManage() && this.agent()?.ownership === 'dedicated');
  protected readonly tab = computed(() => {
    const asked = this.fragment() ?? '';
    return SERVER_TABS.find(id => id === asked && (id !== 'settings' || this.canConfigure())) ?? 'overview';
  });
  protected readonly tabs = computed((): TabItem[] => {
    const agent = this.agent();
    const tab = (id: string, icon: string, label: string, count = 0, bad = false): TabItem => ({
      id, icon, label: this.translations.translate(label), count, bad, active: this.tab() === id, tour: `server-tab-${id}`,
    });
    return [
      tab('overview', 'lucideInfo', 'agents:detail.overview'),
      tab('updates', 'lucideRefreshCw', 'agents:server.updates', agent && AgentRules.hasPending(agent) ? 1 : 0),
      tab('storage', 'lucideHardDrive', 'agents:detail.storage'),
      tab('alerts', 'lucideTriangleAlert', 'agents:detail.alerts', this.openAlerts.data()?.length ?? 0, true),
      ...(this.canConfigure() ? [tab('settings', 'lucideSettings2', 'agents:detail.settings')] : []),
    ];
  });

  constructor() {
    effect(() => {
      if (!this.found.isPending() && !this.agent()) {
        void this.router.navigateByUrl('/servers', { replaceUrl: true });
      }
    });
  }

  protected go(tab: string): void {
    void this.router.navigate([], { relativeTo: this.route, fragment: tab === 'overview' ? undefined : tab, replaceUrl: true });
  }
}
