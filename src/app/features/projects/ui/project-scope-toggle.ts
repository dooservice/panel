import { Component, model } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import type { ProjectScope } from '@features/orgs';

@Component({
  selector: 'ds-project-scope-toggle',
  imports: [TranslatePipe],
  template: `
    @for (option of options; track option.value) {
      <button
        type="button"
        role="radio"
        [attr.aria-checked]="scope() === option.value"
        class="rounded px-3 py-1.5 text-xs font-medium transition-colors"
        [class]="scope() === option.value ? 'bg-brand-teal text-white' : 'text-muted-foreground hover:text-foreground'"
        (click)="scope.set(option.value)"
      >
        {{ option.label | translate }}
      </button>
    }
  `,
  host: { role: 'radiogroup', class: 'inline-flex rounded-md border border-border bg-card p-0.5' },
})
export class ProjectScopeToggle {
  readonly scope = model.required<ProjectScope>();

  protected readonly options: { value: ProjectScope; label: string }[] = [
    { value: 'all', label: 'orgs:members.scopeAll' },
    { value: 'selected', label: 'orgs:members.scopeSelected' },
  ];
}
