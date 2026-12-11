import { NgTemplateOutlet } from '@angular/common';
import { Component, booleanAttribute, computed, inject, input, output, signal } from '@angular/core';
import { FormField, FormRoot, type TreeValidationResult, form } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideExternalLink } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { DialogBody } from '@shared/ui/dialog-body';
import { DialogFooter } from '@shared/ui/dialog-footer';
import { Input } from '@shared/ui/input';
import { Clouds } from '../data/clouds';
import type { CloudName } from '../domain/cloud.model';
import { CLOUD_LABEL, CLOUD_TOKEN_PAGE } from '../domain/constants';

@Component({
  selector: 'ds-cloud-key-form',
  imports: [NgTemplateOutlet, FormField, FormRoot, NgIcon, TranslatePipe, Button, DialogBody, DialogFooter, Input],
  viewProviders: [provideIcons({ lucideExternalLink })],
  template: `
    @if (dialog()) {
      <form [formRoot]="keyForm">
        <div dsDialogBody class="space-y-4">
          <p class="text-xs text-muted-foreground">{{ 'agents:create.keyHint' | translate: { cloud: label() } }}</p>

          <label class="block space-y-1.5">
            <span class="text-sm font-medium">{{ 'agents:create.key' | translate }}</span>
            <input dsInput [placeholder]="'agents:create.keyPlaceholder' | translate" [formField]="keyForm.token" />
          </label>

          <ng-container [ngTemplateOutlet]="help" />
        </div>
        <div dsDialogFooter>
          <button dsButton variant="outline" type="button" (click)="back.emit()">{{ 'agents:create.back' | translate }}</button>
          <button dsButton type="submit" [loading]="saving.isPending()" [disabled]="token() === ''">
            {{ 'agents:create.saveKey' | translate }}
          </button>
        </div>
      </form>
    } @else {
      <form class="space-y-2" [formRoot]="keyForm">
        <div class="flex flex-wrap items-center gap-2">
          <div class="min-w-[16rem] flex-1">
            <input
              dsInput
              [attr.aria-label]="'agents:create.key' | translate"
              [placeholder]="'agents:create.keyPlaceholder' | translate"
              [formField]="keyForm.token"
            />
          </div>
          <button dsButton type="submit" [loading]="saving.isPending()" [disabled]="token() === ''">
            {{ 'agents:clouds.connect' | translate }}
          </button>
        </div>
        <ng-container [ngTemplateOutlet]="help" />
      </form>
    }

    <ng-template #help>
      <a
        [href]="tokenPage()"
        target="_blank"
        rel="noreferrer"
        class="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
      >
        {{ 'agents:create.whereIsTheKey' | translate: { cloud: label() } }}
        <ng-icon name="lucideExternalLink" size="0.75rem" />
      </a>
      @if (saving.isError()) {
        <p class="text-sm text-red-600">{{ 'agents:create.keyRejected' | translate: { cloud: label() } }}</p>
      }
    </ng-template>
  `,
  host: { '[class.contents]': 'dialog()' },
})
export class CloudKeyForm {
  readonly cloud = input.required<CloudName>();
  readonly dialog = input(false, { transform: booleanAttribute });
  readonly back = output();

  protected readonly saving = inject(Clouds).saveCredential();
  private readonly values = signal({ token: '' });

  protected readonly keyForm = form(this.values, { submission: { action: () => this.save() } });
  protected readonly label = computed(() => CLOUD_LABEL[this.cloud()]);
  protected readonly tokenPage = computed(() => CLOUD_TOKEN_PAGE[this.cloud()]);
  protected readonly token = computed(() => this.values().token.trim());

  private async save(): Promise<TreeValidationResult> {
    this.saving.mutate({ cloud: this.cloud(), token: this.token(), label: this.label() });
    return undefined;
  }
}
