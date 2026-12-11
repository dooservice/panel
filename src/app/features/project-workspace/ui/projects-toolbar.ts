import { Component, booleanAttribute, computed, inject, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLayoutGrid, lucideList, lucideSearch } from '@ng-icons/lucide';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';
import { BrnSelectValue } from '@spartan-ng/brain/select';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { FilterCombobox } from '@shared/ui/filter-combobox';
import { IconInput } from '@shared/ui/icon-input';
import { Input } from '@shared/ui/input';
import { Select } from '@shared/ui/select';
import { SelectContent } from '@shared/ui/select-content';
import { SelectItem } from '@shared/ui/select-item';
import { SelectTrigger } from '@shared/ui/select-trigger';
import { LAYOUT_ICONS, LAYOUTS, SORTS } from '../domain/constants';
import { ProjectsViewRules } from '../domain/projects-view-rules';
import type { ProjectRow, ProjectSort, ProjectsView } from '../domain/workspace.model';

@Component({
  selector: 'ds-projects-toolbar',
  imports: [
    NgIcon, BrnPopoverContent, BrnSelectValue, TranslatePipe, FilterCombobox, IconInput, Input, Select, SelectContent, SelectItem,
    SelectTrigger,
  ],
  viewProviders: [provideIcons({ lucideLayoutGrid, lucideList, lucideSearch })],
  template: `
    <div class="mb-4 flex flex-wrap items-center gap-2">
      @if (!few()) {
        <div class="w-full sm:w-64">
          <ds-icon-input icon="lucideSearch">
            <input
              #search
              dsInput
              [value]="view().search"
              [placeholder]="'projects:list.search' | translate"
              [attr.aria-label]="'projects:list.search' | translate"
              (input)="changed.emit({ search: search.value })"
            />
          </ds-icon-input>
        </div>
        <ds-filter-combobox
          [value]="view().version"
          [options]="versions()"
          [allLabel]="'projects:list.allVersions' | translate"
          [searchLabel]="'projects:list.searchVersion' | translate"
          [emptyLabel]="'projects:list.noVersion' | translate"
          (valueChange)="changed.emit({ version: $event })"
        />
        <ds-filter-combobox
          [value]="view().server"
          [options]="servers()"
          [allLabel]="'projects:list.allServers' | translate"
          [searchLabel]="'projects:list.searchServer' | translate"
          [emptyLabel]="'projects:list.noServer' | translate"
          (valueChange)="changed.emit({ server: $event })"
        />
      }
      <div class="ml-auto flex items-center gap-2">
        <ds-select [value]="view().sort" [itemToString]="sortName" (valueChange)="chooseSort($event)">
          <button dsSelectTrigger type="button" class="w-auto min-w-36" [attr.aria-label]="'projects:list.sort' | translate">
            <span brnSelectValue></span>
          </button>
          <ds-select-content *brnPopoverContent>
            @for (sort of sorts; track sort) {
              <ds-select-item [value]="sort">{{ sortName(sort) }}</ds-select-item>
            }
          </ds-select-content>
        </ds-select>
        <div class="flex rounded-sm border border-neutral-300 dark:border-neutral-600">
          @for (layout of layouts; track layout) {
            <button
              type="button"
              class="flex h-10 w-10 items-center justify-center text-muted-foreground transition-colors"
              [class]="view().layout === layout ? 'bg-muted text-foreground' : 'hover:text-foreground'"
              [attr.aria-label]="'projects:list.layouts.' + layout | translate"
              [attr.aria-pressed]="view().layout === layout"
              (click)="changed.emit({ layout })"
            >
              <ng-icon [name]="layoutIcons[layout]" size="1rem" />
            </button>
          }
        </div>
      </div>
    </div>
  `,
})
export class ProjectsToolbar {
  private readonly translations = inject(Translations);

  readonly rows = input.required<ProjectRow[]>();
  readonly view = input.required<ProjectsView>();
  readonly few = input(false, { transform: booleanAttribute });
  readonly changed = output<Partial<ProjectsView>>();

  protected readonly sorts = SORTS;
  protected readonly layouts = LAYOUTS;
  protected readonly layoutIcons = LAYOUT_ICONS;
  protected readonly versions = computed(() =>
    ProjectsViewRules.options(this.rows().map(row => [row.project.odoo_version, `Odoo ${row.project.odoo_version}`])));
  protected readonly servers = computed(() =>
    ProjectsViewRules.options(this.rows().map(row => [row.project.agent_pk, row.server || row.project.agent_pk])));
  protected readonly sortName = (sort: ProjectSort): string => this.translations.translate(`projects:list.sorts.${sort}`);

  protected chooseSort(sort: ProjectSort | null | undefined): void {
    if (sort) {
      this.changed.emit({ sort });
    }
  }
}
