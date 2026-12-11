import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { CopyButton } from '@shared/ui/copy-button';

@Component({
  selector: 'ds-deploy-key-fields',
  imports: [TranslatePipe, CopyButton],
  template: `
    <dl class="space-y-2 text-xs">
      @for (line of lines(); track line.label) {
        <div>
          <dt class="mb-1 text-[10.5px] uppercase tracking-wide text-muted-foreground">{{ line.label | translate }}</dt>
          <dd class="flex items-center gap-2 rounded border border-border bg-background px-2 py-1.5">
            <code class="min-w-0 flex-1 truncate font-mono text-[11.5px] text-foreground">{{ line.value }}</code>
            <ds-copy-button [text]="line.value" />
          </dd>
        </div>
      }
      <p class="text-[11px] text-muted-foreground">{{ 'projects:submodules.keyReadOnly' | translate }}</p>
    </dl>
  `,
  host: { class: 'block' },
})
export class DeployKeyFields {
  readonly title = input.required<string>();
  readonly publicKey = input.required<string>();

  protected readonly lines = computed(() => [
    { label: 'projects:submodules.keyTitle', value: this.title() },
    { label: 'projects:submodules.keyValue', value: this.publicKey() },
  ]);
}
