import { Component, computed, inject, input, output } from '@angular/core';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';
import { BrnSelectValue } from '@spartan-ng/brain/select';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Input } from '@shared/ui/input';
import { Select } from '@shared/ui/select';
import { SelectContent } from '@shared/ui/select-content';
import { SelectItem } from '@shared/ui/select-item';
import { SegmentedChoice } from '@shared/ui/segmented-choice';
import { SelectTrigger } from '@shared/ui/select-trigger';
import { BranchRequest } from '../domain/branch-request';
import { BRANCH_MODES, FROM_USUAL } from '../domain/constants';
import type { BranchChoice, BranchMode } from '../domain/wizard.model';

@Component({
  selector: 'ds-branch-picker',
  imports: [
    BrnPopoverContent, BrnSelectValue, TranslatePipe, Input, Select, SelectContent, SelectItem, SelectTrigger, SegmentedChoice,
  ],
  template: `
    <p class="text-sm font-medium text-foreground">{{ 'environments:provisionDialog.branch' | translate }}</p>
    <ds-segmented-choice [options]="modes()" [value]="value().mode" (choose)="chooseMode($event)" />
    @switch (value().mode) {
      @case ('default') {
        <p class="text-xs text-muted-foreground">{{ 'environments:provisionDialog.defaultBranchDesc' | translate }}</p>
      }
      @case ('existing') {
        <ds-select [value]="value().branch" (valueChange)="set({ branch: $event ?? '' })">
          <button dsSelectTrigger type="button" [attr.aria-label]="'environments:provisionDialog.selectBranch' | translate">
            <span brnSelectValue [placeholder]="'environments:provisionDialog.selectBranch' | translate"></span>
          </button>
          <ds-select-content *brnPopoverContent class="max-h-64">
            @for (branch of branches(); track branch) {
              <ds-select-item [value]="branch">{{ branch }}</ds-select-item>
            }
          </ds-select-content>
        </ds-select>
      }
      @case ('new') {
        <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <input
            #newBranch
            dsInput
            [value]="value().branch"
            [placeholder]="'environments:provisionDialog.newBranchPlaceholder' | translate"
            [attr.aria-invalid]="request().taken"
            [class.border-red-400]="request().taken"
            (input)="set({ branch: newBranch.value })"
          />
          <span class="text-xs text-muted-foreground">{{ 'environments:provisionDialog.forkFrom' | translate }}</span>
          <ds-select [value]="value().sourceBranch || fromUsual" [itemToString]="sourceName" (valueChange)="chooseSource($event)">
            <button dsSelectTrigger type="button" [attr.aria-label]="'environments:provisionDialog.forkFrom' | translate">
              <span brnSelectValue></span>
            </button>
            <ds-select-content *brnPopoverContent class="max-h-64">
              <ds-select-item [value]="fromUsual">{{ usualSource() }}</ds-select-item>
              @for (branch of branches(); track branch) {
                <ds-select-item [value]="branch">{{ branch }}</ds-select-item>
              }
            </ds-select-content>
          </ds-select>
        </div>
      }
    }
    @if (request().taken) {
      <p class="text-xs text-red-600">{{ 'environments:provisionDialog.branchTaken' | translate }}</p>
    }
  `,
  host: { class: 'block space-y-2' },
})
export class BranchPicker {
  private readonly translations = inject(Translations);

  readonly value = input.required<BranchChoice>();
  readonly branches = input.required<string[]>();
  readonly usualSource = input.required<string>();
  readonly valueChange = output<BranchChoice>();

  protected readonly fromUsual = FROM_USUAL;
  protected readonly request = computed(() => new BranchRequest(this.value(), this.branches()));
  protected readonly modes = computed(() => BRANCH_MODES.map(mode => ({
    value: mode, label: this.translations.translate(`environments:provisionDialog.branchModes.${mode}`),
  })));
  protected readonly sourceName = (source: string): string => (source === FROM_USUAL ? this.usualSource() : source);

  protected set(next: Partial<BranchChoice>): void {
    this.valueChange.emit({ ...this.value(), ...next });
  }

  protected chooseMode(mode: string): void {
    this.set({ mode: mode as BranchMode, branch: mode === 'new' ? 'development' : '' });
  }

  protected chooseSource(source: string | null | undefined): void {
    this.set({ sourceBranch: !source || source === FROM_USUAL ? '' : source });
  }
}
