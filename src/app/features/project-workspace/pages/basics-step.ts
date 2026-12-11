import { Component, booleanAttribute, computed, effect, inject, input } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { type Agent, AgentRules } from '@features/agents';
import { FieldErrorPipe } from '@shared/forms/field-error-pipe';
import { OdooVersions } from '../data/odoo-versions';
import type { CreateProjectValues, PlacementChoice } from '../domain/create-project.model';
import { OdooVersionPicker } from '../ui/odoo-version-picker';
import { PlacementPicker } from '../ui/placement-picker';
import { ProjectNameField } from '../ui/project-name-field';

/** The latest version is chosen until another is. */
@Component({
  selector: 'ds-basics-step',
  imports: [
    TranslatePipe, FieldErrorPipe, OdooVersionPicker, PlacementPicker,
    ProjectNameField,
  ],
  template: `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">{{ 'projects:createForm.title' | translate }}</h3>
        <p class="card-description">{{ 'projects:createForm.description' | translate }}</p>
      </div>
      <div class="card-content space-y-6">
        <ds-project-name-field [field]="form().name" [available]="nameAvailable()" [checking]="checkingName()" />
        <ds-odoo-version-picker
          [versions]="versions.data()"
          [failed]="versions.isError()"
          [value]="form().odoo_version().value()"
          (chosen)="form().odoo_version().value.set($event)"
        />
        <ds-placement-picker
          [choices]="choices()"
          [value]="form().agent_pk().value()"
          [error]="form().agent_pk | fieldError"
          (chosen)="chooseServer($event)"
        />
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class BasicsStep {
  readonly form = input.required<FieldTree<CreateProjectValues>>();
  readonly agents = input.required<Agent[]>();
  readonly nameAvailable = input<boolean>();
  readonly checkingName = input(false, { transform: booleanAttribute });

  protected readonly versions = inject(OdooVersions).list();
  protected readonly choices = computed(() => this.agents().map<PlacementChoice>(agent => ({
    id: agent.id,
    title: AgentRules.displayName(agent),
    subtitle: agent.region || agent.server_ip,
    note: agent.mem_total_gb === null || agent.mem_used_gb === null
      ? null
      : `${Math.max(0, agent.mem_total_gb - agent.mem_used_gb).toFixed(1)} / ${agent.mem_total_gb.toFixed(1)} GB`,
  })));

  constructor() {
    effect(() => {
      const version = this.form().odoo_version();
      const latest = this.versions.data()?.latest;
      if (!version.value() && latest) {
        version.value.set(latest);
      }
    });
  }

  protected chooseServer(agentPk: string): void {
    const server = this.form().agent_pk();
    server.value.set(agentPk);
    server.markAsTouched();
  }
}
