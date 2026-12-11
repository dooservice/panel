import { Service, computed, inject } from '@angular/core';
import { FieldSchemas } from '@core/forms/field-schemas';
import { GitHub } from '@features/github';
import { Projects } from '@features/projects';
import { EnvWizard } from '../domain/env-wizard';
import type { EnvDraft } from '../domain/wizard.model';

@Service()
export class EnvWizards {
  private readonly projects = inject(Projects);
  private readonly github = inject(GitHub);
  private readonly schemas = inject(FieldSchemas);

  /** Call it in an injection context. */
  create(initial: EnvDraft, projectId: () => string): EnvWizard {
    const project = this.projects.byId(projectId);
    const withRepository = computed(() => Boolean(project()?.has_repository));
    const listed = this.github.branches(() => (withRepository() ? project()?.repo_full_name : null));
    const branches = computed(() => listed.data() ?? []);
    return new EnvWizard(initial, withRepository, branches, value => this.schemas.email.safeParse(value).success);
  }
}
