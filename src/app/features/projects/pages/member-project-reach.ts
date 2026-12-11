import { Component, computed, inject, input } from '@angular/core';
import { Translations } from '@core/i18n/translations';
import { OrgRules, type OrgMember } from '@features/orgs';
import { Projects } from '../data/projects';

@Component({
  selector: 'ds-member-project-reach',
  template: `{{ label() }}`,
  host: { class: 'hidden text-xs text-muted-foreground sm:inline' },
})
export class MemberProjectReach {
  private readonly translations = inject(Translations);
  private readonly projects = inject(Projects).list();

  readonly member = input.required<OrgMember>();

  private readonly scoped = computed(() => OrgRules.isScoped(this.member().role));
  private readonly reach = computed(() => {
    const member = this.member();
    return !this.scoped() || member.scope === 'all'
      ? this.translations.translate('orgs:members.allProjects', { count: this.projects.data()?.length ?? 0 })
      : this.translations.translate('orgs:members.someProjects', { count: member.project_ids.length });
  });
  private readonly production = computed(() => {
    const member = this.member();
    if (!this.scoped()) {
      return this.translations.translate('orgs:members.productionAlways');
    }
    return member.role === 'developer' && member.production_console
      ? this.translations.translate('orgs:members.production')
      : '';
  });

  protected readonly label = computed(() =>
    this.production() ? `${this.reach()} · ${this.production()}` : this.reach(),
  );
}
