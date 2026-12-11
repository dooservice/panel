import { Component, inject, input } from '@angular/core';
import { ServerUpdates } from '../data/server-updates';
import { UpdateActions } from '../data/update-actions';
import type { Agent } from '../domain/agent.model';
import { ReleaseNotesCard } from '../ui/release-notes-card';
import { UpdateSequenceCard } from '../ui/update-sequence-card';
import { UpdateStatusCard } from '../ui/update-status-card';
import { VersionsCard } from '../ui/versions-card';

@Component({
  selector: 'ds-server-updates-tab',
  imports: [ReleaseNotesCard, UpdateSequenceCard, UpdateStatusCard, VersionsCard],
  template: `
    <div class="grid gap-4 lg:grid-cols-2">
      <ds-update-status-card
        [agent]="agent()"
        [state]="update.state()"
        [rolledBack]="update.rolledBack()"
        [updateOffered]="update.offered()"
        [updateWaiting]="update.waiting()"
        [sharedOffered]="shared.offered()"
        [sharedWaiting]="shared.waiting()"
        (updateNow)="update.start()"
        (applyShared)="shared.start()"
      />
      <ds-versions-card [agent]="agent()" />
    </div>
    @if (rollout.data(); as current) {
      <ds-release-notes-card [agent]="agent()" [rollout]="current" />
    }
    @if (canManage()) {
      <ds-update-sequence-card [agent]="agent()" />
    }
  `,
  host: { class: 'grid gap-4' },
})
export class ServerUpdatesTab {
  private readonly actions = inject(UpdateActions);

  readonly agent = input.required<Agent>();
  readonly canManage = input.required<boolean>();

  protected readonly rollout = inject(ServerUpdates).rollout();
  protected readonly update = this.actions.agentUpdate(this.agent, this.canManage);
  protected readonly shared = this.actions.sharedApply(this.agent, this.canManage);
}
