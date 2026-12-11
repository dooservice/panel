import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormField, FormRoot, type TreeValidationResult, form } from '@angular/forms/signals';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';
import { BrnSelectValue } from '@spartan-ng/brain/select';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Translations } from '@core/i18n/translations';
import { Button } from '@shared/ui/button';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { Input } from '@shared/ui/input';
import { Select } from '@shared/ui/select';
import { SelectContent } from '@shared/ui/select-content';
import { SelectItem } from '@shared/ui/select-item';
import { SelectTrigger } from '@shared/ui/select-trigger';
import { Spinner } from '@shared/ui/spinner';
import { CloudServers } from '../data/cloud-servers';
import { Clouds } from '../data/clouds';
import type { CloudName, ServerSize } from '../domain/cloud.model';
import { CLOUD_LABEL } from '../domain/constants';
import { LaunchSummary } from '../ui/launch-summary';

@Component({
  selector: 'ds-machine-picker',
  imports: [
    FormField, FormRoot, BrnPopoverContent, BrnSelectValue, TranslatePipe, Button, DialogBody, DialogFooter, Input, Select,
    SelectContent, SelectItem, SelectTrigger, Spinner, LaunchSummary,
  ],
  template: `
    @if (catalog.isPending()) {
      <div dsDialogBody class="flex justify-center py-10">
        <svg dsSpinner class="h-5 w-5 text-muted-foreground" />
      </div>
    } @else if (catalog.isError()) {
      <div dsDialogBody>
        <p class="text-sm text-red-600">{{ 'agents:create.catalogFailed' | translate }}</p>
      </div>
      <div dsDialogFooter>
        <button dsButton variant="outline" type="button" (click)="back.emit()">{{ 'agents:create.back' | translate }}</button>
      </div>
    } @else if (reviewed(); as size) {
      <ds-launch-summary
        [cloud]="cloud()"
        [name]="name()"
        [place]="place()"
        [size]="size"
        [failed]="launching.isError()"
        [creating]="launching.isPending()"
        (back)="stopReviewing()"
        (launch)="launch(size)"
      />
    } @else {
      <form [formRoot]="machineForm">
        <div dsDialogBody class="space-y-4">
          <label class="block space-y-1.5">
            <span class="text-sm font-medium">{{ 'agents:create.name' | translate }}</span>
            <input dsInput [placeholder]="'agents:create.namePlaceholder' | translate" [formField]="machineForm.name" />
            <span class="text-xs text-muted-foreground">{{ 'agents:create.nameHint' | translate }}</span>
          </label>

          <div class="block space-y-1.5">
            <span class="text-sm font-medium">{{ 'agents:create.region' | translate }}</span>
            <ds-select [value]="region()" [itemToString]="regionName" (valueChange)="chooseRegion($event)">
              <button dsSelectTrigger type="button" [attr.aria-label]="'agents:create.region' | translate">
                <span brnSelectValue></span>
              </button>
              <ds-select-content *brnPopoverContent>
                @for (option of regionOptions(); track option.id) {
                  <ds-select-item [value]="option.id">{{ option.text }}</ds-select-item>
                }
              </ds-select-content>
            </ds-select>
          </div>

          <div class="block space-y-1.5">
            <span class="text-sm font-medium">{{ 'agents:create.size' | translate }}</span>
            <ds-select [value]="chosen()?.id ?? ''" [itemToString]="sizeName" (valueChange)="chooseSize($event)">
              <button dsSelectTrigger type="button" [attr.aria-label]="'agents:create.size' | translate">
                <span brnSelectValue></span>
              </button>
              <ds-select-content *brnPopoverContent>
                @for (option of sizeOptions(); track option.id) {
                  <ds-select-item [value]="option.id">{{ option.text }}</ds-select-item>
                }
              </ds-select-content>
            </ds-select>
            @if (chosen()) {
              <span class="text-xs text-muted-foreground">{{ 'agents:create.billed' | translate: { cloud: label() } }}</span>
            }
          </div>
        </div>
        <div dsDialogFooter>
          <button dsButton variant="outline" type="button" (click)="back.emit()">{{ 'agents:create.back' | translate }}</button>
          <button dsButton type="submit" [disabled]="name() === '' || !chosen()">{{ 'agents:create.review' | translate }}</button>
        </div>
      </form>
    }
  `,
  host: { class: 'contents' },
})
export class MachinePicker {
  private readonly translations = inject(Translations);

  readonly cloud = input.required<CloudName>();
  readonly back = output();
  readonly done = output();

  protected readonly catalog = inject(Clouds).catalog(this.cloud);
  protected readonly launching = inject(CloudServers).launch();
  private readonly values = signal({ name: '' });
  protected readonly machineForm = form(this.values, { submission: { action: () => this.review() } });

  private readonly chosenRegion = signal<string | null>(null);
  private readonly chosenSize = signal<string | null>(null);
  private readonly reviewing = signal(false);

  protected readonly label = computed(() => CLOUD_LABEL[this.cloud()]);
  protected readonly name = computed(() => this.values().name.trim());
  protected readonly regions = computed(() => this.catalog.data()?.regions ?? []);
  protected readonly region = computed(() => this.chosenRegion() ?? this.regions()[0]?.id ?? '');
  protected readonly sizes = computed(() => (this.catalog.data()?.sizes ?? [])
    .filter(entry => entry.regions.includes(this.region()))
    .sort((one, other) => one.monthly_price - other.monthly_price));
  protected readonly chosen = computed(() => this.sizes().find(entry => entry.id === this.chosenSize()) ?? this.sizes()[0] ?? null);
  protected readonly reviewed = computed(() => (this.reviewing() ? this.chosen() : null));
  protected readonly regionOptions = computed(() =>
    this.regions().map(entry => ({ id: entry.id, text: [entry.city, entry.country].filter(Boolean).join(' · ') || entry.id })));
  protected readonly sizeOptions = computed(() => this.sizes().map(entry => ({ id: entry.id, text: this.sizeOption(entry) })));
  protected readonly place = computed(() => this.regionName(this.region()));

  protected readonly regionName = (id: string): string => this.regionOptions().find(option => option.id === id)?.text ?? id;
  protected readonly sizeName = (id: string): string => this.sizeOptions().find(option => option.id === id)?.text ?? '';

  protected chooseRegion(id: string | null | undefined): void {
    this.chosenRegion.set(id ?? null);
  }

  protected chooseSize(id: string | null | undefined): void {
    this.chosenSize.set(id ?? null);
  }

  protected launch(size: ServerSize): void {
    this.launching.mutate(
      { cloud: this.cloud(), name: this.name(), region: this.region(), size: size.id },
      { onSuccess: () => this.done.emit() },
    );
  }

  protected stopReviewing(): void {
    this.reviewing.set(false);
  }

  private sizeOption(size: ServerSize): string {
    return this.translations.translate('agents:create.sizeOption', {
      vcpus: size.vcpus, memory: size.memory_gb, disk: size.disk_gb, price: size.monthly_price, currency: size.currency,
    });
  }

  private async review(): Promise<TreeValidationResult> {
    this.reviewing.set(true);
    return undefined;
  }
}
