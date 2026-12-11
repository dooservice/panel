import { type Signal, type WritableSignal, computed, signal } from '@angular/core';
import { BranchRequest } from './branch-request';
import type { EnvDraft, EnvStep } from './wizard.model';

export class EnvWizard {
  private readonly draftState: WritableSignal<EnvDraft>;
  private readonly indexState = signal(0);

  readonly draft: Signal<EnvDraft>;
  readonly index = this.indexState.asReadonly();
  readonly steps = computed<EnvStep[]>(() =>
    this.withRepository() ? ['branch', 'data', 'settings', 'review'] : ['data', 'settings', 'review']);
  readonly step = computed(() => this.steps()[Math.min(this.index(), this.steps().length - 1)]);
  readonly branch = computed(() => new BranchRequest(this.draft().branch, this.branches()));
  readonly badEmail = computed(() => {
    const email = this.draft().adminEmail;
    return email.trim() !== '' && !this.isEmail(email);
  });
  readonly canNext = computed(() => this.complete(this.step()));

  constructor(
    private readonly initial: EnvDraft,
    readonly withRepository: Signal<boolean>,
    readonly branches: Signal<string[]>,
    private readonly isEmail: (value: string) => boolean,
  ) {
    this.draftState = signal(initial);
    this.draft = this.draftState.asReadonly();
  }

  change(next: Partial<EnvDraft>): void {
    this.draftState.update(current => ({ ...current, ...next }));
  }

  next(): void {
    this.indexState.update(current => Math.min(current + 1, this.steps().length - 1));
  }

  back(): void {
    this.indexState.update(current => Math.max(current - 1, 0));
  }

  /** Goes back to a finished step; later steps are reached only with `next`. */
  goTo(target: number): void {
    if (target < this.index()) {
      this.indexState.set(target);
    }
  }

  reset(): void {
    this.draftState.set(this.initial);
    this.indexState.set(0);
  }

  private complete(step: EnvStep): boolean {
    const { data } = this.draft();
    switch (step) {
      case 'branch':
        return this.branch().ready;
      case 'data':
        return data.source !== 'backup' || data.backupId !== '';
      case 'settings':
        return data.source !== 'blank' || !this.badEmail();
      case 'review':
        return true;
    }
  }
}
