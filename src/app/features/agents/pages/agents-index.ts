import { Component, computed, inject, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCirclePlus } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { AlertBanner, Alerts } from '@features/alerts';
import { DashboardLayout } from '@features/shell';
import { Button } from '@shared/ui/button';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { LoadFailure } from '@shared/ui/load-failure';
import { Agents } from '../data/agents';
import { AgentCard } from '../ui/agent-card';
import { ServersEmpty } from '../ui/servers-empty';
import { AddServerDialog } from './add-server-dialog';
import { CloudServerOrders } from './cloud-server-orders';
import { EnrollmentInvitations } from './enrollment-invitations';

@Component({
  selector: 'ds-agents-index',
  imports: [
    NgIcon, TranslatePipe, AlertBanner, DashboardLayout, Button, ContentSkeleton, LoadFailure, AgentCard, ServersEmpty, AddServerDialog,
    CloudServerOrders, EnrollmentInvitations,
  ],
  viewProviders: [provideIcons({ lucideCirclePlus })],
  template: `
    <ds-dashboard-layout [title]="'agents:servers' | translate" [breadcrumbs]="breadcrumbs()">
      @if (!agents.isPending()) {
        <span titleNote class="font-sans text-base font-medium tabular-nums text-muted-foreground">({{ agents.data()?.length ?? 0 }})</span>
      }
      <button actions dsButton type="button" data-tour="add-server" (click)="adding.set(true)">
        <ng-icon name="lucideCirclePlus" size="1rem" />
        {{ 'agents:addServer' | translate }}
      </button>

      <div class="grid gap-4">
        <ds-alert-banner />
        <ds-enrollment-invitations />
        <ds-cloud-server-orders />

        @if (agents.isPending()) {
          <ds-content-skeleton />
        } @else if (agents.isError()) {
          <ds-load-failure [error]="agents.error()" [fallback]="'agents:failedToLoad' | translate" (retry)="agents.refetch()" />
        } @else if (cards().length === 0) {
          <ds-servers-empty (add)="adding.set(true)" />
        } @else {
          <div data-tour="server-list" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
            @for (card of cards(); track card.agent.id) {
              <ds-agent-card [agent]="card.agent" [openAlerts]="card.openAlerts" [critical]="card.critical" />
            }
          </div>
        }
      </div>

      <ds-add-server-dialog [(open)]="adding" />
    </ds-dashboard-layout>
  `,
})
export class AgentsIndex {
  private readonly translations = inject(Translations);

  protected readonly agents = inject(Agents).list();
  private readonly alerts = inject(Alerts).open();

  protected readonly adding = signal(false);
  protected readonly breadcrumbs = computed(() => [{ label: this.translations.translate('agents:servers') }]);
  protected readonly cards = computed(() => {
    const openAlerts = this.alerts.data() ?? [];
    return (this.agents.data() ?? []).map(agent => {
      const mine = openAlerts.filter(alert => alert.agent_id === agent.id);
      return { agent, openAlerts: mine.length, critical: mine.some(alert => alert.severity !== 'warning') };
    });
  });
}
