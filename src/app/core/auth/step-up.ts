import { Service, signal } from '@angular/core';

/** Asks the person to confirm their second factor again before a sensitive request is retried. */
@Service()
export class StepUp {
  private readonly askingState = signal(false);
  readonly asking = this.askingState.asReadonly();
  private answer: Promise<boolean> | null = null;
  private resolveAnswer: ((unlocked: boolean) => void) | null = null;

  /** Joins the question already open, if any. */
  confirm(): Promise<boolean> {
    if (this.answer === null) {
      this.answer = new Promise<boolean>(resolve => {
        this.resolveAnswer = resolve;
      });
      this.askingState.set(true);
    }
    return this.answer;
  }

  finish(unlocked: boolean): void {
    this.resolveAnswer?.(unlocked);
    this.resolveAnswer = null;
    this.answer = null;
    this.askingState.set(false);
  }
}
