import type { InvalidateQueryFilters, Query } from '@tanstack/angular-query';
import { AgentKeys } from '@features/agents/data/agent-keys';
import { AlertKeys } from '@features/alerts/data/alert-keys';
import { EnvironmentKeys } from '@features/environments/data/environment-keys';
import { OrgKeys } from '@features/orgs/data/org-keys';
import { WorkspaceKeys } from '@features/project-workspace/data/workspace-keys';
import { OPEN_JOBS_KEY } from '../query/query.constants';
import { KEPT_ON_RESYNC } from './live.constants';
import type { LiveNotice } from './live.model';

export class NoticeRefresh {
  /** Everything but the session and the bootstrap, after notices may have been missed. */
  static readonly resync: InvalidateQueryFilters = {
    predicate: (query: Query) => !KEPT_ON_RESYNC.has(query.queryKey[0]),
  };

  static filtersFor(notice: LiveNotice): InvalidateQueryFilters[] {
    switch (notice.kind) {
      case 'agent.updated':
        return [{ queryKey: AgentKeys.servers(notice.orgId) }, { queryKey: ['project-overview'] }];
      case 'alert.created':
      case 'alert.resolved':
        return [{ queryKey: AlertKeys.of(notice.orgId) }];
      case 'job.updated':
        return NoticeRefresh.forJob(notice);
      case 'environment.updated':
        return [
          { queryKey: EnvironmentKeys.list(NoticeRefresh.textOf(notice, 'project')) },
          { queryKey: WorkspaceKeys.summaries(notice.orgId) },
        ];
      case 'members.updated':
        return [{ queryKey: OrgKeys.members(notice.orgId) }, { queryKey: OrgKeys.invitations(notice.orgId) }];
      default:
        return [];
    }
  }

  private static forJob(notice: LiveNotice): InvalidateQueryFilters[] {
    const jobId = NoticeRefresh.textOf(notice, 'id');
    const environmentId = NoticeRefresh.textOf(notice, 'environment_id');
    return [
      { queryKey: OPEN_JOBS_KEY },
      { queryKey: ['jobs', 'history', notice.orgId] },
      ...(jobId ? [{ queryKey: ['jobs', jobId] }] : []),
      ...(environmentId
        ? ['backups', 'deployments', 'submodules'].map(name => NoticeRefresh.forEnvironment(name, environmentId))
        : []),
    ];
  }

  private static textOf(notice: LiveNotice, field: string): string {
    const value = notice.body[field];
    return typeof value === 'string' ? value : '';
  }

  /** Also matches the environment's activity. */
  private static forEnvironment(queryName: string, environmentId: string): InvalidateQueryFilters {
    return {
      predicate: (query: Query) => {
        const [name, , queryEnvironmentId, part] = query.queryKey;
        return name === queryName && queryEnvironmentId === environmentId && (part === undefined || part === 'activity');
      },
    };
  }
}
