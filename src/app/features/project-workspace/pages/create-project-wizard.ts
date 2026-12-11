import { Component, computed, effect, inject, signal } from '@angular/core';
import { type TreeValidationResult, form, submit, validateStandardSchema } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { ActiveOrganization } from '@core/session/active-organization';
import { AgentRules, Agents } from '@features/agents';
import { ProvisionProgress, ProvisionProgressModal } from '@features/environments';
import { Projects } from '@features/projects';
import { WizardNav } from '@shared/ui/wizard-nav';
import { WizardSteps } from '@shared/ui/wizard-steps';
import { RepoSelection } from '../data/repo-selection';
import { CREATE_PROJECT_START, STEP_FIELDS, WIZARD_STEP_IDS } from '../domain/constants';
import type { CreateProjectValues, WizardStepId } from '../domain/create-project.model';
import { CreateProjectSchemas } from '../domain/create-project-schemas';
import { AdminStep } from '../ui/admin-step';
import { ReviewStep } from '../ui/review-step';
import { BasicsStep } from './basics-step';
import { RepositoryStep } from './repository-step';
import { ResourcesStep } from './resources-step';

@Component({
  selector: 'ds-create-project-wizard',
  imports: [TranslatePipe, ProvisionProgressModal, WizardNav, WizardSteps, AdminStep, ReviewStep, BasicsStep, RepositoryStep, ResourcesStep],
  templateUrl: './create-project-wizard.html',
})
export class CreateProjectWizard {
  private readonly translations = inject(Translations);
  private readonly failures = inject(FailureTexts);
  private readonly router = inject(Router);
  private readonly organization = inject(ActiveOrganization);
  private readonly schemas = inject(CreateProjectSchemas);
  private readonly projects = inject(Projects);

  private readonly creation = this.projects.create();
  private readonly placement = inject(Agents).placementOptions();
  protected readonly progress = inject(ProvisionProgress).track();
  private readonly createdProjectId = signal<string | null>(null);

  protected readonly values = signal<CreateProjectValues>({ ...CREATE_PROJECT_START });
  protected readonly createForm = form(this.values, path => {
    validateStandardSchema(path.name, this.schemas.name);
    validateStandardSchema(path.agent_pk, this.schemas.server);
    validateStandardSchema(path.production_workers, this.schemas.workers);
    validateStandardSchema(path.odoo_version, this.schemas.version);
    validateStandardSchema(path.timezone, this.schemas.timezone);
    validateStandardSchema(path.language, this.schemas.language);
    validateStandardSchema(path.admin_email, this.schemas.email);
    validateStandardSchema(path.admin_password, this.schemas.password);
  }, {
    submission: { action: () => this.create() },
  });

  private readonly name = computed(() => this.values().name);
  protected readonly nameCheck = this.projects.nameAvailable(this.name, () => ({
    agentPk: this.values().agent_pk,
    orgId: this.organization.id() ?? undefined,
  }));
  private readonly nameTaken = computed(() => this.nameCheck.data() === false);
  protected readonly repo = new RepoSelection(this.name);
  protected readonly agents = computed(() => this.placement.data()?.agents ?? []);

  protected readonly stepIndex = signal(0);
  protected readonly stepId = computed(() => WIZARD_STEP_IDS[this.stepIndex()]);
  protected readonly isLastStep = computed(() => this.stepIndex() === WIZARD_STEP_IDS.length - 1);
  protected readonly steps = computed(() => WIZARD_STEP_IDS.map(id => ({
    id,
    label: this.translations.translate(`projects:createForm.wizard.steps.${id}`),
  })));
  protected readonly nextDisabled = computed(() =>
    (this.stepId() === 'basics' && (this.agents().length === 0 || this.nameTaken())) || (this.stepId() === 'review' && this.nameTaken()));
  protected readonly loading = computed(() => this.creation.isPending() || this.repo.creatingRepo());
  protected readonly serverName = computed(() => {
    const { agent_pk } = this.values();
    const server = this.agents().find(agent => agent.id === agent_pk);
    return server ? AgentRules.displayName(server) : agent_pk;
  });
  protected readonly repoSummary = computed(() => {
    const mode = this.repo.mode();
    if (mode === 'create') {
      return `${this.repo.owner()}/${this.repo.newRepoName() || this.name()}`;
    }
    return mode === 'link' ? this.repo.repo() : this.translations.translate('projects:createForm.wizard.noRepository');
  });

  constructor() {
    effect(() => {
      const projectId = this.createdProjectId();
      if (this.progress.state().status === 'completed' && projectId) {
        void this.router.navigate(['/projects', projectId]);
      }
    });
  }

  protected goTo(index: number): void {
    this.stepIndex.set(Math.max(0, Math.min(index, WIZARD_STEP_IDS.length - 1)));
  }

  protected goToStep(stepId: WizardStepId): void {
    this.goTo(WIZARD_STEP_IDS.indexOf(stepId));
  }

  protected goBack(): void {
    this.goTo(this.stepIndex() - 1);
  }

  /** The last step creates the project. */
  protected next(): void {
    if (this.isLastStep()) {
      void submit(this.createForm);
      return;
    }
    const fields = STEP_FIELDS[this.stepId()].map(field => this.createForm[field]());
    fields.forEach(field => field.markAsTouched());
    if (fields.some(field => field.invalid()) || (this.stepId() === 'basics' && this.nameTaken())) {
      return;
    }
    this.goTo(this.stepIndex() + 1);
  }

  protected closeProgress(): void {
    const projectId = this.createdProjectId();
    if (projectId) {
      void this.router.navigate(['/projects', projectId]);
    }
  }

  /** Creates or finds the repository, then the project, and follows the job that builds its production. */
  private async create(): Promise<TreeValidationResult> {
    const values = this.values();
    try {
      const repository = await this.repo.resolve(values.name);
      const created = await this.creation.mutateAsync({
        name: values.name,
        agent_pk: values.agent_pk,
        production_workers: values.production_workers,
        org_id: this.organization.id(),
        has_repository: this.repo.mode() !== 'none',
        odoo_version: values.odoo_version,
        timezone: values.timezone,
        language: values.language,
        admin_email: values.admin_email,
        admin_password: values.admin_password,
        repo_full_name: repository?.full_name || null,
        repo_id: repository?.id || 0,
        default_branch: repository?.default_branch ?? 'main',
      });
      this.createdProjectId.set(created.project_id);
      this.progress.follow({ job_id: created.env_job_id, nats_creds: created.nats_creds ?? null, nats_ws_url: created.nats_ws_url });
    } catch (error) {
      toast.error(this.translations.translate('projects:createFailed'), {
        description: this.failures.messageOf(error, this.translations.translate('projects:createUnreachable')),
      });
    }
    return undefined;
  }
}
