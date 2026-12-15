import { Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { OrgMembers, type OrgMember, type ProjectScope } from '@features/orgs';
import { Button } from '@shared/ui/button';
import { IconInput } from '@shared/ui/icon-input';
import { Input } from '@shared/ui/input';
import { SegmentedChoice } from '@shared/ui/segmented-choice';
import { Spinner } from '@shared/ui/spinner';
import { Projects } from '../data/projects';
import type { ChoiceState } from '../domain/project.model';
import { ProjectChoiceList } from '../ui/project-choice-list';

@Component({
  selector: 'ds-member-scope-panel',
  imports: [Button, IconInput, Input, ProjectChoiceList, SegmentedChoice, Spinner, TranslatePipe],
  viewProviders: [provideIcons({ lucideSearch })],
  template: `
    <div class="space-y-3">
      @if (member().role === 'developer') {
        <div class="space-y-4 rounded-md border border-border bg-card p-5">
          <div>
            <p class="text-sm font-semibold">{{ 'orgs:members.productionConsole' | translate }}</p>
            <p class="text-xs text-muted-foreground">{{ 'orgs:members.productionConsoleHint' | translate }}</p>
          </div>
          <label class="flex cursor-pointer items-start gap-3 text-sm">
            <input #productionBox type="checkbox" class="mt-0.5 accent-brand-teal" [checked]="production()" (change)="production.set(productionBox.checked)" />
            <span>
              <span class="font-medium">{{ 'orgs:members.allowProductionConsole' | translate }}</span>
              <span class="block text-xs text-muted-foreground">{{ 'orgs:members.allowProductionConsoleHint' | translate }}</span>
            </span>
          </label>
        </div>
      }
      <ds-segmented-choice class="w-fit" [options]="scopes()" [value]="scope()" (choose)="chooseScope($event)" />

      @if (scope() === 'selected') {
        <div class="space-y-2">
          <div class="flex items-center gap-2">
            <ds-icon-input icon="lucideSearch">
              <input #searchBox dsInput [value]="search()" [placeholder]="'orgs:members.searchProjects' | translate" (input)="search.set(searchBox.value)" />
            </ds-icon-input>
            <button
              type="button"
              class="shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors"
              [class]="onlyChosen() ? 'border-brand-teal bg-brand-teal-light text-brand-teal' : 'border-border text-muted-foreground hover:bg-muted'"
              (click)="onlyChosen.set(!onlyChosen())"
            >
              {{ 'orgs:members.onlyChosen' | translate: { count: chosen().size } }}
            </button>
          </div>

          @if (projects.isPending()) {
            <div class="flex justify-center py-6">
              <svg dsSpinner class="h-5 w-5 text-muted-foreground" />
            </div>
          } @else if (visible().length === 0) {
            <p class="py-4 text-center text-sm text-muted-foreground">{{ emptyText() | translate }}</p>
          } @else {
            <ds-project-choice-list
              [projects]="visible()"
              [chosen]="chosen()"
              [allState]="visibleState()"
              (projectToggle)="toggle($event)"
              (allToggle)="toggleVisible()"
            />
          }
        </div>
      }

      <div class="flex items-center justify-between gap-3 pt-1">
        <p class="text-xs text-muted-foreground">{{ summary() }}</p>
        <div class="flex gap-2">
          <button dsButton variant="outline" (click)="close()">{{ 'common:cancel' | translate }}</button>
          <button dsButton [loading]="save.isPending()" (click)="submit()">{{ 'orgs:members.saveProjects' | translate }}</button>
        </div>
      </div>

      @if (save.error(); as error) {
        <p class="text-sm text-red-600 dark:text-red-400">{{ error.message }}</p>
      }
    </div>
  `,
  host: { class: 'block border-t bg-muted/40 px-6 py-4' },
})
export class MemberScopePanel {
  private readonly translations = inject(Translations);
  protected readonly projects = inject(Projects).list();
  protected readonly save = inject(OrgMembers).setProjects();

  readonly member = input.required<OrgMember>();
  readonly closed = output();

  protected readonly scope = linkedSignal<ProjectScope>(() => this.member().scope);
  protected readonly production = linkedSignal(() => this.member().production_console);
  protected readonly chosen = linkedSignal<ReadonlySet<string>>(() => new Set(this.member().project_ids));
  protected readonly scopes = computed(() => [
    { value: 'all', label: this.translations.translate('orgs:members.scopeAll') },
    { value: 'selected', label: this.translations.translate('orgs:members.scopeSelected') },
  ]);
  protected readonly search = signal('');
  protected readonly onlyChosen = signal(false);

  private readonly all = computed(() => this.projects.data() ?? []);

  protected readonly visible = computed(() => {
    const needle = this.search().trim().toLowerCase();
    return this.all().filter(project =>
      (!needle || project.name.toLowerCase().includes(needle)) && (!this.onlyChosen() || this.chosen().has(project.id)),
    );
  });

  /** Ticking all acts on what is on screen: with a search active, choosing every project would be a trap. */
  protected readonly visibleState = computed<ChoiceState>(() => {
    const picked = this.visible().filter(project => this.chosen().has(project.id)).length;
    if (picked > 0 && picked === this.visible().length) {
      return 'on';
    }
    return picked > 0 ? 'partial' : 'off';
  });

  protected readonly emptyText = computed(() =>
    this.all().length === 0 ? 'orgs:members.noProjects' : 'orgs:members.noMatches',
  );

  protected readonly summary = computed(() =>
    this.scope() === 'all'
      ? this.translations.translate('orgs:members.scopeAllSummary')
      : this.translations.translate('orgs:members.chosenCount', { count: this.chosen().size, total: this.all().length }),
  );

  protected chooseScope(value: string): void {
    this.scope.set(value === 'selected' ? 'selected' : 'all');
  }

  protected toggle(projectId: string): void {
    const next = new Set(this.chosen());
    if (next.has(projectId)) {
      next.delete(projectId);
    } else {
      next.add(projectId);
    }
    this.chosen.set(next);
  }

  protected toggleVisible(): void {
    const next = new Set(this.chosen());
    const choosing = this.visibleState() !== 'on';
    for (const project of this.visible()) {
      if (choosing) {
        next.add(project.id);
      } else {
        next.delete(project.id);
      }
    }
    this.chosen.set(next);
  }

  protected close(): void {
    this.closed.emit();
  }

  protected submit(): void {
    this.save.mutate(
      {
        userId: this.member().user_id,
        scope: this.scope(),
        projectIds: this.scope() === 'selected' ? [...this.chosen()] : [],
        productionConsole: this.production(),
      },
      { onSuccess: () => this.close() },
    );
  }
}
