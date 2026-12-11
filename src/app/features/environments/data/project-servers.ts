import { type Signal, Service, computed, inject } from '@angular/core';
import { type Agent, Agents } from '@features/agents';
import { Projects } from '@features/projects';
import type { OdooImage } from '../domain/environment.model';

@Service()
export class ProjectServers {
  private readonly projects = inject(Projects);
  private readonly agents = inject(Agents);

  /** The project's server; null while either list loads. Call it in an injection context. */
  of(projectId: () => string): Signal<Agent | null> {
    const project = this.projects.byId(projectId);
    const agents = this.agents.list();
    return computed(() => agents.data()?.find(agent => agent.id === project()?.agent_pk) ?? null);
  }

  can(projectId: () => string, capability: string): Signal<boolean> {
    const server = this.of(projectId);
    return computed(() => server()?.capabilities.includes(capability) ?? false);
  }

  /** Null until its server reports it. */
  odooImage(projectId: () => string, environmentId: () => string, odooVersion: () => string): Signal<OdooImage | null> {
    const server = this.of(projectId);
    return computed(() => {
      const platform = server()?.platform;
      const running = platform?.environment_revisions?.[environmentId()];
      if (!platform || running === undefined) {
        return null;
      }
      return {
        current: running || '—',
        pinned: platform.odoo_revisions?.[odooVersion()] || '—',
        pending: platform.environments_pending_image.includes(environmentId()),
        rejected: platform.environments_rejecting_image.includes(environmentId()),
      };
    });
  }
}
