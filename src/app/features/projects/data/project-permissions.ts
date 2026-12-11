import { type Signal, Service, computed, inject } from '@angular/core';
import { Permissions } from '../domain/permissions';
import type { Permission } from '../domain/project.model';
import { Projects } from './projects';

/** Each method reads the project list, so call it in an injection context. */
@Service()
export class ProjectPermissions {
  private readonly projects = inject(Projects);

  can(permission: Permission, projectId: () => string): Signal<boolean> {
    const project = this.projects.byId(projectId);
    return computed(() => Permissions.allows(project()?.permissions, permission));
  }

  /** Like `can`, but false while the project is locked. */
  canWhenUnlocked(permission: Permission, projectId: () => string): Signal<boolean> {
    const project = this.projects.byId(projectId);
    return computed(() => Permissions.allows(project()?.permissions, permission) && !project()?.locked);
  }
}
