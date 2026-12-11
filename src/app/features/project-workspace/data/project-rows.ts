import { type Signal, Service, computed, inject } from '@angular/core';
import { Agents } from '@features/agents';
import { Alerts } from '@features/alerts';
import type { Project } from '@features/projects';
import type { ProjectRow } from '../domain/workspace.model';
import { ProjectOverviews } from './project-overviews';

@Service()
export class ProjectRows {
  private readonly overviews = inject(ProjectOverviews);
  private readonly agents = inject(Agents);
  private readonly alerts = inject(Alerts);

  /** Call it in an injection context. */
  of(projects: () => Project[]): Signal<ProjectRow[]> {
    const summaries = this.overviews.summaries();
    const agents = this.agents.list();
    const alerts = this.alerts.open();
    return computed(() => {
      const summaryOf = new Map((summaries.data() ?? []).map(summary => [summary.project_id, summary]));
      const serverOf = new Map((agents.data() ?? []).map(agent => [agent.id, agent.name]));
      const alertsOf = new Map<string, number>();
      for (const alert of alerts.data() ?? []) {
        if (alert.state === 'opened' && alert.project_id) {
          alertsOf.set(alert.project_id, (alertsOf.get(alert.project_id) ?? 0) + 1);
        }
      }
      return projects().map(project => ({
        project,
        summary: summaryOf.get(project.id) ?? null,
        server: serverOf.get(project.agent_pk) ?? '',
        alerts: alertsOf.get(project.id) ?? 0,
      }));
    });
  }
}
