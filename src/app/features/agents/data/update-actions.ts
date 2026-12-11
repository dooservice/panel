import { Service, computed, inject } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureTexts } from '@core/http/failure-texts';
import { Translations } from '@core/i18n/translations';
import { Jobs } from '@features/jobs';
import type { Agent, AgentUpdateAction, UpdateAction } from '../domain/agent.model';
import { AgentRules } from '../domain/agent-rules';
import { APPLY_SHARED_CAPABILITY } from '../domain/constants';
import { ServerUpdates } from './server-updates';

/** Call in an injection context. */
@Service()
export class UpdateActions {
  private readonly updates = inject(ServerUpdates);
  private readonly jobs = inject(Jobs);
  private readonly translations = inject(Translations);
  private readonly failures = inject(FailureTexts);

  agentUpdate(agent: () => Agent, canManage: () => boolean): AgentUpdateAction {
    const update = this.updates.update(() => agent().id);
    const asked = computed(() => this.hasOpenJob('agent.update', agent()));
    const installable = computed(() => {
      const current = agent();
      return current.update_state === 'available' && (current.update_available || AgentRules.takesPlatformNow(current));
    });
    const waiting = computed(() => update.isPending() || (asked() && (installable() || agent().update_state === 'installing')));
    const offered = computed(() => {
      const current = agent();
      return canManage() && current.online && !!current.agent_version && (installable() || current.update_state === 'failed');
    });
    return {
      offered,
      waiting,
      rolledBack: computed(() => AgentRules.rolledBack(agent())),
      state: computed(() => (waiting() ? 'installing' : agent().update_state)),
      start: () => update.mutate(undefined, {
        onSuccess: () => toast(this.translations.translate('agents:update.requested'), {
          description: this.translations.translate('agents:update.requestedDetail'),
        }),
        onError: error => toast.error(this.translations.translate('agents:update.failed'), {
          description: this.failures.messageOf(error, this.translations.translate('agents:update.unreachable')),
        }),
      }),
    };
  }

  /** Brings outdated shared pieces up to the platform the server already adopted. */
  sharedApply(agent: () => Agent, canManage: () => boolean): UpdateAction {
    const apply = this.updates.applyShared(() => agent().id);
    return {
      offered: computed(() => {
        const current = agent();
        return canManage() && current.online && !AgentRules.platformBehind(current)
          && AgentRules.outdatedPieces(current).length > 0 && current.capabilities.includes(APPLY_SHARED_CAPABILITY);
      }),
      waiting: computed(() => apply.isPending() || this.hasOpenJob('platform.apply_shared', agent())),
      start: () => apply.mutate(undefined, {
        onSuccess: () => toast(this.translations.translate('agents:server.applyingShared')),
        onError: error => toast.error(this.translations.translate('agents:server.applySharedFailed'), {
          description: this.failures.messageOf(error, error.message),
        }),
      }),
    };
  }

  private hasOpenJob(kind: string, agent: Agent): boolean {
    return (this.jobs.open.data() ?? []).some(job => job.kind === kind && job.agent_pk === agent.id && job.status !== 'failed');
  }
}
