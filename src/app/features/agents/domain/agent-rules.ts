import type { Agent, ServerState } from './agent.model';
import { PLATFORM_NOW_CAPABILITY, SHARED_PIECES } from './constants';

export class AgentRules {
  static displayName(agent: Agent): string {
    return agent.name || agent.agent_id;
  }

  /** Starting until the agent first reports in. */
  static state(agent: Agent): ServerState {
    if (agent.online) {
      return 'online';
    }
    return agent.last_seen === null ? 'starting' : 'offline';
  }

  static outdatedPieces(agent: Agent): string[] {
    return SHARED_PIECES.filter(name => agent.platform.components[name] && !agent.platform.components[name].current);
  }

  static hasPending(agent: Agent): boolean {
    return agent.update_state !== 'up_to_date' || agent.platform.environments_pending_image.length > 0;
  }

  static platformBehind(agent: Agent): boolean {
    return !!agent.latest_platform && agent.platform.adopted !== agent.latest_platform;
  }

  static takesPlatformNow(agent: Agent): boolean {
    return agent.capabilities.includes(PLATFORM_NOW_CAPABILITY);
  }

  /** The agent went back to its previous version after an update failed. */
  static rolledBack(agent: Agent): boolean {
    return Boolean(agent.update_failed) && agent.update_failed !== agent.agent_version;
  }

  static updateFailed(agent: Agent): boolean {
    return agent.platform.state === 'failed' || AgentRules.rolledBack(agent);
  }
}
