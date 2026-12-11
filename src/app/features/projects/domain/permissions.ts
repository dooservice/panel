import type { Permission } from './project.model';

/** No client-side role table: projects can override it, so the server decides. */
export class Permissions {
  static allows(permissions: Permission[] | undefined, permission: Permission): boolean {
    return permissions?.includes(permission) ?? false;
  }
}
