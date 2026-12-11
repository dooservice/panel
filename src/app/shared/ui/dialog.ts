import { Component, effect, inject, model, output, untracked } from '@angular/core';
import { BrnDialog } from '@spartan-ng/brain/dialog';

/**
 * A modal dialog, open while `open` is true; closing it from inside (Escape, backdrop or the close
 * button) sets `open` back to false and emits `closed`. Its panel is a
 * `<ds-dialog-content *brnDialogContent>`, drawn only while open.
 */
@Component({
  selector: 'ds-dialog',
  hostDirectives: [BrnDialog],
  template: '<ng-content />',
  host: { class: 'contents' },
})
export class Dialog {
  private readonly dialog = inject(BrnDialog);

  readonly open = model(false);
  readonly closed = output();

  constructor() {
    this.dialog.setOverlayClass(
      'bg-background/80 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
    );
    this.dialog.stateChanged.subscribe(state => {
      const wasOpen = this.open();
      this.open.set(state === 'open');
      if (wasOpen && state === 'closed') {
        this.closed.emit();
      }
    });
    effect(() => {
      const open = this.open();
      untracked(() => (open ? this.dialog.open() : this.dialog.close()));
    });
  }
}
