import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { FailureTexts } from '@core/http/failure-texts';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Session } from '@core/session/session';
import { AuthLayout } from '@features/auth';
import { Button } from '@shared/ui/button';
import { AgentConsent } from '../data/agent-consent';
import type { ConsentRequest, GrantLevel } from '../domain/ai.model';
import { ConsentOrgSelect } from '../ui/consent-org-select';
import { LevelPicker } from '../ui/level-picker';
import { ProjectPicker } from '../ui/project-picker';

/** A level no chosen project allows falls back to reading. */
@Component({
  selector: 'ds-consent-form',
  imports: [TranslatePipe, AuthLayout, Button, ConsentOrgSelect, LevelPicker, ProjectPicker],
  template: `
    <ds-auth-layout [title]="'ai:consent.title' | translate: { client: request().client_name }" wide>
      <div class="space-y-4 text-sm">
        <p class="text-center text-muted-foreground">{{ 'ai:consent.as' | translate: { email: email() } }}</p>

        @if (request().orgs.length > 1) {
          <ds-consent-org-select [orgs]="request().orgs" [value]="orgId()" (changed)="orgId.set($event)" />
        }

        @if (org(); as org) {
          @if (!org.enabled) {
            <p class="rounded-md border border-border p-3 text-muted-foreground">{{ 'ai:consent.closed' | translate }}</p>
          } @else if (org.projects.length === 0) {
            <p class="text-muted-foreground">{{ 'ai:consent.noProjects' | translate }}</p>
          } @else {
            <ds-project-picker [projects]="org.projects" [(chosen)]="chosen" />
            <ds-level-picker [level]="granted()" [allowed]="allowed()" (levelChange)="level.set($event)" />
          }
        }

        @if (failure(); as message) {
          <p class="text-red-600">{{ message }}</p>
        }

        <div class="grid grid-cols-2 gap-2">
          <button dsButton variant="outline" type="button" class="h-9 w-full sm:w-full" [disabled]="answer.isPending()" (click)="deny()">
            {{ 'ai:consent.cancel' | translate }}
          </button>
          <button dsButton type="button" class="h-9 w-full sm:w-full" [loading]="approving()" [disabled]="!canAllow()" (click)="allow()">
            {{ 'ai:consent.allow' | translate }}
          </button>
        </div>
        <p class="text-center text-xs text-muted-foreground">{{ 'ai:consent.back' | translate: { host: request().redirect_host } }}</p>
      </div>
    </ds-auth-layout>
  `,
})
export class ConsentForm {
  private readonly failures = inject(FailureTexts);
  private readonly session = inject(Session);

  readonly requestId = input.required<string>();
  readonly request = input.required<ConsentRequest>();

  protected readonly answer = inject(AgentConsent).answer(this.requestId);

  protected readonly orgId = linkedSignal(() => {
    const orgs = this.request().orgs;
    return (orgs.find(org => org.enabled && org.projects.length > 0) ?? orgs[0])?.id ?? '';
  });
  protected readonly chosen = linkedSignal<string, string[]>({ source: this.orgId, computation: () => [] });
  protected readonly level = signal<GrantLevel>('read');

  protected readonly email = computed(() => this.session.user()?.email ?? '');
  protected readonly org = computed(() => this.request().orgs.find(org => org.id === this.orgId()) ?? null);
  protected readonly allowed = computed<Record<GrantLevel, boolean>>(() => {
    const projects = this.org()?.projects ?? [];
    return {
      read: true,
      work: projects.some(project => project.can_work),
      propose: projects.some(project => project.can_propose),
    };
  });
  protected readonly granted = computed<GrantLevel>(() => this.allowed()[this.level()] ? this.level() : 'read');
  protected readonly canAllow = computed(() => this.org()?.enabled === true && this.chosen().length > 0 && !this.answer.isPending());
  protected readonly approving = computed(() => this.answer.isPending() && this.answer.variables()?.approve === true);
  protected readonly failure = computed(() => {
    const error = this.answer.error();
    return error ? this.failures.ofError(error).message : '';
  });

  protected deny(): void {
    this.answer.mutate({ approve: false });
  }

  protected allow(): void {
    this.answer.mutate({ approve: true, org_id: this.orgId(), project_ids: this.chosen(), level: this.granted() });
  }
}
