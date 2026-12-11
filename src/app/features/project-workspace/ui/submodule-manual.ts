import { Component, type ElementRef, afterNextRender, computed, output, signal, viewChild } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { Button } from '@shared/ui/button';
import { RepoAddress } from '../domain/repo-address';
import type { RepoCandidate } from '../domain/submodule.model';

@Component({
  selector: 'ds-submodule-manual',
  imports: [TranslatePipe, Button],
  template: `
    <div class="space-y-2">
      <label for="submodule-address" class="text-xs font-medium text-muted-foreground">{{ 'projects:submodules.url' | translate }}</label>
      <div class="flex gap-2">
        <input
          #field
          id="submodule-address"
          placeholder="git@github.com:owner/name.git"
          [value]="address()"
          class="h-10 w-full rounded-md border border-border bg-card px-3 font-mono text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand-teal"
          (input)="type(field.value)"
          (keydown.enter)="check()"
        />
        <button dsButton type="button" [disabled]="!address().trim()" (click)="check()">{{ 'projects:submodules.check' | translate }}</button>
      </div>
      <p class="text-xs" [class]="wrong() ? 'text-red-600' : 'text-muted-foreground'">
        {{ (wrong() ? 'projects:submodules.wrongAddress' : 'projects:submodules.manualHint') | translate }}
      </p>
    </div>
  `,
  host: { class: 'block' },
})
export class SubmoduleManual {
  readonly picked = output<RepoCandidate>();

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');

  protected readonly address = signal('');
  protected readonly wrong = signal(false);
  protected readonly fullName = computed(() => RepoAddress.fullNameOfSsh(this.address().trim()));

  constructor() {
    afterNextRender(() => this.field().nativeElement.focus());
  }

  protected type(address: string): void {
    this.address.set(address);
    this.wrong.set(false);
  }

  protected check(): void {
    const fullName = this.fullName();
    this.wrong.set(!fullName);
    if (fullName) {
      this.picked.emit({ full_name: fullName, private: false, fork: false, description: '', manual: true });
    }
  }
}
